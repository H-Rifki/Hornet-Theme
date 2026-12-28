Object.assign(window.Carbon.I18N,({"ms": {"Connected devices": "Peranti bersambung", "Network traffic": "Trafik rangkaian", "CPU load": "Beban CPU", "System information": "Maklumat sistem", "Memory": "Memori", "Wireless": "Tanpa wayar", "Interfaces": "Antara muka", "Manage": "Urus", "Live": "Langsung", "Available": "Tersedia", "Unavailable": "Tidak tersedia", "Connected": "Bersambung", "Disconnected": "Terputus", "Download": "Muat turun", "Upload": "Muat naik", "Used": "Digunakan", "Free": "Kosong", "Local Time": "Masa tempatan", "Target Platform": "Platform sasaran", "PHONE NO": "NO. TELEFON", "Customize Overview": "Sesuaikan gambaran keseluruhan", "Customize": "Sesuaikan", "Menu": "Menu", "Search menu": "Cari menu", "Reset": "Tetapkan semula", "Save": "Simpan", "Hostname": "Nama hos", "Compiler": "Pengkompil", "Uptime": "Tempoh operasi", "Online": "Dalam talian", "Offline": "Luar talian", "Log out": "Log keluar", "Overview": "Gambaran keseluruhan"}, "id": {"Connected devices": "Perangkat terhubung", "Network traffic": "Lalu lintas jaringan", "CPU load": "Beban CPU", "System information": "Informasi sistem", "Memory": "Memori", "Wireless": "Nirkabel", "Interfaces": "Antarmuka", "Manage": "Kelola", "Live": "Langsung", "Available": "Tersedia", "Unavailable": "Tidak tersedia", "Connected": "Terhubung", "Disconnected": "Terputus", "Download": "Unduh", "Upload": "Unggah", "Used": "Terpakai", "Free": "Bebas", "Local Time": "Waktu lokal", "Target Platform": "Platform target", "PHONE NO": "NO. TELEPON", "Customize Overview": "Sesuaikan ringkasan", "Customize": "Sesuaikan", "Menu": "Menu", "Search menu": "Cari menu", "Reset": "Atur ulang", "Save": "Simpan", "Hostname": "Nama host", "Compiler": "Kompilator", "Uptime": "Waktu aktif", "Online": "Daring", "Offline": "Luring", "Log out": "Keluar", "Overview": "Ringkasan"}})[document.documentElement.lang]||{});
Object.assign(window.Carbon.I18N.ms||{}, {"Customize Overview":"Sesuaikan dashboard","Save layout":"Simpan susun atur","Live traffic":"Trafik langsung","Add live traffic":"Tambah trafik langsung","Remove live traffic":"Buang trafik langsung","Statistics":"Statistik","Monitoring":"Pemantauan","Details":"Butiran","Preset":"Pratetap","Move up":"Alih ke atas","Move down":"Alih ke bawah","Discovered devices":"Peranti dikesan","Network topology":"Topologi rangkaian","Connections":"Sambungan","Temperature":"Suhu"});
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
function nav(p,model){
 addSettingsButton();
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
   if(item.name==='system'){
    const link=el('a','','Hornet Theme');link.href='#hornet-theme';
    link.onclick=e=>{e.preventDefault();themeSettings()};sub.append(link)
   }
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
const titles={health:'Router Status',storage:'Storage',quick:'Quick actions',transfer:'Download / Upload',system:'System information',connections:'Connections',uptime:'Uptime',wifiCount:'Wi-Fi',traffic:'Network traffic',topology:'Network topology',discovered:'Discovered devices',interfaces:'Interfaces',wifi:'Wireless'};
const groups=[['Overview','transfer','system'],['Statistics','clients','cpu','connections','uptime','wifiCount','temperature'],['Monitoring','traffic','ram'],['Details','topology','discovered','interfaces','wifi']];
const legacyKeys=groups.flatMap(g=>g.slice(1));
const keys=['transfer','system','health','storage','interfaces','traffic','wifi','connections','uptime','wifiCount','topology','discovered','quick'],store='hornet.layout.2',oldStore='hornet.layout.1';
const oldDefault=['transfer','clients','cpu','traffic','ram','system','interfaces','wifi'];
const optional=['connections','uptime','wifiCount','topology','discovered'];
const isIface=x=>typeof x==='string'&&/^[a-zA-Z0-9_.:@-]{1,64}$/.test(x);
function preset(name='Default'){
 const off=name==='Home Wi-Fi'?['connections','topology']:name==='Multi-WAN'?['wifiCount','discovered','wifi','topology']:optional.slice();
 return {order:keys.slice(),off,traffic:name==='Multi-WAN'?['auto','wan']:['auto']};
}
function sanitize(input){
 const base=preset();
 if(!input||typeof input!=='object')return base;
 const order=Array.isArray(input.order)?input.order.filter(k=>keys.includes(k)):[];
 if(order.includes('system'))order.splice(order.indexOf('system')+1,0,...['health','storage'].filter(k=>!order.includes(k)));
 const off=Array.isArray(input.off)?input.off.filter(k=>keys.includes(k)):base.off;
 const slots=Array.isArray(input.traffic)?input.traffic.filter(isIface).slice(0,4):['auto'];
 return {order:[...new Set([...order,...keys])],off:[...new Set(off)],traffic:slots};
}
function layout(){
 try{
  let raw=localStorage.getItem(store);
  if(raw){
   const saved=JSON.parse(raw);
   if(saved?.order?.join?.()===legacyKeys.join() && saved.off?.join?.()===optional.slice(2).join() && saved.traffic?.join?.()==='auto')return preset();
   return sanitize(saved);
  }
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
 heading.append(el('strong','',t('Customize Overview')),close);
 dialog.setAttribute('aria-label',t('Customize Overview'));status.setAttribute('role','status');
 const choices=['Default','Home Wi-Fi','Multi-WAN'];
 let active=choices.find(name=>JSON.stringify(preset(name))===JSON.stringify(state))||'';
 function select(name){active=name;state=preset(name);draw()}
 for(let name of choices){const b=button(t(name),()=>select(name));b.dataset.preset=name;presets.append(b)}
 dialog.append(heading,el('small','hpreset-label',t('Preset')),presets,list,status,actions);
 document.body.append(dialog);dialog.onclose=()=>dialog.remove();
 function move(k,d){
  const i=state.order.indexOf(k),j=i+d;
  if(i<0||j<0||j>=keys.length||!d)return;
  const before=new Map(Array.from(list.querySelectorAll?.('.hopt')||[],r=>[r.dataset.name,r.getBoundingClientRect().top]));
  const scroll=list.scrollTop;
  state.order.splice(i,1);state.order.splice(j,0,k);active='';draw();list.scrollTop=scroll;
  if(!before.size||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  for(const r of list.querySelectorAll('.hopt')){
   const dy=before.get(r.dataset.name)-r.getBoundingClientRect().top;
   if(dy)r.animate?.([{transform:'translateY('+dy+'px)'},{transform:'none'}],{duration:230,easing:'cubic-bezier(.2,.8,.2,1)'})
  }
 }
 function gripFor(row,k,i){
  const handle=el('span','hgrip','⠿');
  handle.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   handle.setPointerCapture(e.pointerId);
   const start=list.scrollTop;let target=i;
   row.classList.add('hdrag');
   handle.onpointermove=ev=>{
    const box=list.getBoundingClientRect();
    if(ev.clientY<box.top+28)list.scrollTop-=9;
    if(ev.clientY>box.bottom-28)list.scrollTop+=9;
    row.style.transform='translateY('+(ev.clientY-e.clientY+list.scrollTop-start)+'px)';
    target=i;
    for(const [idx,r] of Array.from(list.querySelectorAll('.hopt')).entries()){
     if(idx===i)continue;
     const b=r.getBoundingClientRect(),mid=b.top+b.height/2;
     if(idx<i&&ev.clientY<mid)target=Math.min(idx,target);
     if(idx>i&&ev.clientY>mid)target=idx;
    }
    list.querySelectorAll('.hopt').forEach((r,n)=>r.classList.toggle('hdrop',n===target&&target!==i))
   };
   handle.onlostpointercapture=handle.onpointercancel=()=>{handle.onpointermove=handle.onpointerup=null;row.style.transform='';row.classList.remove('hdrag');list.querySelector('.hdrop')?.classList.remove('hdrop')};
   handle.onpointerup=()=>move(k,target-i)
  };
  return handle
 }
 function draw(){
  list.replaceChildren();
  for(const b of presets.children)b.setAttribute('aria-pressed',String(b.dataset.preset===active));
  state.order.forEach((k,i)=>{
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
   row.append(gripFor(row,k,i),label,up,down,sw);list.append(row);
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
const deviceOf=l=>l?.up?(l.l3_device||l.device):null;
function uplinks(list){
 const seen=new Set();
 return list.filter(l=>{
  const d=deviceOf(l);
  if(!d||seen.has(d)||/^(lan|loopback|vpn|tailscale|tun|tap|wg|wireguard|zerotier|ipsec|openvpn|br-lan)/i.test(l.interface)||
   /^(tun|tap|wg|tailscale|zt|br-lan|vpn|ipsec)/i.test(d)||/^(wireguard|openvpn|gre|6in4|6rd|dslite|map|464xlat)/i.test(l.proto))return false;
  if(!/^(wan|wwan|cellular|modem|lte|5g|4g)/i.test(l.interface)&&!(l.route||[]).some(r=>+r.mask===0&&['0.0.0.0','::'].includes(r.target)))return false;
  seen.add(d);return true
 })
}
function selectBox(label,options,selected,fn){
 const s=el('select','hn-select');s.setAttribute('aria-label',label);
 for(const [v,name] of options){const o=el('option','',name);o.value=v;s.append(o)}
 s.value=selected;s.onchange=()=>fn(s.value);return s
}
function amount(n){
 if(!Number.isFinite(n)||n<0)return '—';
 const i=Math.min(4,Math.floor(Math.log10(Math.max(n,1))/3));
 return num(n/1000**i)+' '+['B','KB','MB','GB','TB'][i]
}
function dayKey(date){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')}
function recordedAmount(n){
 if(!Number.isFinite(n))return '—';
 const i=Math.min(5,Math.floor(Math.log2(Math.max(n,1))/10));
 return num(n/1024**i)+' '+['B','KiB','MiB','GiB','TiB','PiB'][i]
}
function summary(card,readUsage){
 const head=el('div','hn-usage-head'),name=el('strong','','—'),sum=el('div','hn-sum'),result=el('strong','','—'),note=el('small','hn-note');
 const date=el('input','hn-select');date.type='date';date.value=dayKey(new Date());date.setAttribute('aria-label','Custom Date');date.hidden=true;
 const options=['Current Session','Today','Yesterday','This Week','This Month','Custom Date'];
 const period=selectBox('Usage period',['All Time',...options].map(n=>[n,n]),'All Time',render);
 head.append(name,period);card.append(head,date);
 const cells=['Download','Upload'].map((label,i)=>{
  const cell=el('div',i?'h-up':'h-down'),title=el('div','hline'),rate=el('b','hvalue','—'),total=el('small','hhint','—');
  title.append(icon('download'),el('strong','',t(label)));cell.append(title,rate,total);card.append(cell);return {rate,total}
 });
 sum.append(el('span','','Total usage'),result);card.append(sum,note);
 let last,device,days={},key='',previous,dirty=false,flushed=0,failed=false;
 let records=[],unavailable=true;
 if(readUsage)every(60000,async()=>{
  const raw=await safe(readUsage);
  let data;
  try{data=typeof raw==='string'?JSON.parse(raw):raw}catch{}
  unavailable=!Array.isArray(data?.interfaces)||String(data.jsonversion)!=='2';
  if(!unavailable)records=data.interfaces;
  render()
 });
 function flush(){
  if(!dirty)return;
  try{localStorage.setItem(key,JSON.stringify(days));dirty=false;failed=false;flushed=Date.now()}catch{failed=true}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
 window.addEventListener?.('pagehide',flush);
 window.addEventListener?.('storage',e=>{
  if(e.key!==key||!e.newValue)return;
  try{const incoming=JSON.parse(e.newValue);for(const [k,v] of Object.entries(incoming)){
   if(v.at>(days[k]?.at||0))days[k]=v
  }}catch{}
 });
 function render(){
  const index=options.indexOf(period.value),now=new Date(),today=dayKey(now);
  date.hidden=index!==5;date.max=today;
  let values=last?[last.rx,last.tx]:[];
  if(index===-1){
   const entry=records.find(row=>row?.name===device),total=entry?.traffic?.total;
   values=[total?.rx,total?.tx];
   if(!values.every(n=>Number.isSafeInteger(n)&&n>=0))values=[];
   const stamp=Number(entry?.updated?.timestamp)*1000;
   const valid=Number.isFinite(stamp)&&stamp>0&&stamp<8.64e15;
   const warning=unavailable?'vnStat unavailable':!values.length?'No vnStat data for this WAN':
    !valid?'Update time unknown':now-stamp>3600000?'Last record over 1h old':stamp-now>300000?'Check router clock':'';
   note.textContent=[valid?'vnStat · '+new Date(stamp).toLocaleString(lang):'',warning].filter(Boolean).join(' · ');
  }else if(index>0){
   if(index===2)now.setDate(now.getDate()-1);
   if(index===3)now.setDate(now.getDate()-(now.getDay()+6)%7);
   if(index===4)now.setDate(1);
   const start=index===5?date.value:dayKey(now),end=index===2||index===5?start:today;
   const found=Object.entries(days).filter(([d,r])=>d>=start&&d<=end&&r.samples>0);
   values=found.length?[0,1].map(i=>found.reduce((n,[,r])=>n+r.bytes[i],0)):[]
  }
  const format=index===-1?recordedAmount:amount;
  if(index!==-1)note.textContent=index?(values.length?'Partial history · observed in this browser':'No recorded data')+(failed?' · Storage unavailable':''):'';
  cells.forEach(({rate,total},i)=>{
   const v=i?last?.b:last?.a;
   if(Number.isFinite(v))rate.replaceChildren(num(v),el('small','','Mbps'));else rate.textContent='—';
   total.textContent='Total  '+format(values[i])
  });
  result.textContent=format(values[0]+values[1])
 }
 date.onchange=render;
 return (link,m,now)=>{
  const d=deviceOf(link);
  name.textContent=d?link.interface.toUpperCase()+' ('+d+')':t('Unavailable');
  if(device!==d){
   flush();dirty=false;device=d;previous=null;days={};key='hornet.usage.1.'+d;
   try{const saved=JSON.parse(localStorage.getItem(key)||'{}');
    for(const [day,r] of Object.entries(saved))if(/^\d{4}-\d\d-\d\d$/.test(day)&&Array.isArray(r?.bytes)&&r.bytes.length===2&&r.bytes.every(Number.isFinite))days[day]=r
   }catch{}
  }
  last=m;
  if(m){
   const day=dayKey(new Date(now));
   let r=days[day];
   if(!r){
    r=days[day]={bytes:[0,0],samples:0,at:0};
    for(const old of Object.keys(days).sort().slice(0,-366))delete days[old]
   }
   if(previous&&previous.day===day&&now>previous.now&&now-previous.now<4000&&m.rx>=previous.rx&&m.tx>=previous.tx){
    if(r.at<=previous.now){r.bytes[0]+=m.rx-previous.rx;r.bytes[1]+=m.tx-previous.tx;r.samples++;r.at=now;dirty=true}
    if(now-flushed>15000)flush()
   }
   previous={...m,now,day}
  }else previous=null;
  render()
 }
}

function mount(host,p,{urls}){
 let updateSummary;
 const grid=el('div','hgrid'),cards={},body={},stats={},icons={down:'download',up:'download',connections:'link',uptime:'clock',wifiCount:'wifi'};
 for(let k of keys){
  let card=cards[k]=el('section','hpanel h-'+k),head=el('div','hline');
  card.dataset.lightKey=k;
  if(k==='transfer'){
   updateSummary=summary(card,p.usage);
   continue
  }
  head.append(el('strong','',t(titles[k])));body[k]=el('div','hbody');card.append(head,body[k]);
  if(icons[k]){head.append(icon(icons[k]));stats[k]=el('b','hvalue','—');body[k].append(stats[k],el('small','hhint','—'))}
  let href=k==='wifi'?urls.wireless:k==='interfaces'?urls.network:null;
  if(href){let a=el('a','',t('Manage'));a.href=href;head.append(a)}
 }
 const apply=s=>{activeLayout=s;grid.replaceChildren(...s.order.filter(k=>!s.off.includes(k)).map(k=>cards[k]));makeTraffic();spark()};
 const custom=button(t('Customize Overview'),()=>customize(apply,()=>ifs),'hbtn hcustom');custom.prepend(icon('sliders'));
 const top=el('div','hoverview-head');top.append(el('h2','htitle',t('Overview')));host.append(top,grid,custom);document.body.classList.add('cb-has-dash');
 // A single poll loop serves all selected interfaces. Duplicate devices share one RPC.
 const series={}, trafficViews=[], chartData=new Map(), nets=new Map();
 const periods=[10,30,60,300,900],modes=['Auto','Manual','Multi-interface','All WAN'];
 let sec=30,mode='Auto',manual='',trafficGeneration=0,activeLayout=preset(),aggregate='',slots='';
 try{
  const n=Number(localStorage.getItem('hornet.seconds'));
  if(periods.includes(n))sec=n;
  manual=localStorage.getItem('hornet.manual')||'';
  if(!isIface(manual))manual='';
  const saved=localStorage.getItem('hornet.mode');
  if(modes.includes(saved))mode=saved
 }catch{}
 const save=(k,v)=>{try{localStorage.setItem('hornet.'+k,v)}catch{}};
 const period=selectBox('Graph duration',periods.map((v,i)=>[String(v),['10s','30s','1m','5m','15m'][i]]),String(sec),v=>{
  sec=Number(v);save('seconds',v);trafficViews.forEach(drawChart)
 });
 cards.traffic.firstChild.append(period);
 const tabs=el('div','hn-modes');
 const buttons=modes.map(m=>{
  const b=button(m,()=>{mode=m;save('mode',mode);makeTraffic()},'hn-tab');
  tabs.append(b);return b
 });
 let interfaceList='';
 function makeTraffic(){
  const config=activeLayout.traffic.join(',');
  if(slots!==config&&(slots||!localMode())){
   mode=activeLayout.traffic.length===1&&config==='auto'?'Auto':'Multi-interface';
   save('mode',mode)
  }
  slots=config;
  trafficGeneration++;trafficViews.length=0;body.traffic.replaceChildren(tabs);
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(modes[i]===mode)));
  const names=ifs.map(l=>l.interface).filter(n=>isIface(n)&&n!=='loopback');
  interfaceList=names.join(',');
  if(mode==='Manual'){
   if(!manual)manual=wan(ifs)?.interface||names[0]||'';
   if(manual&&!names.includes(manual))names.push(manual);
   body.traffic.append(selectBox('Interface',names.map(n=>[n,n.toUpperCase()]),manual,v=>{manual=v;save('manual',v);makeTraffic()}))
  }
  if(mode==='Multi-interface')body.traffic.append(button('Edit interfaces',()=>{
   custom.click();document.querySelector('.hoptions [data-name=traffic]')?.scrollIntoView({block:'center'})
  },'hn-edit'));
  const multi=activeLayout.traffic.length===1&&activeLayout.traffic[0]==='auto'&&ifs.length?['auto',...names.filter(n=>n!==wan(ifs)?.interface&&deviceOf(resolveInterface(n))&&deviceOf(resolveInterface(n))!==deviceOf(wan(ifs))).slice(0,3)]:activeLayout.traffic;
  const selected=mode==='Multi-interface'?multi:[mode==='Manual'?manual:'auto'];
  for(const [i,key] of selected.entries()){
   const panel=el('div','htraffic-graph'),label=el('strong','hn-link','—'),plot=el('div','hplot'),legend=el('div','hlegend');
   const down=el('span','','Download —'),up=el('span','','Upload —');
   legend.append(down,up);const scale=el('small','hn-scale','Independent scales');panel.append(label,legend,plot,scale);body.traffic.append(panel);
   trafficViews.push({selected:key,label,plot,scale,down,up,id:i,device:null})
  }
  if(!selected.length)body.traffic.append(el('small','hhint',t('Add live traffic')))
 }
 function localMode(){try{return modes.includes(localStorage.getItem('hornet.mode'))}catch{return false}}
 function drawChart(v){
  const history=chartData.get(v.device)||[],now=Date.now();
  // Expand the visible range as data arrives. Do not invent missing history.
  const end=history[history.length-1]?.[0]||now;
  const windowMs=Math.min(sec*1000,Math.max(1000,end-(history[0]?.[0]||end)));
  const start=end-windowMs;
  v.scale.textContent='Independent scales'+(windowMs<sec*1000?' · '+(history.length>1?Math.round(windowMs/1000):0)+'s / '+sec+'s':'');
  const data=history.filter(row=>row[0]>=start&&now-row[0]<=sec*1000+1000);
  const current=data[data.length-1];
  [v.down,v.up].forEach((e,k)=>e.textContent=t(k?'Upload':'Download')+' '+(current?num(current[k+1])+' Mbps':'—'));
  if(data.length<2){v.plot.textContent=current?'…':'—';return}
  // Bin long windows by time and leave sampling gaps empty.
  const groups=[];let group=[],prev=0;
  for(const [at,a,b] of data){
   if(at-prev>3500){group=[];groups.push(group)}
   const bin=Math.floor((at-start)*150/windowMs),last=group[group.length-1];
   if(last&&last.bin===bin){last.a+=a;last.b+=b;last.n++}
   else group.push({bin,x:600*(at-start)/windowMs,a,b,n:1});
   prev=at
  }
  let svg='';
  for(const [k,color] of ['#ffc12b','#00dac5'].entries()){
   const id='hnCurve'+v.id+'x'+k,get=r=>(k?r.b:r.a)/r.n;
   const max=Math.max(.001,...groups.flat().map(get))*1.12,base=k?192:98;
   svg+='<defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+color+'" stop-opacity=".48"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></linearGradient></defs>';
   for(const g of groups){
    if(g.length<2)continue;
    let path='',px,py;
    for(const r of g){
     const x=+r.x.toFixed(2),y=+(base-90*get(r)/max).toFixed(2),mid=(px+x)/2;
     path+=path?' C'+mid+' '+py+' '+mid+' '+y+' '+x+' '+y:'M'+x+' '+y;
     px=x;py=y
    }
    svg+='<path fill="url(#'+id+')" d="'+path+' V'+(base+7)+' H'+g[0].x+' Z"/><path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="3.5" stroke-linecap="round"/>'
   }
  }
  v.plot.innerHTML='<svg viewBox="0 0 600 200" width="100%" role="img" aria-label="Download and upload, independent scales">'+svg+'</svg>';
  v.plot.title='Independent scales · '+sec+' s';
  if(windowMs===sec*1000&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
   v.plot.firstChild?.animate?.([{transform:'translateX('+Math.min(10,100/sec)+'%)'},{transform:'translateX(0)'}],{duration:980,easing:'linear'})
 }
 function record(d,now,a,b){
  const history=chartData.get(d)||[];history.push([now,a,b]);
  while(history.length>930||history[0]?.[0]<now-901000)history.shift();
  chartData.set(d,history)
 }
 function resolveInterface(name){return name==='auto'?wan(ifs):ifs.find(x=>x.interface===name)}
 function metric(k,n,unit,precision=1){
  let node=stats[k];if(!Number.isFinite(n)){node.textContent='—';node.nextSibling.textContent='—';return}
  node.replaceChildren(num(Number(n.toFixed(precision))),el('small','',unit));let now=Date.now(),l=series[k]??=[];
  l.push([now,n]);while(l.length>1&&now-l[0][0]>600000)l.shift();
  let diff=n-l[0][1],time=Math.round((now-l[0][0])/1000);
  node.nextSibling.textContent=time?(diff>=0?'▲ +':'▼ ')+num(diff)+' '+unit:t('Live')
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
 every(60000,async()=>{board=await safe(p.board)||{};if(board.hostname)for(const id of ['hname','hn-host']){const e=$(id);if(e)e.textContent=board.hostname}if(board.model)$("hmodel").textContent=board.model;phone=await safe(p.phoneNumber)});
 every(10000,async()=>{
  const [list,radios,arp]=await Promise.all([safe(p.interfaces),safe(p.wireless),safe(p.neighbors)]);
  ifs=list||network||[];let link=wan(ifs);dev=deviceOf(link);
  if((mode==='Manual'||mode==='Multi-interface')&&ifs.map(l=>l.interface).filter(n=>isIface(n)&&n!=='loopback').join(',')!==interfaceList)makeTraffic();
  rows('interfaces',ifs.filter(a=>a.interface!=='loopback').map(a=>[a.interface.toUpperCase(),a['ipv4-address']?.[0]?.address||a['ipv6-address']?.[0]?.address||a.proto,a.up===true]));
  let wifi=Object.values(radios||{}).flatMap(r=>(r.interfaces||[]).map(x=>[x.config?.ssid||x.iwinfo?.ssid||x.ifname,x.ifname,!!(r.up&&!x.config?.disabled)]));
  rows('wifi',wifi.length?wifi:[[t('Wireless'),t('Unavailable')]]);
  const stations=await safe(()=>p.stations(wifi.filter(x=>x[2]).map(x=>x[1]).filter(Boolean)));
  let macs=new Set((stations||[]).map(x=>x.mac?.toLowerCase()).filter(Boolean));
  for(let line of (arp||'').trim().split('\n')){let a=line.split(/\s+/);if((Number(a[2])&2)&&a[5]!==dev&&a[3]!=='00:00:00:00:00:00')macs.add(a[3].toLowerCase())}
  metric('wifiCount',radios==null?NaN:wifi.filter(x=>x[2]).length,'',0);
  rows('discovered',macs.size?[...macs].sort().map(mac=>[mac,t('Discovered devices')]):[[t('Discovered devices'),arp==null&&stations==null?t('Unavailable'):'0']]);
  rows('topology',ifs.filter(a=>a.up&&a.interface!=='loopback').map(a=>[a.interface.toUpperCase(),a.l3_device||a.device||a.proto,true]));
 });
 every(1000,async()=>{
  const generation=trafficGeneration,visible=!activeLayout.off.includes('traffic'),wanted=new Set();
  const showTransfer=!activeLayout.off.includes('transfer'),wanDev=showTransfer?dev:null;
  if(wanDev)wanted.add(wanDev);
  const all=visible&&mode==='All WAN'?uplinks(ifs):[];
  if(visible)for(const v of trafficViews){
   if(mode==='All WAN'){
    const signature=all.map(deviceOf).sort().join(',');
    if(signature!==aggregate){chartData.delete('@all');aggregate=signature}
    v.device='@all';v.label.textContent=all.map(l=>l.interface.toUpperCase()).join(' + ')||t('Unavailable');
    all.forEach(l=>wanted.add(deviceOf(l)));continue
   }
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
   if(old&&rx>=old.rx&&tx>=old.tx&&now>old.now&&now-old.now<4000){
    const rate=.008/(now-old.now);a=(rx-old.rx)*rate;b=(tx-old.tx)*rate;
    record(d,now,a,b)
   }else chartData.delete(d);
   nets.set(d,{rx,tx,now});measured.set(d,{rx,tx,a,b});
  }
  if(all.length){
   const samples=all.map(l=>measured.get(deviceOf(l)));
   if(samples.every(m=>Number.isFinite(m?.a)&&Number.isFinite(m?.b)))
    record('@all',now,...['a','b'].map(k=>samples.reduce((s,m)=>s+m[k],0)));
   else chartData.delete('@all')
  }
  if(showTransfer)updateSummary(wan(ifs),wanDev===dev?measured.get(wanDev):null,now);
  if(visible)trafficViews.forEach(drawChart)
 });
 const link=el('small','hn-ping');
 top.append(link);
 // Use current serving cells, never the configured band list.
 const bars=el('span','hn-bars'),tech=el('b','','—'),latency=el('span','hn-latency');
 const pulse=el('span','hn-pulse'),reading=el('span','','Ping —');
 latency.append(pulse,reading);
 for(let i=0;i<5;i++)bars.append(el('i'));
 bars.setAttribute('role','img');
 function showLink(raw){
  let mode='',power=null;
  const db=v=>v!=null&&v!==''&&+v>=-156&&+v<=-20?+v:null;
  try{
   const s=JSON.parse(raw.slice(raw.indexOf('{')));
   const kind=String(s.type||'').toLowerCase().replace(/[ _-]/g,'');
   const lte=db(s.lte?.rsrp??s.lte_rsrp),nr=db(s.nr?.rsrp??s.nr5g?.rsrp??s.nr5g_rsrp);
   if(/^(sa|nr5gsa|5gsa|nrsa)$/.test(kind))mode='5G SA';
   else if(/^(nsa|nr5gnsa|5gnsa|nrnsa|4g\+5g)$/.test(kind)||lte!=null&&nr!=null)mode='4G+5G';
   else if(/^(ltea|lte\+|4g\+)$/.test(kind))mode='4G+';
   else if(/^(3g|wcdma|umts|hspa\+?|hsdpa|hsupa)$/.test(kind))mode='3G';
   else if(/^(lte|4g)$/.test(kind)||lte!=null)mode='4G';
   else if(/^(nr5g|5g|nr)$/.test(kind)||nr!=null)mode='5G';
   power=mode==='3G'?db(s.rscp)??db(s.rssi):(mode.startsWith('5G')?nr:lte??nr)??db(s.rsrp);
  }catch{}
  const thresholds=mode==='3G'?[-105,-95,-85,-75]:[-115,-105,-95,-85];
  const count=!mode||power==null?0:1+thresholds.filter(v=>power>=v).length;
  Array.from(bars.children).forEach((bar,i)=>bar.classList.toggle('lit',i<count));
  bars.dataset.level=count;
  bars.title=count?power+' dBm · '+count+'/5':t('Unavailable');
  bars.setAttribute('aria-label',bars.title);
  tech.textContent=mode||'—';
  tech.dataset.network=mode;
 }
 function showPing(raw){
  const match=/^ping=(\d+(?:\.\d+)?)/.exec(raw||'');
  const ms=match?Math.round(+match[1]):null;
  latency.dataset.level=ms===null?0:ms<=30?5:ms<=60?4:ms<=100?3:ms<=150?2:1;
  reading.textContent=match?'Ping '+ms+' ms':/^ping=\s*$/.test(raw||'')?'Timeout':'Ping —';
 }
 function syncProbe(){
  if(!preferences.probe){link.replaceChildren();return}
  if(!link.firstChild){
   showLink(null);showPing(null);link.append(bars,tech,latency)
  }
 }
 syncProbe();
 document.addEventListener('hornet-probe',syncProbe);
 // Each timer has its own in-flight guard. Skip missed ticks instead of queuing requests.
 function monitor(ms,read,show){
  every(ms,async()=>{
   if(!read||!preferences.probe||!link.isConnected)return;
   const sample=await safe(read);
   if(preferences.probe&&!document.hidden)show(sample)
  })
 }
 monitor(1000,p.ping,showPing);
 monitor(3000,p.link,showLink);
 for(const [name,url] of [['Backup',urls.backup],['Reboot',urls.reboot]]){
  if(!url)continue;
  const a=el('a','hbtn',t(name));a.href=url;body.quick.append(a)
 }
 body.quick.append(button(t('Theme Settings'),themeSettings));
 every(30000,async()=>{
  if(activeLayout.off.includes('storage'))return;
  const list=await safe(p.mounts);
  const find=path=>Array.isArray(list)&&list.find(m=>m.mount===path&&m.size>0);
  body.storage.replaceChildren();
  for(const [title,m] of [['System',find('/overlay')||find('/')],['Temporary files',find('/tmp')]]){
   const row=el('div','hrow'),free=m?.avail??m?.free;
   const ok=m&&Number.isFinite(free)&&free>=0&&free<=m.size;
   const mb=n=>num(Math.round(n/1048576))+' MiB';
   row.append(el('span','',t(title)),el('small','',ok?mb(free)+' '+t('free of')+' '+mb(m.size):t('Unavailable')));
   body.storage.append(row);
   if(ok){const bar=el('progress','hn-space');bar.max=m.size;bar.value=m.size-free;bar.setAttribute('aria-label',title);body.storage.append(bar)}
  }
 });
 function dial(label,v,heat=false){
  const known=Number.isFinite(v),cell=el('div','hn-meter'),arc=el('div','hn-ring');
  const state=!known?'':v>=(heat?85:95)?'critical':v>=(heat?75:80)?'warning':'normal';
  const color=state==='critical'?'#ff6464':state==='warning'?'#ff9239':heat?'#46c998':label==='Memory'?'#23bfb4':'var(--accent)';
  arc.style.background='conic-gradient('+color+' '+(known?Math.min(100,Math.max(0,v)):0)+'%,var(--he) 0)';
  cell.append(arc,el('b','',known?Math.round(v)+(heat?'°C':'%'):'—'),el('small','',t(label)+(heat&&state?' · '+t(state):'')));
  return cell
 }
 every(3000,async()=>{
  const [info,cpu,conn,temp]=await Promise.all([safe(p.info),safe(p.cpuStat),activeLayout.off.includes('connections')?null:safe(p.connections),activeLayout.off.includes('health')?null:safe(p.temperature)]);
  metric('connections',conn==null?NaN:conn,'',0);
  if(Number.isFinite(info?.uptime)){stats.uptime.textContent=C.fmt.duration(info.uptime);stats.uptime.nextSibling.textContent=t('Live')}else{stats.uptime.textContent='—';stats.uptime.nextSibling.textContent='—'}
  let load,mem;
  if(cpu){let a=cpu.trim().split('\n')[0].trim().split(/\s+/).slice(1,9).map(Number),total=a.reduce((x,y)=>x+y,0),idle=a[3]+(a[4]||0);
   if(lastCPU&&Number.isFinite(total)&&Number.isFinite(idle)&&total>lastCPU.total)load=Math.max(0,Math.min(100,(1-(idle-lastCPU.idle)/(total-lastCPU.total))*100));
   lastCPU={total,idle}}
  let r=board.release||{},lan=ifs.find(x=>x.interface==='lan'),m=info?.memory;
  rows('system',[[t('Hostname'),board.hostname],...(board.compiler||r.compiler?[[t('Compiler'),board.compiler||r.compiler]]:[]),[t('Model'),board.model||board.board_name],[t('Target Platform'),r.target],[t('Firmware'),r.description||[r.distribution,r.version,r.revision].filter(Boolean).join(' ')],[t('Kernel'),board.kernel],[t('WAN IPv4/IPv6'),['ipv4-address','ipv6-address'].flatMap(k=>(wan(ifs)?.[k]||[]).map(v=>v.address)).join(' · ')],[t('LAN IP'),lan?.['ipv4-address']?.[0]?.address],[t('PHONE NO'),phone||t('Unavailable')]]);
  if(Number.isFinite(m?.total)&&m.total>0){
   let free=Math.min(m.total,Math.max(0,m.available??(+m.free+(m.cached||0)+(m.buffered||0)))),used=m.total-free,pct=used*100/m.total;
   mem=pct;
  }
  if(!activeLayout.off.includes('health'))body.health.replaceChildren(dial('CPU',load),dial('Memory',mem),dial('Temp',temp,true))
 })
}
// Preferences are scoped to this browser and router origin.
const prefKey='hornet.theme.1',hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
function defaults(){
 return {water:22,mesh:16,motion:true,performance:false,probe:true,accent:'#ffb020',background:'',glass:true,transparency:35,lights:{on:true,color:'#ffbf50',speed:1,count:1},cards:{}}
}
function loadPrefs(){
 const p=defaults();
 try{
  const x=JSON.parse(localStorage.getItem(prefKey));
  if(!x)return p;
  for(const k of ['motion','performance','probe'])if(typeof x[k]==='boolean')p[k]=x[k];
  for(const k of ['mesh','water'])if(Number.isFinite(x[k]))p[k]=Math.min(100,Math.max(0,x[k]));
  if(hex(x.accent))p.accent=x.accent;
  if(typeof x.background==='string'&&/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(x.background))p.background=x.background;
  p.glass=x.glass!==false;
  if(Number.isInteger(x.transparency))p.transparency=Math.max(0,Math.min(100,x.transparency));
  function readLight(v){
   return {on:v.on!==false,color:hex(v.color)?v.color:'#ffbf50',speed:Math.max(.25,Math.min(5,+v.speed||1)),count:Math.max(1,Math.min(10,Math.round(+v.count)||1))}
  }
  if(x.lights)p.lights=readLight(x.lights);
  for(const k of keys)if(x.cards?.[k])p.cards[k]=readLight(x.cards[k])
 }catch{}
 return p
}
let preferences=loadPrefs();
function illuminate(x,v,i){
 const signature=[v.on,v.count,v.speed,v.color].join('/');
 if(signature===x.dataset.lightState)return;
 x.dataset.lightState=signature;
 x.querySelectorAll(':scope > .spark').forEach(n=>n.remove());
 if(!v.on)return;
 const duration=13/v.speed;
 for(let j=0;j<v.count;j++){
  const light=el('i','spark');
  light.style.setProperty('--beam',v.color);
  light.style.animationDelay=-duration*((i*.287+j/v.count)%1)+'s';
  light.style.animationDuration=duration+'s';
  light.setAttribute('aria-hidden','true');x.append(light)
 }
}
function spark(){
 const p=preferences;
 document.querySelectorAll('.hitem,.hpanel,.hclock,.hb,.cb-sidebar-foot,.hcustom,.hmodal,.cb-toolbar,.cb-sidebar,.hsub,.hlabels>div').forEach((x,i)=>{
  const k=x.dataset.lightKey;
  illuminate(x,k?p.cards[k]||p.lights:{...p.lights,count:1},i)
 })
}
function paint(p){
 preferences=p;
 document.dispatchEvent(new Event("hornet-probe"));
 const s=document.documentElement.style;
 const rgb=p.accent.slice(1).match(/../g).map(v=>parseInt(v,16));
 document.documentElement.dataset.performance=String(p.performance);
 document.documentElement.dataset.still=String(!p.motion||p.performance);
 s.setProperty('--hn-water',String(p.water/100));
 s.setProperty('--hn-mesh',String(p.background?0:p.mesh/100));
 s.setProperty('--accent',p.accent);
 s.setProperty('--ink',rgb[0]*.299+rgb[1]*.587+rgb[2]*.114>142?'#111':'#fff');
 s.setProperty('--panel-alpha',String(p.glass?1-p.transparency/100:1));
 s.setProperty('--wall',p.background?'url("'+p.background+'")':'url(/luci-static/hornet/hornet.png?v=1.0.5)');
 s.setProperty('--sweep',p.lights.on?'repeating-conic-gradient(from var(--hn-angle),transparent 0deg,'+p.lights.color+' 8deg,transparent 16deg '+360/p.lights.count+'deg)':'none');
 s.setProperty('--period',13/p.lights.speed+'s');
 spark()
}
function addSettingsButton(){
 const target=$('cb-appearance');
 if(!target||$('hn-settings'))return;
 const b=button('',themeSettings,'hbtn hn-palette');b.id='hn-settings';
 b.title=t('Theme Settings');b.setAttribute('aria-label',b.title);
 b.innerHTML='<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2a10 10 0 1 0 0 20c4 0-2-6 4-6 9 0 7-14-4-14Z"/><circle cx="7" cy="11" r="1"/><circle cx="11" cy="7" r="1"/><circle cx="16" cy="9" r="1"/></svg>';
 target.before(b)
}
document.addEventListener('DOMContentLoaded',()=>{addSettingsButton();paint(preferences)});
function themeSettings(){
 if(document.querySelector('.hn-settings'))return;
 const initialMode=C.appearance?.get()||'dark';
 let p=loadPrefs(),key='',mode=initialMode;
 const d=el('dialog','hmodal hn-settings'),error=el('small','hcustom-status');
 d.setAttribute('aria-label',t('Theme Settings'));error.setAttribute('role','alert');
 document.body.append(d);
 d.onclose=()=>{d.remove();paint(loadPrefs());C.appearance?.apply()};
 function draw(){
  const pos=d.scrollTop;
  d.replaceChildren();
  const close=button('×',()=>d.close());close.setAttribute('aria-label',t('Close'));
  const head=el('div','hn-line');head.append(el('strong','','Theme Settings'),close);d.append(head);
  const row=(name,...controls)=>{
   const line=el('div','hn-line');line.append(el('span','',t(name)),...controls);d.append(line);return line
  };
  const sample=el('div','hn-sample',t('Live preview'));
  const current=()=>p.cards[key]||p.lights;
  function preview(){paint(p);document.documentElement.dataset.darkmode=String(mode==='dark');illuminate(sample,current(),1)}
  function updateLight(field,value){
   if(key)p.cards[key]={...current(),[field]:value};
   else p.lights[field]=value;
   preview()
  }
  function input(name,type,value,fn){
   const a=el('input');a.type=type;a.value=value;a.setAttribute('aria-label',t(name));a.oninput=()=>fn(a.value);return a
  }
  function toggle(name,value,fn){
   const a=button('',()=>{value=!value;a.setAttribute('aria-checked',String(value));fn(value)},'hswitch');
   a.setAttribute('role','switch');a.setAttribute('aria-label',t(name));a.setAttribute('aria-checked',String(value));row(name,a)
  }
  function slider(name,value,min,max,step,unit,fn){
   const out=el('b','',value+unit),a=input(name,'range',value,x=>{out.textContent=x+unit;fn(+x)});
   Object.assign(a,{min,max,step,value});row(name,out);d.append(a);return a
  }
  function color(name,value,fn){
   const picker=input(name,'color',value,x=>{code.value=x;fn(x)});
   const code=input(name+' HEX','text',value,x=>{if(hex(x)){picker.value=x;fn(x)}});
   code.maxLength=7;code.pattern='#[0-9a-fA-F]{6}';code.required=true;
   row(name,code,picker);
   const swatches=el('div','hn-colors');
   for(const c of ['#ffb020','#ff6961','#ac7aff','#458cff','#00d9ff','#25cc91']){
    const b=button('',()=>{code.value=picker.value=c;fn(c)},'hn-dot');b.style.background=c;b.setAttribute('aria-label',name+' '+c);swatches.append(b)
   }
   d.append(swatches)
  }
  color('Accent color',p.accent,x=>{p.accent=x;preview()});
  slider('Watermark opacity',p.water,0,100,1,'%',x=>{p.water=x;preview()});
  slider('Honeycomb brightness',p.mesh,0,100,1,'%',x=>{p.mesh=x;preview()});
  toggle('Animations',p.motion,on=>{p.motion=on;preview()});
  toggle('Performance mode',p.performance,on=>{p.performance=on;preview()});
  const guide=el('section','hn-guide'), table=el('table','hn-compare');
  const ms=lang==='ms';
  table.setAttribute('aria-label','Performance Mode');
  function compare(label,on,off,heading=false){
   const tr=el('tr');
   for(const [i,value] of [label,on,off].entries()){
    const cell=el(heading||!i?'th':'td','',value);
    if(heading||!i)cell.scope=heading?'col':'row';
    tr.append(cell)
   }
   table.append(tr)
  }
  compare(ms?'Kesan visual':'Visual effect','ON','OFF',true);
  for(const label of (ms?['Animasi sarang lebah','Cahaya sempadan','Animasi logo','Kesan kabur']:['Honeycomb animation','Border lights','Logo animation','Background blur']))
   compare(label,ms?'Mati':'Off',ms?'Aktif':'On');
  guide.append(table,el('p','',ms?'OFF memulihkan pilihan visual asal. Live Ping dan bar isyarat kekal mengikut suis di bawah.':'OFF restores your visual preferences. Live Ping and signal bars follow the separate switch below.'));
  d.append(guide);
  toggle('Ping 1.1.1.1 / QMI',p.probe,on=>{p.probe=on;preview()});
  toggle('Dark mode',mode==='dark',on=>{mode=on?'dark':'light';preview()});
  const image=el('div','hn-image'),file=el('input');file.type='file';file.accept='image/jpeg,image/png,image/webp';file.hidden=true;
  const choose=button(t('Choose image'),()=>file.click());
  row('Background',choose);d.append(image,file);
  image.append(button('Hornet (default)',()=>{p.background='';preview()}));
  file.onchange=async()=>{
   const f=file.files[0];if(!f)return;
   choose.disabled=save.disabled=true;error.textContent='';
   const url=URL.createObjectURL(f);
   try{
    if(f.size>10485760||!['image/jpeg','image/png','image/webp'].includes(f.type))throw Error();
    const img=new Image();img.src=url;await img.decode();
    const scale=Math.min(1,1440/Math.max(img.width,img.height)),canvas=el('canvas');
    canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
    if(d.open&&file.isConnected){p.background=canvas.toDataURL('image/jpeg',.8);preview()}
   }catch{error.textContent='Choose JPEG, PNG or WebP up to 10 MB.'}
   finally{URL.revokeObjectURL(url);choose.disabled=save.disabled=false;file.value=''}
  };
  toggle('Transparent panels',p.glass,on=>{p.glass=on;opacity.disabled=!on;preview()});
  const opacity=slider('Transparency',p.transparency,0,100,1,'%',x=>{p.transparency=x;preview()});opacity.disabled=!p.glass;
  d.append(el('strong','hn-heading','Border Lights'));
  const sel=el('select');sel.setAttribute('aria-label','Apply to');
  for(const k of ['',...keys]){const opt=el('option','',k?t(titles[k]):t('All cards'));opt.value=k;sel.append(opt)}
  sel.value=key;sel.onchange=()=>{key=sel.value;draw()};row('Apply to',sel);
  d.append(sample);
  const v=current();
  toggle('Animated border',v.on,x=>updateLight('on',x));
  color('Light color',v.color,x=>updateLight('color',x));
  slider('Speed',v.speed,.25,5,.25,'×',x=>updateLight('speed',x));
  const count=el('b','',v.count);
  const change=n=>{const next=Math.max(1,Math.min(10,current().count+n));count.textContent=next;updateLight('count',next)};
  row('Lights per card',button('−',()=>change(-1)),count,button('+',()=>change(1)));
  if(key)d.append(button('Use global settings',()=>{delete p.cards[key];draw()}));
  else if(Object.keys(p.cards).length)d.append(button('Clear card overrides',()=>{p.cards={};draw()}));
  const save=button(t('Save'),()=>{
   for(const field of d.querySelectorAll('input[type=text]'))if(!field.reportValidity())return;
   try{localStorage.setItem(prefKey,JSON.stringify(p));C.appearance?.set(mode);d.close()}
   catch{error.textContent='Unable to save. Check browser storage or choose a smaller image.'}
  },'hbtn hgold');
  const actions=el('div','hn-actions');actions.append(button(t('Reset'),()=>{p=defaults();key='';mode='dark';draw()},'hbtn'),save);
  d.append(error,actions);preview();d.scrollTop=pos
 }
 draw();d.showModal()
}

window.Hornet={nav,mount}
})();
