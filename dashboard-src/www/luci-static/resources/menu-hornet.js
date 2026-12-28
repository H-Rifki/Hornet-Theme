'use strict';
'require baseclass';
'require ui';
'require session';
'require rpc';
'require fs';


/*
 * Carbon — LuCI glue.
 * Reads LuCI's menu tree, renders the sidebar / tab bar and mounts the
 * dashboard on Status → Overview. Everything visual lives in carbon.js.
 * All calls below are read-only, except the interface language switch.
 */

const callBoard = rpc.declare({ object: 'system', method: 'board', expect: { '': {} } });
const callInfo = rpc.declare({ object: 'system', method: 'info', expect: { '': {} } });
const callGetUnixtime = rpc.declare({ object: 'luci', method: 'getUnixtime', expect: { result: 0 } });
const callIfaces = rpc.declare({ object: 'network.interface', method: 'dump', expect: { 'interface': [] } });
const callDevice = rpc.declare({ object: 'network.device', method: 'status', params: [ 'name' ], expect: { '': {} } });
const callAllDevices = rpc.declare({ object: 'network.device', method: 'status', expect: { '': {} } });
const callNetDevs = rpc.declare({ object: 'luci-rpc', method: 'getNetworkDevices', expect: { '': {} } });
const callLeases = rpc.declare({ object: 'luci-rpc', method: 'getDHCPLeases', expect: { '': {} } });
const callLuciWireless = rpc.declare({ object: 'luci-rpc', method: 'getWirelessDevices', reject: true });
const callWireless = rpc.declare({ object: 'network.wireless', method: 'status', reject: true });
const callHostHints = rpc.declare({ object: 'luci-rpc', method: 'getHostHints', expect: { '': {} } });
const callAssoc = rpc.declare({ object: 'iwinfo', method: 'assoclist', params: [ 'device' ], expect: { results: [] }, reject: true });
const callUciGet = rpc.declare({ object: 'uci', method: 'get', params: [ 'config', 'section' ], expect: { values: {} } });
const callUciSet = rpc.declare({ object: 'uci', method: 'set', params: [ 'config', 'section', 'values' ] });
const callUciCommit = rpc.declare({ object: 'uci', method: 'commit', params: [ 'config' ] });
const language = {
 current: document.documentElement.lang || "en",
 load: async()=>({options:window.Carbon.hornetLanguages,selected:language.current}),
 set:async code=>{
   if(!window.Carbon.hornetLanguages.some(item=>item.code===code))throw Error("Unknown language");
   const langs=await callUciGet("luci","languages").catch(()=>({}));
   const variants={"zh-cn":["zh-cn","zh_Hans","zh-hans","zh_cn"],"zh-tw":["zh-tw","zh_Hant","zh-hant","zh_tw"],"pt-br":["pt-br","pt_BR","pt_br"]};
   const pick=(variants[code]||[code]).find(k=>Object.prototype.hasOwnProperty.call(langs,k));
   const rc=await callUciSet("luci","main",{hornet_ui_lang:code,lang:pick||"en"});
   if(typeof rc==="number"&&rc)throw Error("UCI "+rc);
   const done=await callUciCommit("luci");
   if(typeof done==="number"&&done)throw Error("UCI "+done);
 }
};

/* system.info mixes sysinfo() and /proc/meminfo, which can describe different
 * memory limits under LXC/lxcfs. Keep all memory fields in the proc view. */
function readMemoryInfo(text) {
	if (typeof text !== 'string') return null;
	const values = {};
	text.split('\n').forEach((line) => {
		const match = line.match(/^(MemTotal|MemFree|MemAvailable|Buffers|Cached|Shmem|SwapTotal|SwapFree):\s+(\d+)\s+kB\s*$/);
		if (!match) return;
		const bytes = Number(match[2]) * 1024;
		if (Number.isSafeInteger(bytes)) values[match[1]] = bytes;
	});
	if (!(values.MemTotal > 0) || values.MemFree == null) return null;
	const memory = {
		total: values.MemTotal,
		free: values.MemFree,
		buffered: values.Buffers || 0,
		cached: values.Cached || 0,
		shared: values.Shmem || 0
	};
	/* Leave available absent on older kernels so the dashboard uses
	 * free + buffered + cached, rather than treating cache as used. */
	if (values.MemAvailable != null) memory.available = values.MemAvailable;
	const result = { memory: memory };
	if (values.SwapTotal != null && values.SwapFree != null)
		result.swap = { total: values.SwapTotal, free: values.SwapFree };
	return result;
}

