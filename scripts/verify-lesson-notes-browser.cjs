const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=process.env.EDULEARN_ROOT||path.resolve(__dirname,'..');
const {chromium}=require(process.env.PLAYWRIGHT_RUNTIME||'C:/Users/HP/aivorah/wt-e2e-run/node_modules/playwright-core');
const base=process.env.EDULEARN_URL||'http://127.0.0.1:8091/';
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||'C:/Users/HP/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe'});try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const [board,grade]of [['cbse',1],['icse',6],['state',3],['igcse',9],['ib',11],['olympiad',8]]){
  await page.goto(base+`#learn/${board}/${grade}`);await page.locator('.chapter-header').first().waitFor();await page.locator('.chapter-header').first().click();const topic=page.locator('.topic-item:visible').first();await topic.click();
  if(board==='olympiad')await page.locator('.topic-resource-tab').nth(1).click();
  const panel=page.locator('.topic-resource-panel:visible'),text=await panel.innerText();
  for(const heading of ['Extended lesson notes','Learning goals','Key vocabulary','Worked examples and reasoning','Common mistake and how to avoid it','Quick recap','Check your understanding','Answers and explanations'])assert.ok(text.includes(heading),board+': '+heading);
  const key=await topic.getAttribute('data-key'),ch=await topic.getAttribute('data-ch'),ti=await topic.getAttribute('data-ti');
  await page.evaluate(({key,ch,ti})=>TextbookReader.open(key,ch,Number(ti)),{key,ch,ti});await page.locator('#textbookReader').waitFor();await page.locator('#textbookNotesTab').click();assert.ok(await page.locator('#textbookLesson').isVisible());assert.match(await page.locator('#textbookLesson').innerText(),/Extended lesson notes/);assert.ok(await page.locator('#textbookLesson ul').count());
  if(board==='ib'){await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Mobile reader fits');const dir=path.join(root,'curriculum-audit/ib/sources');fs.mkdirSync(dir,{recursive:true});await page.screenshot({path:path.join(dir,'expanded-notes-mobile.png')});await page.setViewportSize({width:1440,height:1000});}
  await page.locator('#pdfViewerClose').click();
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify({result:'PASS',base,checks:'All six curricula: expanded Textbook/concept lesson, reader parity, semantic lists, mobile reader width, no page errors'}));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
