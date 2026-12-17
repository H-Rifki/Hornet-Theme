Object.assign(window.Carbon.I18N,({"ms": {"Connected devices": "Peranti bersambung", "Network traffic": "Trafik rangkaian", "CPU load": "Beban CPU", "System information": "Maklumat sistem", "Memory": "Memori", "Wireless": "Tanpa wayar", "Interfaces": "Antara muka", "Manage": "Urus", "Live": "Langsung", "Available": "Tersedia", "Unavailable": "Tidak tersedia", "Connected": "Bersambung", "Disconnected": "Terputus", "Download": "Muat turun", "Upload": "Muat naik", "Used": "Digunakan", "Free": "Kosong", "Local Time": "Masa tempatan", "Target Platform": "Platform sasaran", "PHONE NO": "NO. TELEFON", "Customize Overview": "Sesuaikan gambaran keseluruhan", "Customize": "Sesuaikan", "Menu": "Menu", "Search menu": "Cari menu", "Reset": "Tetapkan semula", "Save": "Simpan", "Hostname": "Nama hos", "Compiler": "Pengkompil", "Uptime": "Tempoh operasi", "Online": "Dalam talian", "Offline": "Luar talian", "Log out": "Log keluar", "Overview": "Gambaran keseluruhan"}, "id": {"Connected devices": "Perangkat terhubung", "Network traffic": "Lalu lintas jaringan", "CPU load": "Beban CPU", "System information": "Informasi sistem", "Memory": "Memori", "Wireless": "Nirkabel", "Interfaces": "Antarmuka", "Manage": "Kelola", "Live": "Langsung", "Available": "Tersedia", "Unavailable": "Tidak tersedia", "Connected": "Terhubung", "Disconnected": "Terputus", "Download": "Unduh", "Upload": "Unggah", "Used": "Terpakai", "Free": "Bebas", "Local Time": "Waktu lokal", "Target Platform": "Platform target", "PHONE NO": "NO. TELEPON", "Customize Overview": "Sesuaikan ringkasan", "Customize": "Sesuaikan", "Menu": "Menu", "Search menu": "Cari menu", "Reset": "Atur ulang", "Save": "Simpan", "Hostname": "Nama host", "Compiler": "Kompilator", "Uptime": "Waktu aktif", "Online": "Daring", "Offline": "Luring", "Log out": "Keluar", "Overview": "Ringkasan"}})[document.documentElement.lang]||{});
Object.assign(window.Carbon.I18N.ms||{}, {"Customize dashboard":"Sesuaikan dashboard","Save layout":"Simpan susun atur","Live traffic":"Trafik langsung","Add live traffic":"Tambah trafik langsung","Remove live traffic":"Buang trafik langsung","Statistics":"Statistik","Monitoring":"Pemantauan","Details":"Butiran","Preset":"Pratetap","Move up":"Alih ke atas","Move down":"Alih ke bawah","Discovered devices":"Peranti dikesan","Network topology":"Topologi rangkaian","Connections":"Sambungan","Temperature":"Suhu"});
/* Hornet theme — LuCI dashboard */
(()=>{
'use strict';
const C=window.Carbon, $=id=>document.getElementById(id),lang=document.documentElement.lang;
const t=x=>C.t(x), el=(tag,cls='',txt)=>{const e=document.createElement(tag);e.className=cls;if(txt!=null)e.textContent=txt;return e};
const icon=k=>{const e=el('span','hic');e.innerHTML=C.icon(k);return e};
function button(txt,fn,cls='hbtn'){const b=el('button',cls,txt);b.type='button';b.onclick=fn;return b}
const safe=async fn=>{try{return await fn()}catch{return null}};
const every=(ms,fn)=>{let busy=false;const go=async()=>{if(busy||document.hidden)return;busy=true;try{await fn()}catch(e){console.warn('Hornet',e)}finally{busy=false}};go();setInterval(go,ms);document.addEventListener('visibilitychange',go)};
function wan(list){
 const routes=list.filter(x=>x.up&&(x.route||[]).some(r=>Number(r.mask)===0&&['0.0.0.0','::'].includes(r.target)));
 return routes.find(x=>x.interface==='wan')||routes[0]||list.find(x=>x.up&&/^(wan|wwan|cellular|modem)/i.test(x.interface))
}
let tick=null,network=null;
function spark(){document.querySelectorAll(".hitem,.hpanel,.hclock,.hb,.cb-sidebar-foot,.hcustom,.hmodal,.cb-toolbar,.cb-sidebar,.hsub,.hlabels>div,.cb-login-card").forEach((x,i)=>{if(x.querySelector(":scope > .spark"))return;const light=el("i","spark");light.style.animationDelay=(-(i*3.77)%13)+"s";light.style.animationDuration=(10+i%7)+"s";light.setAttribute("aria-hidden","true");x.append(light)})}
function nav(p,model){
 const tree=$('topmenu'),current=model.activePath.join('/'),all=model.categories,home=all.flatMap(x=>x.children).find(x=>x.path==='admin/status/overview');
 tree.replaceChildren();tree.style.display='block'
 function entry(item,sym){
  let node=el('div','hbranch'), kids=item.children||[],a=kids.length?button('',()=>{node.classList.toggle('expanded');a.setAttribute('aria-expanded',String(node.classList.contains('expanded')))},'hitem'):el('a','hitem');
  if(!kids.length)a.href=item.url;
  if(current===item.path||current.startsWith(item.path+'/'))a.classList.add('active');
  a.append(icon(sym),el('span','',item.title));node.append(a);
  if(kids.length){
   a.append(icon('chevdown'));let sub=el('div','hsub');
   kids.forEach(k=>{const l=el('a',current===k.path?'active':'',k.title);l.href=k.url;sub.append(l)});
   if(current.startsWith(item.path+'/')&&current!==home?.path)node.classList.add('expanded');
   a.setAttribute('aria-expanded',String(node.classList.contains('expanded')));node.append(sub)
  }
  tree.append(node)
 }
 for(let a of all)if(a.name!=='logout')entry(a,({status:'pulse',network:'globe',system:'sliders',services:'box',modem:'wifi',tools:'grid',dashboard:'chart',vpn:'shield'})[a.name]||'link');
 const search=$('hsearch');search.placeholder=t('Search menu');
 search.oninput=()=>{let q=search.value.toLowerCase().trim();for(let g of tree.children){g.hidden=!g.textContent.toLowerCase().includes(q);g.classList.toggle('matched',!!q&&!g.hidden)}};
 let fmt,day,started;
 $('hulabel').textContent=t('Uptime');
 function clock(){if(started!=null)$('huvalue').textContent=C.fmt.duration(Math.max(0,Math.floor((performance.now()-started)/1000)));if(tick==null)return;let date=new Date(tick+Date.now());$('htime').textContent=fmt.format(date);$('hdate').textContent=day.format(date)}
 every(30000,async()=>{
  const [info,ifs]=await Promise.all([safe(p.info),safe(p.interfaces)]);
  network=ifs;
  const badge=$("honline");badge.textContent=ifs?t(wan(ifs)?"Online":"Offline"):"—";badge.classList.toggle("online",!!(ifs&&wan(ifs)));
  $('hnet').textContent=ifs?t(wan(ifs)?'Online':'Offline'):'—';$('hnet').classList.toggle('online',!!(ifs&&wan(ifs)));
  if(!info)return;
  if(Number.isFinite(info.uptime)){started=performance.now()-1000*info.uptime;clock()}
  let tm=Number(info.localtime),zone='UTC';
  if(info.unixtime&&info.timeZone){try{new Intl.DateTimeFormat('en',{timeZone:info.timeZone});zone=info.timeZone;tm=info.unixtime}catch{}}
  if(!tm)return;
  tick=tm*1000-Date.now();fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'});
  day=new Intl.DateTimeFormat(lang,{timeZone:zone,weekday:'short',day:'numeric',month:'short'});clock()
 });setInterval(clock,1000);spark()
}
const titles={transfer:'Download / Upload',system:'System information',clients:'Connected devices',cpu:'CPU load',connections:'Connections',uptime:'Uptime',wifiCount:'Wi-Fi',temperature:'Temperature',traffic:'Live traffic',ram:'Memory',topology:'Network topology',discovered:'Discovered devices',interfaces:'Interfaces',wifi:'Wireless'};
const groups=[['Overview','transfer','system'],['Statistics','clients','cpu','connections','uptime','wifiCount','temperature'],['Monitoring','traffic','ram'],['Details','topology','discovered','interfaces','wifi']];
const keys=groups.flatMap(g=>g.slice(1)),store='hornet.layout.2',oldStore='hornet.layout.1';
const oldDefault=['transfer','clients','cpu','traffic','ram','system','interfaces','wifi'];
const optional=['wifiCount','temperature','topology','discovered'];
const isIface=x=>typeof x==='string'&&/^[a-zA-Z0-9_.:@-]{1,64}$/.test(x);
function preset(name='Default'){
 const off=name==='Home Wi-Fi'?['connections','topology']:name==='Multi-WAN'?['wifiCount','temperature','discovered','wifi','topology']:optional.slice();
 return {order:keys.slice(),off,traffic:name==='Multi-WAN'?['auto','wan']:['auto']};
}
function sanitize(input){
 const base=preset();
 if(!input||typeof input!=='object')return base;
 const order=Array.isArray(input.order)?input.order.filter(k=>keys.includes(k)):[];
 const off=Array.isArray(input.off)?input.off.filter(k=>keys.includes(k)):base.off;
 const slots=Array.isArray(input.traffic)?input.traffic.filter(isIface).slice(0,4):['auto'];
 return {order:[...new Set([...order,...keys])],off:[...new Set(off)],traffic:slots};
}
function layout(){
 try{
  let raw=localStorage.getItem(store);
  if(raw)return sanitize(JSON.parse(raw));
  raw=localStorage.getItem(oldStore);
  if(raw){
   const previous=JSON.parse(raw);
   if(!Array.isArray(previous?.order))return preset();
   const order=previous.order.map(k=>['down','up'].includes(k)?'transfer':k);
   const off=(Array.isArray(previous.off)?previous.off:[]).filter(k=>keys.includes(k));
   if(previous.off?.includes('down')&&previous.off?.includes('up'))off.push('transfer');
   const normal=[...new Set(order.filter(k=>oldDefault.includes(k)))];
   if(normal.join(',')===oldDefault.join(',')&&!off.length)return preset();
   return sanitize({order:normal,off:[...off,...optional],traffic:['auto']});
  }
 }catch{}
 return preset();
}
function customize(apply,getInterfaces){
 let state=layout(),dialog=el('dialog','hmodal hcustom-modal'),list=el('div','hoptions'),heading=el('div','hline hcustom-head'),actions=el('div','hline hcustom-actions'),presets=el('div','hpreset'),status=el('div','hcustom-status');
 const close=button('×',()=>dialog.close());close.setAttribute('aria-label',t('Close'));
 heading.append(el('strong','',t('Customize dashboard')),close);
 dialog.setAttribute('aria-label',t('Customize dashboard'));status.setAttribute('role','status');
 const choices=['Default','Home Wi-Fi','Multi-WAN'];
 let active=choices.find(name=>JSON.stringify(preset(name))===JSON.stringify(state))||'';
 function select(name){active=name;state=preset(name);draw()}
 for(let name of choices){const b=button(t(name),()=>select(name));b.dataset.preset=name;presets.append(b)}
 dialog.append(heading,el('small','hpreset-label',t('Preset')),presets,list,status,actions);
 document.body.append(dialog);dialog.onclose=()=>dialog.remove();
 function move(k,d){const i=state.order.indexOf(k),j=i+d;if(i<0||j<0||j>=keys.length)return;[state.order[i],state.order[j]]=[state.order[j],state.order[i]];active='';draw()}
 function draw(){
  list.replaceChildren();
  for(const b of presets.children)b.setAttribute('aria-pressed',String(b.dataset.preset===active));
  // Keep each row in its actual display order, including when moving across sections.
  let prev='';
  state.order.forEach((k,i)=>{
   const group=groups.find(g=>g.includes(k))?.[0]||'Overview';
   if(group!==prev){list.append(el('div','hcustom-section',t(group)));prev=group}
   const row=el('div','hopt');row.dataset.name=k;
   const label=el('div','hopt-label',t(titles[k]));
   const sw=button('',()=>{state.off=state.off.includes(k)?state.off.filter(x=>x!==k):state.off.concat(k);active='';draw()},'hswitch');
   sw.setAttribute('role','switch');sw.setAttribute('aria-label',t(titles[k]));sw.setAttribute('aria-checked',String(!state.off.includes(k)));
   const up=button('↑',()=>move(k,-1),'harrow'),down=button('↓',()=>move(k,1),'harrow');
   up.setAttribute('aria-label',t('Move up')+' '+t(titles[k]));down.setAttribute('aria-label',t('Move down')+' '+t(titles[k]));up.disabled=!i;down.disabled=i===keys.length-1;
   if(k==='traffic'){
    const slots=el('div','htraffic-options');
    state.traffic.forEach((selected,j)=>{
     const line=el('div','htraffic-option'),sel=el('select','htraffic-select'),add=(v,text)=>{let o=el('option','',text);o.value=v;sel.append(o)};
     add('auto',t('Auto')+' · WAN');
     const names=[...new Set((getInterfaces()||[]).map(x=>x.interface).filter(isIface).filter(x=>x!=='loopback'))];
     if(selected!=='auto'&&!names.includes(selected))names.push(selected);
     names.forEach(v=>add(v,v.toUpperCase()));sel.value=selected;sel.setAttribute('aria-label',t('Live traffic')+' '+(j+1));
     sel.onchange=()=>{state.traffic[j]=sel.value;active='';draw()};
     const rm=button('×',()=>{state.traffic.splice(j,1);active='';draw()},'htraffic-remove');rm.setAttribute('aria-label',t('Remove live traffic')+' '+(j+1));line.append(sel,rm);slots.append(line)
    });
    label.append(slots);
   }
   row.append(label,up,down,sw);list.append(row);
   if(k==='traffic'){
    const add=button('+ '+t('Add live traffic'),()=>{if(state.traffic.length>=4)return;const available=(getInterfaces()||[]).map(x=>x.interface).filter(x=>isIface(x)&&x!=='loopback'&&!state.traffic.includes(x));state.traffic.push(available[0]||'auto');state.off=state.off.filter(x=>x!=='traffic');active='';draw()});
    add.disabled=state.traffic.length>=4;const note=el('div','htraffic-add');note.append(add,el('small','',state.traffic.length+' / 4'));list.append(note)
   }
  })
 }
 draw();actions.append(button(t('Reset'),()=>select('Default')),button(t('Save layout'),()=>{
  const clean=sanitize(state);
  try{localStorage.setItem(store,JSON.stringify(clean))}catch{status.textContent=t('Unable to save');return}
  apply(clean);dialog.close()
 },'hbtn hgold'));
 if(typeof dialog.showModal==='function')dialog.showModal();else{dialog.open=true;dialog.classList.add('hmodal-fallback');dialog.close=()=>dialog.remove()}
 spark()
}
const num=x=>Number(x.toFixed(2)).toLocaleString(lang,{maximumFractionDigits:2});
function mount(host,p,{urls}){
 const grid=el('div','hgrid'),cards={},body={},stats={},icons={down:'download',up:'download',cpu:'pulse',clients:'laptop',connections:'link',uptime:'clock',wifiCount:'wifi',temperature:'pulse'};
 for(let k of keys){
  let card=cards[k]=el('section','hpanel h-'+k),head=el('div','hline');
  if(k==='transfer'){
   const totalLabels={ms:['Jumlah muat turun','Jumlah muat naik'],id:['Total unduh','Total unggah'],en:['Total download','Total upload']};
   for(let [i,key] of ['down','up'].entries()){
    let cell=el('div','h-'+key),title=el('div','hline');
    title.append(icon('download'),el('strong','',totalLabels[lang]?.[i]||t(i?'Upload':'Download')));
    stats[key]=el('b','hvalue','—');cell.append(title,stats[key],el('small','hhint','—'));card.append(cell)
   }
   continue
  }
  head.append(el('strong','',t(titles[k])));body[k]=el('div','hbody');card.append(head,body[k]);
  if(icons[k]){head.append(icon(icons[k]));stats[k]=el('b','hvalue','—');body[k].append(stats[k],el('small','hhint','—'))}
  let href=k==='wifi'?urls.wireless:k==='interfaces'?urls.network:null;
  if(href){let a=el('a','',t('Manage'));a.href=href;head.append(a)}
 }
 const apply=s=>{activeLayout=s;grid.replaceChildren(...s.order.filter(k=>!s.off.includes(k)).map(k=>cards[k]));makeTraffic();spark()};
 const custom=button(t('Customize'),()=>customize(apply,()=>ifs),'hbtn hcustom');custom.prepend(icon('sliders'));
 const top=el('div','hoverview-head');top.append(el('h2','htitle',t('Overview')),custom);host.append(top,grid);document.body.classList.add('cb-has-dash');
 // A single poll loop serves all selected interfaces. Duplicate devices share one RPC.
 const series={}, trafficViews=[], chartData=new Map(), nets=new Map();
 let sec=30;try{const n=Number(localStorage.getItem('hornet.seconds'));if(Number.isInteger(n)&&n>=1&&n<=60)sec=n}catch{}
 let trafficGeneration=0, activeLayout=preset();
 function makeTraffic(){
  trafficGeneration++;trafficViews.length=0;body.traffic.replaceChildren();
  for(const [i,selected] of activeLayout.traffic.entries()){
   const panel=el('div','htraffic-graph'),head=el('div','hline'),label=el('strong','','—'),plot=el('div','hplot'),legend=el('div','hlegend');
   const period=el('div','hstep'),value=el('output','',sec+' s'),less=button('⌄',()=>change(-1),'hstepbtn'),more=button('⌃',()=>change(1),'hstepbtn');
   less.setAttribute('aria-label','−1 s');more.setAttribute('aria-label','+1 s');period.append(less,value,more);
   head.append(label,period);legend.append(el('span','',t('Download')),el('span','',t('Upload')),el('span','','Mbps'));
   panel.append(head,legend,plot);body.traffic.append(panel);
   trafficViews.push({selected,label,plot,value,less,more,id:i,device:null})
  }
  if(!trafficViews.length)body.traffic.append(el('small','hhint',t('Add live traffic')));
  change(0)
 }
 function change(delta){
  sec=Math.min(60,Math.max(1,sec+delta));if(delta)try{localStorage.setItem('hornet.seconds',String(sec))}catch{}
  trafficViews.forEach(v=>{v.less.disabled=sec===1;v.more.disabled=sec===60;v.value.textContent=sec+' s';drawChart(v)})
 }
 function drawChart(v){
  const history=chartData.get(v.device)||[],count=Math.min(12,sec),bins=Array.from({length:count},()=>[]),now=Date.now();
  for(let [at,a,b] of history){let j=count-1-Math.floor((now-at)*count/(1000*sec));if(bins[j])bins[j].push([a,b])}
  const avg=bins.map(g=>g.length?[0,1].map(i=>g.reduce((a,b)=>a+b[i],0)/g.length):null);
  const top=Math.max(1,Math.ceil(Math.max(...avg.filter(Boolean).flat(),0)*1.1));let svg='',segments=[],line=[];
  for(let j=0;j<5;j++){let y=10+40*j;svg+='<path stroke="currentColor" opacity=".12" d="M46 '+y+'h543"/><text x="40" y="'+(y+4)+'" text-anchor="end">'+num(top*(1-j/4))+'</text>'}
  avg.forEach((a,j)=>{const x=46+543*(j+.5)/count;if(!a){if(line.length)segments.push(line);line=[];return}const h=a[0]*160/top,y=170-a[1]*160/top;svg+='<rect fill="#ffb736" x="'+(x-14)+'" width="28" rx="4" height="'+h+'" y="'+(170-h)+'"/><circle cx="'+x+'" cy="'+y+'" r="3" fill="#23daca"/>';line.push(x+','+y)});
  if(line.length)segments.push(line);
  const ticks=Math.min(6,sec);
  for(let j=0;j<=ticks;j++){const n=Math.round(sec*j/ticks);svg+='<text x="'+(46+543*(1-n/sec))+'" y="191" text-anchor="middle">'+(n?'−'+n:'0')+'s</text>'}
  v.plot.innerHTML='<svg viewBox="0 0 600 200" width="100%" role="img" aria-label="Traffic (Mbps)">'+svg+segments.map(p=>'<polyline points="'+p.join(' ')+'" fill="none" stroke="#23daca" stroke-width="3" stroke-linecap="round"/>').join('')+'</svg>';
 }
 function resolveInterface(name){return name==='auto'?wan(ifs):ifs.find(x=>x.interface===name)}
 function metric(k,n,unit,precision=1){
  let node=stats[k];if(!Number.isFinite(n)){node.textContent='—';node.nextSibling.textContent='—';return}
  node.replaceChildren(num(Number(n.toFixed(precision))),el('small','',unit));let now=Date.now(),l=series[k]??=[];
  l.push([now,n]);while(l.length>1&&now-l[0][0]>600000)l.shift();
  let diff=n-l[0][1],time=Math.round((now-l[0][0])/1000);
  node.nextSibling.textContent=time?(diff>=0?'▲ +':'▼ ')+num(diff)+' '+unit:t('Live')
 }
 function total(k,bytes,speed){
  let node=stats[k],scale=bytes>=1e12?12:bytes>=1e9?9:6;
  if(Number.isFinite(bytes)&&bytes>=0)node.replaceChildren(num(bytes/10**scale),el('small','',({6:'MB',9:'GB',12:'TB'})[scale]));
  else node.textContent='—';
  node.nextSibling.textContent=Number.isFinite(speed)?(k==='down'?'↓ ':'↑ ')+num(speed)+' Mbps':'—'
 }
 function rows(k,data){
  const lines=data.map(([label,val,status])=>{
   let row=el('div','hrow');row.append(el('span','',label),el('span','',val||'—'));
   if(status!=null)row.append(el('small',status?'hon':'hoff',t(status?'Connected':'Disconnected')));
   return row
  });body[k].replaceChildren(...lines)
 }
 let board={},phone=null,lastCPU,ifs=[],dev;
 apply(layout());
 every(60000,async()=>{board=await safe(p.board)||{};if(board.hostname)$("hname").textContent=board.hostname;if(board.model)$("hmodel").textContent=board.model;phone=await safe(p.phoneNumber)});
 every(10000,async()=>{
  const [list,radios,arp]=await Promise.all([safe(p.interfaces),safe(p.wireless),safe(p.neighbors)]);
  ifs=list||network||[];let link=wan(ifs);dev=link?.l3_device||link?.device;
  rows('interfaces',ifs.filter(a=>a.interface!=='loopback').map(a=>[a.interface.toUpperCase(),a['ipv4-address']?.[0]?.address||a['ipv6-address']?.[0]?.address||a.proto,a.up===true]));
  let wifi=Object.values(radios||{}).flatMap(r=>(r.interfaces||[]).map(x=>[x.config?.ssid||x.iwinfo?.ssid||x.ifname,x.ifname,!!(r.up&&!x.config?.disabled)]));
  rows('wifi',wifi.length?wifi:[[t('Wireless'),t('Unavailable')]]);
  const stations=await safe(()=>p.stations(wifi.filter(x=>x[2]).map(x=>x[1]).filter(Boolean)));
  let macs=new Set((stations||[]).map(x=>x.mac?.toLowerCase()).filter(Boolean));
  for(let line of (arp||'').trim().split('\n')){let a=line.split(/\s+/);if((Number(a[2])&2)&&a[5]!==dev&&a[3]!=='00:00:00:00:00:00')macs.add(a[3].toLowerCase())}
  metric('clients',arp!=null||stations!=null?macs.size:NaN,'',0);
  metric('wifiCount',radios==null?NaN:wifi.filter(x=>x[2]).length,'',0);
  rows('discovered',macs.size?[...macs].sort().map(mac=>[mac,t('Discovered devices')]):[[t('Discovered devices'),arp==null&&stations==null?t('Unavailable'):'0']]);
  rows('topology',ifs.filter(a=>a.up&&a.interface!=='loopback').map(a=>[a.interface.toUpperCase(),a.l3_device||a.device||a.proto,true]));
 });
 every(1000,async()=>{
  const generation=trafficGeneration,visible=!activeLayout.off.includes('traffic'),wanted=new Set();
  const showTransfer=!activeLayout.off.includes('transfer'),wanDev=showTransfer?dev:null;
  if(wanDev)wanted.add(wanDev);
  if(visible)for(const v of trafficViews){
   const link=resolveInterface(v.selected),d=link?.up?(link.l3_device||link.device):null;
   v.device=d||null;v.label.textContent=(v.selected==='auto'?t('Auto')+' · ':'')+(link?.interface?.toUpperCase()||v.selected.toUpperCase())+(d?' ('+d+')':' · '+t('Unavailable'));
   if(d)wanted.add(d)
  }
  for(const key of nets.keys())if(!wanted.has(key)){nets.delete(key);chartData.delete(key)}
  const results=await Promise.all([...wanted].map(async d=>[d,await safe(()=>p.devStats(d))]));
  if(generation!==trafficGeneration)return;
  const now=Date.now();
  let measured=new Map();
  for(const [d,net] of results){
   const rx=Number(net?.rx_bytes),tx=Number(net?.tx_bytes);
   if(net?.rx_bytes==null||net?.tx_bytes==null||!Number.isFinite(rx)||!Number.isFinite(tx)||rx<0||tx<0){nets.delete(d);chartData.delete(d);continue}
   const old=nets.get(d);let a,b;
   if(old&&rx>=old.rx&&tx>=old.tx&&now>old.now){
    const rate=.008/(now-old.now);a=(rx-old.rx)*rate;b=(tx-old.tx)*rate;
    const history=chartData.get(d)||[];history.push([now,a,b]);while(history.length>65||history[0]?.[0]<now-61000)history.shift();chartData.set(d,history)
   }else chartData.delete(d);
   nets.set(d,{rx,tx,now});measured.set(d,{rx,tx,a,b});
  }
  if(showTransfer){const m=wanDev===dev?measured.get(wanDev):null;total('down',m?.rx,m?.a);total('up',m?.tx,m?.b)}
  if(visible)trafficViews.forEach(drawChart)
 });
 every(3000,async()=>{
  const [info,cpu,conn,temp]=await Promise.all([safe(p.info),safe(p.cpuStat),activeLayout.off.includes('connections')?null:safe(p.connections),activeLayout.off.includes('temperature')?null:safe(p.temperature)]);
  metric('connections',conn==null?NaN:conn,'',0);metric('temperature',temp==null?NaN:temp,'°C',1);
  if(Number.isFinite(info?.uptime)){stats.uptime.textContent=C.fmt.duration(info.uptime);stats.uptime.nextSibling.textContent=t('Live')}else{stats.uptime.textContent='—';stats.uptime.nextSibling.textContent='—'}
  if(cpu){let a=cpu.trim().split('\n')[0].trim().split(/\s+/).slice(1,9).map(Number),total=a.reduce((x,y)=>x+y,0),idle=a[3]+(a[4]||0);
   if(lastCPU&&Number.isFinite(total)&&Number.isFinite(idle)&&total>lastCPU.total)metric('cpu',Math.max(0,Math.min(100,(1-(idle-lastCPU.idle)/(total-lastCPU.total))*100)),'%',0);
   lastCPU={total,idle}}
  let r=board.release||{},lan=ifs.find(x=>x.interface==='lan'),m=info?.memory;
  rows('system',[[t('Hostname'),board.hostname],...(board.compiler||r.compiler?[[t('Compiler'),board.compiler||r.compiler]]:[]),[t('Model'),board.model||board.board_name],[t('Target Platform'),r.target],[t('Firmware'),r.description||[r.distribution,r.version,r.revision].filter(Boolean).join(' ')],[t('Kernel'),board.kernel],[t('WAN IPv4/IPv6'),['ipv4-address','ipv6-address'].flatMap(k=>(wan(ifs)?.[k]||[]).map(v=>v.address)).join(' · ')],[t('LAN IP'),lan?.['ipv4-address']?.[0]?.address],[t('PHONE NO'),phone||t('Unavailable')]]);
  if(Number.isFinite(m?.total)&&m.total>0){
   let free=Math.min(m.total,Math.max(0,m.available??(+m.free+(m.cached||0)+(m.buffered||0)))),used=m.total-free,pct=used*100/m.total;
   let gauge=el('div','hgauge'),labels=el('div','hlabels');
   for(let j=0;j<24;j++){let bar=el('i',j<Math.round(24*pct/100)?'lit':'');bar.style.transform='rotate('+(-86+j*172/23)+'deg)';gauge.append(bar)}
   gauge.append(el('b','',num(+pct.toFixed(1))+'%'));
   for(let [k,v] of [['Used',used],['Free',free]]){let box=el('div','',t(k));box.append(el('b','',num(Math.round(v/1048576))+' MiB'));labels.append(box)}
   body.ram.replaceChildren(gauge,labels)
  }else body.ram.replaceChildren(el('small','hhint',t('Unavailable')))
 })
}
window.Hornet={nav,mount}
})();