function parseWireless(r) {
	if (r === 0) return {};
	if (r && typeof r === 'object' && !Array.isArray(r)) return r;
	return Promise.reject(new Error('Invalid wireless response'));
}

let routerTimezone;
const callMounts = rpc.declare({ object: 'luci', method: 'getMountPoints', expect: { result: [] } });
const provider = {
    mounts: () => callMounts(),
    usage: () => fs.exec_direct('/usr/bin/hornet-usage', []),
    ping: () => fs.exec_direct('/usr/bin/hornet-ping', []),
    link: () => fs.exec_direct('/usr/bin/hornet-link', []),
	phoneNumber: async () => {
		const number = (await fs.exec_direct('/usr/bin/hornet-dashboard-sim', [])).trim();
		return /^\+?\d{6,15}$/.test(number) ? number : null;
	},
	board: () => callBoard().then((r) => r || null),
	info: () => Promise.all([
		callInfo(),
		fs.read('/proc/meminfo').catch(() => null),
		callGetUnixtime().catch(() => 0),
		routerTimezone || (routerTimezone = callUciGet('system', '@system[0]')
			.then(system => String(system.zonename || '').replaceAll(' ', '_'))
			.catch(() => 'UTC'))
	]).then(([r, text, unixtime, timeZone]) => {
		if (!r || !(r.memory || r.uptime != null)) return null;
		let hornetLocalTime = null;
		if (Number(unixtime) && timeZone) {
			try {
				hornetLocalTime = new Intl.DateTimeFormat(language.current, {
					dateStyle: 'medium', timeStyle: 'long', timeZone
				}).format(new Date(unixtime * 1000));
			} catch (err) {
				hornetLocalTime = null;
			}
		}
		return Object.assign({}, r, readMemoryInfo(text), { hornetLocalTime,unixtime,timeZone });
	}),
	cpuStat: () => fs.read('/proc/stat'),
	connections: () => fs.read('/proc/sys/net/netfilter/nf_conntrack_count').then(text => {
		const value = Number(String(text).trim());
		return String(text).trim() !== '' && Number.isSafeInteger(value) && value >= 0 ? value : null;
	}),
	temperature: () => fs.read('/sys/class/thermal/thermal_zone0/temp').then(text => {
		const raw = Number(String(text).trim());
		return String(text).trim() !== '' && Number.isFinite(raw) && raw >= -40000 && raw <= 150000 ? raw / 1000 : null;
	}),
	interfaces: () => callIfaces().then((r) => (Array.isArray(r) && r.length) ? r : null),
	devStats: (dev, alt) => callDevice(dev).then((r) => {
		if (r && r.statistics && r.statistics.rx_bytes != null)
			return r.statistics;

		return callNetDevs().then((all) => {
			const d = (all && (all[dev] || (alt && all[alt]))) || null;
			return (d && d.stats) ? d.stats : null;
		});
	}),
	allDevices: () => callAllDevices().then((r) => (r && typeof r === 'object' && !Array.isArray(r) && Object.keys(r).length) ? r : null),
	netDevices: () => callNetDevs().then((r) => (r && typeof r === 'object' && Object.keys(r).length) ? r : null),
	leases: () => callLeases().then((r) => (r && Array.isArray(r.dhcp_leases)) ? r : null),
	wireless: () => callLuciWireless().then(parseWireless).catch(() => callWireless().then(parseWireless)),
	hostHints: () => callHostHints(),
	/* associated Wi‑Fi stations of the given AP interfaces */
	stations: (ifnames) => Promise.all((ifnames || []).map((dev) => callAssoc(dev)
		.then((list) => Array.isArray(list) ? list.map((st) => Object.assign({ ifname: dev }, st)) : null)
		.catch(() => null))).then((lists) => {
		/* every call refused (e.g. a session from before an upgrade): unknown, not "none" */
		if (lists.length && lists.every((l) => l === null)) return null;
		return [].concat.apply([], lists.filter(Boolean));
	}),
	neighbors: () => fs.read('/proc/net/arp'),
	};
