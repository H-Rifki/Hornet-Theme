'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const root=path.resolve(process.argv[2]||'candidate/root');
const assets=path.join(root,'www/luci-static/hornet');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(6000);page.on("pageerror",e=>console.error(e.message));
  // Origin is local, all data supplied by read-only LuCI doubles.
  await page.route('http://hornet.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="en" data-darkmode="true"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><header><div id="cb-appearance"></div><span id="hname"></span> <span id="hmodel"></span></header><main id="host"></main></body></html>'}));
  await page.goto('http://hornet.test/');
  await page.addStyleTag({path:path.join(assets,'luci.css')});
  await page.addStyleTag({path:path.join(assets,'hornet.css')});
  await page.addStyleTag({content:'body{font:14px system-ui;margin:0;padding:14px;color:var(--ht)}*{box-sizing:border-box}button,select{font:inherit}#host{max-width:1180px;margin:auto}'});
  await page.evaluate(()=>{window.Carbon={I18N:{ms:{}},t:x=>x,icon:()=>'',fmt:{duration:n=>n+' s'}}});
  await page.addScriptTag({path:path.join(assets,'hornet.js')});
  await page.evaluate(()=>document.dispatchEvent(new Event("DOMContentLoaded")));
  await page.evaluate(()=>{
   let bytes=1000000;window.ms=17.9;window.pings=window.samples=0;
   const ifs=[{interface:'wwan',up:true,l3_device:'wwan0_1',route:[{target:'0.0.0.0',mask:0}]},{interface:'wan',up:true,device:'eth0'},{interface:'lan',up:true,device:'br-lan','ipv4-address':[{address:'192.168.1.1'}]}];
   ifs.push({interface:'wan6',up:true,l3_device:'eth0'}, {interface:'vpn',up:true,l3_device:'wg0',route:[{target:'0.0.0.0',mask:0}]});
   window.usageData={jsonversion:'2',interfaces:[
    {name:'br-lan',traffic:{total:{rx:999,tx:999}}},
    {name:'wwan0_1',updated:{timestamp:Math.floor(Date.now()/1000)-7200},traffic:{total:{rx:Math.round(123.75*2**30),tx:Math.round(45.5*2**30)}}}
   ]};
   const p={usage:async()=>JSON.stringify(window.usageData),mounts:async()=>[{mount:'/overlay',size:186*1048576,avail:177*1048576},{mount:'/tmp',size:800*1048576,avail:743*1048576}],ping:async()=>{window.pings++;return 'ping='+window.ms},link:async()=>{window.samples++;if(window.delay)await new Promise(r=>window.resume=r);return JSON.stringify(window.radio||{type:'NSA',lte_rsrp:-91,nr5g_rsrp:-100})},board:async()=>({hostname:'HornetWRT',model:'Arcadyan AW1000 Gen1',kernel:'6.12.112',release:{description:'HornetWRT Gen1',target:'qualcommax/ipq807x'}}),phoneNumber:async()=>null,interfaces:async()=>ifs,wireless:async()=>({radio0:{up:true,interfaces:[{ifname:'wlan0',config:{ssid:'HornetWRT'}}]}}),neighbors:async()=>'',stations:async()=>[{mac:'aa:bb:cc:dd:ee:ff'}],devStats:async()=>window.resetCounters?{rx_bytes:0,tx_bytes:0}:({rx_bytes:bytes+=200000,tx_bytes:bytes+=10000}),info:async()=>({uptime:321,memory:{total:1000,free:350}}),cpuStat:async()=> 'cpu  10 0 10 80 0 0 0 0\n',connections:async()=>42,temperature:async()=>40};
   window.Hornet.mount(document.getElementById('host'),p,{urls:{wireless:'#wireless',network:'#network'}});
  });
  await page.locator('.hgrid>.h-system').waitFor();
  const first=await page.locator('.hgrid>.hpanel').evaluateAll(els=>els.slice(0,2).map(x=>x.className));
  assert(first[0].includes('h-transfer'));assert(first[1].includes('h-system'));
  await page.waitForTimeout(1200);
  assert.equal(await page.locator(".hn-meter").count(),3);assert.equal(await page.locator(".hn-space").count(),2);assert.match(await page.locator(".h-storage").innerText(),/177 MiB/);assert.match(await page.locator(".hn-ping").innerText(),/18 ms/);
  fs.mkdirSync('candidate/screenshots',{recursive:true});
  await page.setViewportSize({width:390,height:844});
  const checkRadio=async (radio,label,bars)=>{
   await page.evaluate(x=>{window.radio=x;document.dispatchEvent(new Event('visibilitychange'))},radio);
   await page.waitForFunction(([l,b])=>document.querySelector('.hn-ping b')?.textContent===l && document.querySelectorAll('.hn-bars .lit').length===b,[label,bars]);
  };
  await checkRadio({type:'lte',rsrp:-115},'4G',2);
  await page.locator('.hoverview-head').screenshot({animations:'disabled',path:'candidate/screenshots/lte.png'});
  await checkRadio({type:'SA',nr5g_rsrp:-84},'5G SA',5);
  await page.locator('.hoverview-head').screenshot({animations:'disabled',path:'candidate/screenshots/sa.png'});
  await checkRadio({type:'LTE',lte_rsrp:-103,nr5g_rsrp:-98},'4G+5G',3);
  await checkRadio({type:'LTE',rsrp:-95,mode_text:'4G + 5G'},'4G',4);
  await checkRadio({type:'LTE',rsrp:-32768},'4G',0);
  await checkRadio({type:'LTE-A',rsrp:-82},'4G+',5);
  await checkRadio({type:'WCDMA',rssi:-106},'3G',1);
  await checkRadio({},'—',0);
  for(const [ms,level] of [[30,5],[31,4],[61,3],[101,2],[151,1],['',0],[17.9,5]]){
   await page.evaluate(x=>{window.ms=x;document.dispatchEvent(new Event('visibilitychange'))},ms);
   await page.waitForFunction(v=>+document.querySelector('.hn-latency').dataset.level===v,level);
   if(!level)assert.match(await page.locator('.hn-ping').innerText(),/Timeout/);
  }
  await page.evaluate(()=>{window.delay=true;document.dispatchEvent(new Event('visibilitychange'))});
  await page.waitForFunction(()=>window.resume!=null);
  const before=await page.evaluate(()=>[samples,pings]);
  await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  await page.waitForFunction(n=>pings>n,before[1]);
  assert.equal(await page.evaluate(()=>samples),before[0]);
  await page.evaluate(()=>{window.delay=false;window.resume()});
  const hiddenCounts=await page.evaluate(()=>{
   Object.defineProperty(document,'hidden',{configurable:true,value:true});
   document.dispatchEvent(new Event('visibilitychange'));
   return [samples,pings]
  });
  await page.waitForTimeout(1150);
  assert.deepEqual(await page.evaluate(()=>[samples,pings]),hiddenCounts);
  await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});

  await checkRadio({type:'NSA',lte_rsrp:-91,nr5g_rsrp:-100},'4G+5G',4);
  await page.locator('.hoverview-head').screenshot({animations:'disabled',path:'candidate/screenshots/nsa.png'});
  await page.setViewportSize({width:1280,height:900});
  assert.equal(await page.locator('.h-clients,.h-cpu,.h-ram,.h-temperature').count(),0);
  fs.mkdirSync('candidate/screenshots',{recursive:true});
  await page.screenshot({path:'candidate/screenshots/desktop.png',fullPage:true});
  for(const width of [390,320]){
   await page.setViewportSize({width,height:840});
   await page.locator('.hcustom').click();
   await page.getByRole('button',{name:'Multi-WAN',exact:true}).click();
   assert.equal(await page.locator('dialog select').count(),2);
   await page.getByRole('button',{name:'+ Add live traffic',exact:true}).click();
   await page.getByRole('button',{name:'+ Add live traffic',exact:true}).click();
   assert.equal(await page.locator('dialog select').count(),4);
   assert.equal(await page.getByRole('button',{name:'+ Add live traffic',exact:true}).isDisabled(),true);
   const box=await page.locator('dialog').boundingBox();assert(box&&box.x>=-1&&box.x+box.width<=width+1,'dialog outside viewport');
   assert(await page.locator('dialog .hoptions').evaluate(e=>e.scrollWidth<=e.clientWidth+2),'dialog rows overflow');
   if(width===390)await page.screenshot({path:'candidate/screenshots/mobile-customize.png',fullPage:true});
   await page.getByRole('button',{name:'Save layout',exact:true}).click();
   assert.equal(await page.locator('.htraffic-graph').count(),4);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'dashboard overflow');
   await page.locator('.hcustom').click();
   await page.getByRole('button',{name:'Reset',exact:true}).click();
   await page.getByRole('button',{name:'Save layout',exact:true}).click();
   assert.equal(await page.locator('.htraffic-graph').count(),1);
   if(width===390)await page.screenshot({path:'candidate/screenshots/mobile-overview.png',fullPage:true});
  }
  // Keep device labels, transfer totals and graph preferences independent.
  const usage=page.getByLabel('Usage period'),duration=page.getByLabel('Graph duration');
  assert.equal(await usage.inputValue(),'All Time');
  const sum=page.locator('.hn-sum strong');
  assert.equal(await sum.innerText(),'169.25 GiB');
  assert.match(await page.locator('.hn-note').innerText(),/over 1h old/);
  await page.evaluate(()=>{window.savedUsage=window.usageData;window.usageData={jsonversion:'2',interfaces:[]};document.dispatchEvent(new Event('visibilitychange'))});
  await page.waitForFunction(()=>document.querySelector('.hn-sum strong').textContent==='—');
  await page.evaluate(()=>{window.usageData=window.savedUsage;document.dispatchEvent(new Event('visibilitychange'))});
  await page.waitForFunction(()=>document.querySelector('.hn-sum strong').textContent==='169.25 GiB');
  await usage.selectOption('Current Session');
  assert.notEqual(await sum.innerText(),'169.25 GiB');
  // Simulate interface reset without losing the device database.
  await page.evaluate(()=>{window.resetCounters=true;document.dispatchEvent(new Event('visibilitychange'))});
  await page.waitForFunction(()=>document.querySelector('.hn-sum strong').textContent==='0 B');
  await usage.selectOption('All Time');
  assert.equal(await sum.innerText(),'169.25 GiB');
  await page.evaluate(()=>{window.resetCounters=false;document.dispatchEvent(new Event('visibilitychange'))});
  await usage.selectOption('Current Session');
  assert.equal(await page.locator('.h-transfer svg.hplot,.h-transfer .hplot').count(),0);
  await page.waitForFunction(()=>document.querySelector('.hn-sum strong').textContent!=='—');
  const selectMode=async name=>page.getByRole('button',{name,exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('.hplot path'));
  assert.equal(await duration.inputValue(),'30');
  for(const v of ['10','30','60','300','900'])await duration.selectOption(v);
  assert.equal(await page.evaluate(()=>localStorage.getItem('hornet.seconds')),'900');
  await page.waitForFunction(()=>document.querySelector('.hplot path'));
  await page.locator('.h-traffic').screenshot({path:'candidate/screenshots/traffic.png'});
  await duration.selectOption('10');
  await usage.selectOption('Today');
  assert.match(await page.locator('.hn-note').innerText(),/Partial history/);
  await usage.selectOption('Yesterday');
  assert.equal(await page.locator('.hn-sum strong').innerText(),'—');
  await usage.selectOption('Custom Date');
  assert(await page.getByLabel('Custom Date',{exact:true}).isVisible());
  await usage.selectOption('Current Session');
  await selectMode('Manual');
  await page.getByLabel('Interface',{exact:true}).selectOption('lan');
  await page.waitForFunction(()=>document.querySelector('.hn-link').textContent.includes('br-lan'));
  assert.match(await page.locator('.hn-usage-head strong').innerText(),/wwan0_1/);
  await selectMode('All WAN');
  await page.waitForFunction(()=>document.querySelector('.hn-link').textContent==='WWAN + WAN');
  await page.waitForFunction(()=>document.querySelector('.hplot path'));
  await selectMode('Multi-interface');
  assert(await page.getByText('Edit interfaces').isVisible());
  await selectMode('Auto');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  console.log('PASS V1.0.5: periods, summary, four modes and unique WAN devices');
  const cards=()=>page.locator('.hgrid>.hpanel').evaluateAll(nodes=>nodes.map(n=>n.dataset.lightKey));
  const initial=['transfer','system','health','storage','interfaces','traffic','wifi','quick'];
  assert.deepEqual(await cards(),initial);
  assert(await page.locator('.hgrid + .hcustom').isVisible());
  await page.locator('.hcustom').click();
  const handle=page.locator('[data-name=transfer] .hgrip');
  await handle.dragTo(page.locator('[data-name=system]'),{targetPosition:{x:60,y:39}});
  await page.getByText('Save layout',{exact:true}).click();
  assert.deepEqual((await cards()).slice(0,2),['system','transfer']);
  await page.locator('.hcustom').click();
  await page.getByLabel('Move up Download / Upload').click();
  await page.getByText('Save layout',{exact:true}).click();
  assert.deepEqual(await cards(),initial);
  await page.locator('#hn-settings').click();
  assert(await page.locator('.hn-settings').evaluate(e=>e.scrollWidth<=e.clientWidth+2));
  const perf=page.getByRole('switch',{name:'Performance mode'});
  assert.equal(await page.locator('.hn-compare tr').count(),5);
  await page.setViewportSize({width:320,height:820});
  for(const enabled of [true,false]){
   await perf.click();
   assert.equal(await page.evaluate(()=>document.documentElement.dataset.performance),String(enabled));
   await checkRadio({type:'LTE',rsrp:-98},'4G',3);
   await checkRadio({type:'NSA',lte_rsrp:-91,nr5g_rsrp:-100},'4G+5G',4);
   assert.match(await page.locator('.hn-ping').innerText(),/18 ms/);
   assert.equal(await page.locator('.hn-pulse').evaluate(e=>getComputedStyle(e).animationName==='none'),enabled);
   const counts=await page.evaluate(()=>[pings,samples]);
   await page.waitForFunction(([a,b])=>pings>=a+3&&samples>=b+1,counts,{timeout:5500});
   assert.equal(await page.locator('.hn-latency').evaluate(e=>getComputedStyle(e).color),'rgb(52, 211, 153)');
   assert(await page.locator('.hn-settings').evaluate(e=>e.scrollWidth<=e.clientWidth+2));
   assert.equal(await page.locator('.hn-settings').evaluate(e=>getComputedStyle(e,'::backdrop').backdropFilter==='none'),enabled);
   await page.locator('.hn-guide').screenshot({path:'candidate/screenshots/performance-'+enabled+'.png'});
  }
  await page.setViewportSize({width:1280,height:900});
  await page.getByLabel('Accent color HEX').fill('#00ff44');
  await page.locator('.hn-settings input[type=file]').setInputFiles(path.join(assets,'hornet.png'));
  await page.waitForFunction(()=>document.documentElement.style.getPropertyValue('--wall').includes('data:image'));
  await page.getByRole('switch',{name:'Transparent panels'}).click();
  await page.getByLabel('Apply to').selectOption('system');
  await page.getByLabel('Light color HEX').fill('#00d9ff');
  await page.getByLabel('Speed').press('End');
  await page.getByRole('button',{name:'+',exact:true}).click();
  assert.equal(await page.locator('.h-system>.spark').count(),2);
  assert.equal(await page.locator('.h-transfer>.spark').count(),1);
  await page.screenshot({path:'candidate/screenshots/settings.png'});
  await page.getByRole('button',{name:'Save',exact:true}).click();
  await page.locator('.hn-settings').waitFor({state:'detached'});
  const settings=await page.evaluate(()=>JSON.parse(localStorage.getItem('hornet.theme.1')));
  assert.equal(settings.glass,false);
  assert.equal(settings.accent,'#00ff44');
  assert.deepEqual(settings.cards.system,{on:true,speed:5,count:2,color:'#00d9ff'});
  await page.locator('#hn-settings').click();
  await page.getByText('Reset',{exact:true}).click();
  assert.equal(await page.locator('.h-system>.spark').count(),1);
  await page.keyboard.press('Escape');
  await page.locator('.hn-settings').waitFor({state:'detached'});
  assert.equal(await page.locator('.h-system>.spark').count(),2);
  console.log('PASS: r5 card order, drag, arrows, settings, image, per-card lights, save and cancel');
  // r5 controls
  assert.deepEqual(errors,[]);
  const template=path.join(root,'usr/share/ucode/luci/template/themes/hornet');
  const read=name=>fs.readFileSync(path.join(template,name+'.ut'),'utf8');
  const script=name=>read(name).match(/<script>([\s\S]*?)<\/script>/)[1];
  const inputs=read('sysauth').match(/<input [^>]*name="luci_(?:username|password)"[^>]*>/g);
  const login=await browser.newPage({viewport:{width:390,height:820}});
  const css=['luci','hornet'].map(k=>fs.readFileSync(path.join(assets,k+'.css'),'utf8')).join('\n');
  const html='<html data-darkmode="true"><head><style>'+css+'</style><script>'+script('header')+'</script></head><body class="cb-login"><div class="cb-login-wrap"><div class="cb-login-brand"><div class="hb"><img src="hornet.png">HORNET THEME</div></div><div class="cb-login-card"><form>'+inputs.map((x,i)=>'<div class="cbi-value"><label class="cbi-value-title">'+(i?'Password':'Username')+'</label><div class="cbi-value-field">'+x.replace(/{{.*?}}/g,'root')+'</div></div>').join('')+'</form></div></div><script>'+script('footer')+'</script></body></html>';
  await login.route('**/*',r=>r.request().url().endsWith('hornet.png')?r.fulfill({path:path.join(assets,'hornet.png')}):r.fulfill({contentType:'text/html',body:html}));
  await login.goto('http://login.test/');
  for(const enabled of [true,false]){
   await login.evaluate(performance=>localStorage.setItem('hornet.theme.1',JSON.stringify({performance})),enabled);
   await login.reload();
   assert.equal(await login.locator('.hn-field-icon svg').count(),2);
   assert.equal(await login.locator('.hb img').evaluate(e=>getComputedStyle(e).animationName==='none'),enabled);
   assert.equal(await login.locator('body').evaluate(e=>getComputedStyle(e,'::after').animationName==='none'),enabled);
   assert.equal(await login.locator('.cb-login-card').evaluate(e=>getComputedStyle(e,'::after').content==='none'),enabled);
   await login.locator('.hn-eye').click();
   assert.equal(await login.locator('[name=luci_password]').getAttribute('type'),'text');
   await login.locator('.hn-eye').click();
   assert.equal(await login.locator('[name=luci_password]').getAttribute('type'),'password');
  }
  await login.locator('.cb-login-wrap').screenshot({path:'candidate/screenshots/login-fields.png'});
  console.log('PASS: actual Chromium DOM, mobile 390/320 px, saved layout, max four graphs, no horizontal overflow');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
