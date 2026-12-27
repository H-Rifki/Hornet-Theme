'use strict';
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const path=process.argv[2]||'src/www/luci-static/hornet/hornet.js';
const source=fs.readFileSync(path,'utf8');
class Node {
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.parentNode=null;this.dataset={};this.style={};this.attrs={};this._text='';this.className='';this.classList={add:(x)=>{if(!this.className.split(' ').includes(x))this.className+=' '+x},toggle:(x,b)=>{if(b)this.classList.add(x);else this.className=this.className.split(' ').filter(c=>c!==x).join(' ')}}}
 append(...nodes){for(let n of nodes){if(typeof n!=='object'){let e=new Node('#text');e.textContent=n;n=e}if(n.parentNode)n.remove();n.parentNode=this;this.children.push(n)}}
 prepend(n){if(n.parentNode)n.remove();n.parentNode=this;this.children.unshift(n)}
 replaceChildren(...n){for(const child of this.children)child.parentNode=null;this.children=[];this._text='';this.append(...n)}
 remove(){if(this.parentNode){let p=this.parentNode;p.children=p.children.filter(n=>n!==this);this.parentNode=null}}
 set textContent(v){this.replaceChildren();this._text=String(v??'')}
 get textContent(){return this._text+this.children.map(n=>n.textContent).join('')}
 get nextSibling(){return this.parentNode?.children[this.parentNode.children.indexOf(this)+1]||null}
 get firstChild(){return this.children[0]||null}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]}
 showModal(){this.open=true}
 close(){this.open=false;this.onclose?.()}
 get innerHTML(){return this._html||''}
 set innerHTML(x){this._html=x;this.replaceChildren()}
}
const byClass=(n,c)=>n.className.split(' ').includes(c);
const all=(n,f)=>[...(f(n)?[n]:[]),...n.children.flatMap(k=>all(k,f))];
const one=(n,f)=>{let a=all(n,f);assert.ok(a.length,'element not found');return a[0]};
const tick=()=>new Promise(r=>setImmediate(r));
function boot(saved={}){
 let storage=new Map(Object.entries(saved)),timers=[],ids={},body=new Node('body'),host=new Node();
 const mock={now:10000,counter:1000,missing:false,calls:[]};
 const document={body,hidden:false,documentElement:{lang:'en'},createElement:t=>new Node(t),getElementById:k=>ids[k]??=new Node(),querySelectorAll:()=>[],addEventListener:()=>{}};
 const window={Carbon:{I18N:{ms:{}},t:x=>x,icon:()=>'',fmt:{duration:n=>n+'s'}}};
 class Clock extends Date {static now(){return mock.now}}
 const errors=[];
 const context={window,document,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},console:{warn:(...a)=>errors.push(a)},setInterval:(fn,ms)=>{timers.push({fn,ms});return timers.length},Date:Clock,performance:{now:()=>10000}};
 vm.createContext(context);
 vm.runInContext(source,context);
 const ifs=[{interface:'wwan',up:true,l3_device:'wwan0_1',route:[{target:'0.0.0.0',mask:0}]},{interface:'wan',up:true,device:'eth0',route:[]},{interface:'lan',up:true,device:'br-lan','ipv4-address':[{address:'192.168.1.1'}]}];
 const p={board:async()=>({hostname:'HornetWRT',model:'AW1000',kernel:'6.12.112',release:{description:'HornetWRT Gen1'}}),phoneNumber:async()=>null,interfaces:async()=>mock.missing?null:ifs,wireless:async()=>mock.missing?null:{radio0:{up:true,interfaces:[{ifname:'wlan0',config:{ssid:'Hornet'}}]}},neighbors:async()=>mock.missing?null:'IP address HW type Flags HW address Mask Device\n192.168.1.2 0x1 0x2 aa:bb:cc:dd:ee:ff * br-lan',stations:async()=>mock.missing?null:[{mac:'aa:bb:cc:dd:ee:ff'}],devStats:async d=>{mock.calls.push(d);return mock.missing?null:{rx_bytes:mock.counter++,tx_bytes:mock.counter++}},info:async()=>mock.missing?null:{uptime:321,memory:{total:1000,free:300}},cpuStat:async()=>mock.missing?null:'cpu  10 0 10 80 0 0 0 0\n',connections:async()=>mock.missing?null:42,temperature:async()=>mock.missing?null:40};
 window.Hornet.mount(host,p,{urls:{wireless:'/radio',network:'/network'}});
 const grid=one(host,n=>byClass(n,'hgrid'));
 const cardNames=()=>grid.children.map(n=>n.className.match(/\bh-(\w+)/)?.[1]);
 const customize=()=>{one(host,n=>byClass(n,'hcustom')).onclick();return one(body,n=>n.tagName==='DIALOG')};
 const press=(root,text)=>one(root,n=>n.tagName==='BUTTON'&&n.textContent===text).onclick();
 const row=(dialog,k)=>one(dialog,n=>n.dataset.name===k);
 return {storage,body,host,grid,cardNames,customize,press,row,timers,errors,mock};
}
(async()=>{
 let app=boot();await tick();await tick();assert.deepEqual(app.cardNames().slice(0,2),['transfer','system']);
 assert.equal(app.cardNames().includes('temperature'),false);
 let d=app.customize(),row=app.row(d,'health');one(row,n=>n.attrs.role==='switch').onclick();
 app.press(d,'Multi-WAN');assert.equal(all(d,n=>n.tagName==='SELECT').length,2);
 app.press(d,'+ Add live traffic');app.press(d,'+ Add live traffic');assert.equal(all(d,n=>n.tagName==='SELECT').length,4);
 assert.equal(one(d,n=>n.textContent==='+ Add live traffic'&&n.tagName==='BUTTON').disabled,true);
 one(app.row(d,'traffic'),n=>byClass(n,'htraffic-remove')).onclick();assert.equal(all(d,n=>n.tagName==='SELECT').length,3);
 app.press(d,'Save layout');assert.equal(all(app.grid,n=>byClass(n,'htraffic-graph')).length,3);
 let saved=app.storage.get('hornet.layout.2');assert.ok(saved);
 let restored=boot({'hornet.layout.2':saved});await tick();assert.equal(all(restored.grid,n=>byClass(n,'htraffic-graph')).length,3);
 d=restored.customize();restored.press(d,'Reset');one(restored.row(d,'system'),n=>n.attrs['aria-label']==='Move up System information').onclick();restored.press(d,'Save layout');assert.deepEqual(restored.cardNames().slice(0,2),['system','transfer']);
 d=restored.customize();restored.press(d,'Reset');restored.press(d,'Save layout');assert.deepEqual(restored.cardNames().slice(0,2),['transfer','system']);
 d=restored.customize();restored.press(d,'Home Wi-Fi');one(d,n=>n.attrs['aria-label']==='Close').onclick();assert.deepEqual(restored.cardNames().slice(0,2),['transfer','system']);
 const old=['transfer','clients','cpu','traffic','ram','system','interfaces','wifi'];let migrated=boot({'hornet.layout.1':JSON.stringify({order:old,off:[]})});await tick();assert.deepEqual(migrated.cardNames().slice(0,2),['transfer','system']);
 let custom=boot({'hornet.layout.1':JSON.stringify({order:['system',...old.filter(k=>k!=='system')],off:['cpu']})});await tick();assert.equal(custom.cardNames()[0],'system');assert.equal(custom.cardNames().includes('cpu'),false);
 const obsolete=['clients','cpu','temperature','ram'];
 const upgraded=boot({'hornet.layout.2':JSON.stringify({order:['transfer','system',...obsolete,'storage','health','health','storage'],off:[],traffic:['auto']})});
 await tick();
 for(const k of obsolete)assert(!upgraded.cardNames().includes(k));
 for(const k of ['health','storage'])assert.equal(upgraded.cardNames().filter(x=>x===k).length,1);
 assert.deepEqual(upgraded.errors,[]);
 let damaged=boot({'hornet.layout.2':'{"order":["bad","transfer","transfer"],"off":["invalid"],"traffic":["bad html<","auto","wan","lan","auto","other"]}'});await tick();assert.equal(damaged.cardNames().filter(k=>k==='transfer').length,1);assert.equal(all(damaged.grid,n=>byClass(n,'htraffic-graph')).length,4);
 app.mock.now+=1000;app.mock.counter+=1000;await app.timers.find(t=>t.ms===1000).fn();app.mock.calls=[];app.mock.now+=1000;await app.timers.find(t=>t.ms===1000).fn();assert.equal(app.mock.calls.length,new Set(app.mock.calls).size);
 app.mock.missing=true;app.mock.now+=1000;await app.timers.find(t=>t.ms===10000).fn();await app.timers.find(t=>t.ms===1000).fn();await app.timers.find(t=>t.ms===3000).fn();
 assert.ok(all(app.grid,n=>byClass(n,'hvalue')).some(n=>n.textContent==='—'));
 for(const x of [app,restored,migrated,custom,damaged])assert.deepEqual(x.errors,[]);
 console.log('PASS: default ordering, preset, toggles, 4-slot limit, remove, save, reorder, reset, cancel, migration, malformed storage, deduplicated RPC, missing data');
})().catch(e=>{console.error(e);process.exitCode=1});
