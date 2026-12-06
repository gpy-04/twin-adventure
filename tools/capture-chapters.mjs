import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:5180/?debug');await page.waitForFunction(()=>window.__adventure);
 for(const [mode,index,name]of [['twins',0,'forest'],['twins',5,'creek'],['twins',10,'workshop'],['twins',15,'cloud'],['twins',20,'crystal'],['twins',25,'sunset'],['rabbit',0,'garden'],['rabbit',5,'hollow'],['rabbit',10,'moon']]){
  await page.evaluate(({mode,index})=>{window.__adventure.start(mode,index);window.__adventure.close();},{mode,index});
  await page.waitForTimeout(250);await page.screenshot({path:`screenshots/chapter-${name}.png`});
 }
 if(errors.length)throw Error(errors.join('\n'));
 console.log('Nine illustrated chapters captured without runtime errors.');
}finally{await browser.close();}