return baseclass.extend({
	language: language,

	__init__() {
		const version = window.Carbon && window.Carbon.version ? window.Carbon.version + ':blocked-services-2' : null;
		if (version && session.getLocalData('hornet-menu-version') !== version) {
			ui.menu.flushCache();
			// LuCI's flushCache clears session data only. Its instance may already
			// hold the old tree when the theme menu is instantiated.
			ui.menu.menu = null;
		}
		return ui.menu.load().then((tree) => {
			this.render(tree);
			if (version) session.setLocalData('hornet-menu-version', version);
		});
	},

	render(tree) {
		const C = window.Carbon;
		const roots = ui.menu.getChildren(tree);
		const reqRoot = L.env.requestpath.length ? L.env.requestpath[0] : null;
		const root = roots.filter((c) => c.name === reqRoot)[0] || roots[0];

		if (!C || !root)
			return;

		const categories = ui.menu.getChildren(root).map((cat) => ({
			name: cat.name,
			title: C.t(cat.title),
			path: root.name + '/' + cat.name,
			url: L.url(root.name, cat.name),
			children: ui.menu.getChildren(cat).map((ch) => ({
				name: ch.name,
				title: C.t(ch.title),
				path: root.name + '/' + cat.name + '/' + ch.name,
				url: L.url(root.name, cat.name, ch.name)
			}))
		}));

		const known = {};
		categories.forEach((c) => {
			known[c.path] = c;
			c.children.forEach((ch) => { known[ch.path] = ch; });
		});

		const app = document.querySelector('.cb-app');
		/* Logo always opens Carbon's overview. Only an explicit preference
		 * changes bare entry URLs; direct firmware/plugin links stay usable. */
		const home = known[root.name + '/status/overview'];
		if (home) {
			const brand = document.querySelector('.cb-brand');
			if (brand) brand.href = home.url;
			const path = (C.initialPath || window.location?.pathname || '').replace(/\/+$/, '');
			const entry = L.url().replace(/\/+$/, '');
			const admin = L.url(root.name).replace(/\/+$/, '');
			if (app?.dataset.defaultHome === '1' && (path === entry || path === admin) && L.env.dispatchpath.join('/') !== home.path) {
				window.location.replace(home.url);
				return;
			}
		}

		C.initShell({
			logoutUrl: known[root.name + '/logout'] ? L.url(root.name, 'logout') : null,
			language: this.language
		});

		window.Hornet.nav(provider, {
			root: root.name,
			categories: categories,
			activePath: L.env.dispatchpath,
			url: (p) => L.url(p),
			simpleMenuAttr: (app && app.dataset && app.dataset.simpleMenu) || ''
		});

		/* toolbar title: Category › Page */
		const dp = L.env.dispatchpath;
		const cat = known[dp.slice(0, 2).join('/')];
		const page = dp.length >= 3 ? known[dp.slice(0, 3).join('/')] : null;
		C.setTitle([cat && cat.title, page && page.title]);

		/* third level and below → segmented tab bar */
		if (dp.length >= 3) {
			let node = tree, url = '';
			for (let i = 0; i < 3 && node; i++) {
				node = node.children[dp[i]];
				url = url + (url ? '/' : '') + dp[i];
			}
			if (node)
				this.renderTabMenu(node, url);
		}

		if (dp.join('/') === root.name + '/status/overview')
			this.mountDashboard(root.name, known);
	},

	renderTabMenu(tree, url, level) {
		const container = document.querySelector('#tabmenu');
		const ul = E('ul', { 'class': 'tabs' });
		const children = ui.menu.getChildren(tree);
		let activeNode = null;

		children.forEach((child) => {
			const isActive = (L.env.dispatchpath[3 + (level || 0)] == child.name);
			const className = 'tabmenu-item-%s %s'.format(child.name, isActive ? 'active' : '');

			ul.appendChild(E('li', { 'class': className }, [
				E('a', { 'href': L.url(url, child.name), 'aria-current': isActive ? 'page' : null }, [ _(child.title) ])
			]));

			if (isActive)
				activeNode = child;
		});

		if (ul.children.length == 0 || !container)
			return E([]);

		container.appendChild(ul);
		container.style.display = '';

		if (activeNode)
			this.renderTabMenu(activeNode, url + '/' + activeNode.name, (level || 0) + 1);

		return ul;
	},

	mountDashboard(rootName, known) {
		const C = window.Carbon;
		const main = document.getElementById('maincontent');
		const view = document.getElementById('view');

		if (!main)
			return;

		const link = (p) => known[rootName + '/' + p] ? L.url(rootName, p) : null;
		const app = document.querySelector('.cb-app');
		const host = E('div', { 'id': 'cb-dashboard' });

		main.insertBefore(host, (view && view.parentNode === main) ? view : null);

		window.Hornet.mount(host, provider, {
			urls: {
				network: link('network/network') || link('network/interfaces'),
				wireless: link('network/wireless'),
				devices: link('network/dhcp'), backup: link('system/flash'), reboot: link('system/reboot')
			},
			dashboardAttr: (app && app.dataset && app.dataset.dashboard) || ''
		});

		

	}
});
