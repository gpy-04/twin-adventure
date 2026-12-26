import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const root=path.resolve(import.meta.dirname,'..'),out=path.join(root,'screenshots');
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 for(const spec of [{name:'desktop-start',width:1440,height:900},{name:'mobile-portrait',width:390,height:844,mobile:true},{name:'mobile-landscape',width:844,height:390,mobile:true}]){
  const context=await browser.newContext({viewport:{width:spec.width,height:spec.height},hasTouch:!!spec.mobile,isMobile:!!spec.mobile,deviceScaleFactor:1});
  const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://localhost:5180/?debug');await page.waitForFunction(()=>!!window.__adventure);
  await page.evaluate(()=>{window.__adventure.start('twins',0);window.__adventure.close();});
  await page.waitForTimeout(500);await page.screenshot({path:path.join(out,`${spec.name}.png`),fullPage:false});
  await page.evaluate(()=>{const g=window.__adventure.world;g.players[0].x=3350;g.players[0].y=650;g.players[0].vx=0;g.players[0].ground=true;});
  await page.waitForTimeout(650);await page.screenshot({path:path.join(out,`${spec.name}-mid.png`),fullPage:false});
  if(errors.length)throw new Error(`${spec.name}: ${errors.join('; ')}`);
  await context.close();
 }
 console.log('Captured forest start/mid at desktop and both mobile orientations.');
}finally{await browser.close();}
