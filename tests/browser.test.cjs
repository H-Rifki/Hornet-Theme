'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const root=path.resolve(process.argv[2]||'candidate/root');
const assets=path.join(root,'www/luci-static/hornet');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  // Origin is local, all data supplied by read-only LuCI doubles.
  await page.route('http://hornet.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="en" data-darkmode="true"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><header><span id="hname"></span> <span id="hmodel"></span></header><main id="host"></main></body></html>'}));
  await page.goto('http://hornet.test/');
  await page.addStyleTag({path:path.join(assets,'hornet.css')});
  await page.addStyleTag({content:'body{font:14px system-ui;margin:0;padding:14px;color:var(--ht)}*{box-sizing:border-box}button,select{font:inherit}#host{max-width:1180px;margin:auto}'});
  await page.evaluate(()=>{window.Carbon={I18N:{ms:{}},t:x=>x,icon:()=>'',fmt:{duration:n=>n+' s'}}});
  await page.addScriptTag({path:path.join(assets,'hornet.js')});
  await page.evaluate(()=>{
   let bytes=1000000;
   const ifs=[{interface:'wwan',up:true,l3_device:'wwan0_1',route:[{target:'0.0.0.0',mask:0}]},{interface:'wan',up:true,device:'eth0'},{interface:'lan',up:true,device:'br-lan','ipv4-address':[{address:'192.168.1.1'}]}];
   const p={board:async()=>({hostname:'HornetWRT',model:'Arcadyan AW1000 Gen1',kernel:'6.12.112',release:{description:'HornetWRT Gen1',target:'qualcommax/ipq807x'}}),phoneNumber:async()=>null,interfaces:async()=>ifs,wireless:async()=>({radio0:{up:true,interfaces:[{ifname:'wlan0',config:{ssid:'HornetWRT'}}]}}),neighbors:async()=>'',stations:async()=>[{mac:'aa:bb:cc:dd:ee:ff'}],devStats:async()=>({rx_bytes:bytes+=200000,tx_bytes:bytes+=10000}),info:async()=>({uptime:321,memory:{total:1000,free:350}}),cpuStat:async()=> 'cpu  10 0 10 80 0 0 0 0\n',connections:async()=>42,temperature:async()=>40};
   window.Hornet.mount(document.getElementById('host'),p,{urls:{wireless:'#wireless',network:'#network'}});
  });
  await page.locator('.hgrid>.h-system').waitFor();
  const first=await page.locator('.hgrid>.hpanel').evaluateAll(els=>els.slice(0,2).map(x=>x.className));
  assert(first[0].includes('h-transfer'));assert(first[1].includes('h-system'));
  await page.waitForTimeout(1200);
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
  assert.deepEqual(errors,[]);
  console.log('PASS: actual Chromium DOM, mobile 390/320 px, saved layout, max four graphs, no horizontal overflow');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
