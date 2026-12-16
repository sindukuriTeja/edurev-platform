const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=process.env.EDULEARN_ROOT||path.resolve(__dirname,'..'),base=process.env.EDULEARN_URL||'http://127.0.0.1:8091/';
const {chromium}=require(process.env.PLAYWRIGHT_RUNTIME||'C:/Users/HP/aivorah/wt-e2e-run/node_modules/playwright-core');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||'C:/Users/HP/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe'});try{
 const page=await browser.newPage({viewport:{width:1500,height:1050}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'#learn/igcse/9/igcse_0610_9');await page.locator('.chapter-header').first().waitFor();
 let targets=await page.evaluate(()=>['74e2913fc49b7571','ceff054b17e9a5da','842e52f77198b328','igcse-tempest-full','igcse-pride-full'].map(id=>{
  const b=IGCSE_TEXTBOOK_PDFS.books.find(b=>b.id===id),m=b.mappings[0],key=`igcse_${m.subjectCode}_9`,ch=fullSyllabus[key].chapters.find(ch=>ch.title===m.chapterTitle);
  return {book:b.title,kind:b.kind,key,ch:ch.no,ti:ch.topics.indexOf(m.topicTitle),page:m.page,url:b.url||b.file};
 }));
 if(process.env.PDF_CASES)targets=targets.filter(t=>new RegExp(process.env.PDF_CASES,'i').test(t.book));
 const out=path.join(root,'curriculum-audit/igcse/sources/textbook-search');fs.mkdirSync(out,{recursive:true});
 for(const [i,t]of targets.entries()){
  await page.goto(base);await page.goto(base+`#learn/igcse/9/${t.key}`);await page.locator(`.chapter-header[data-ch="${t.ch}"]`).click();await page.locator(`.topic-item[data-ch="${t.ch}"][data-ti="${t.ti}"]`).click();
  const expected=new URL(t.url,base).href;const response=page.waitForResponse(r=>r.url().split('#')[0]===expected,{timeout:60000}).catch(error=>({error}));
  await page.locator('.textbook-reader-open').click();await page.locator('#textbookOriginal').waitFor({state:'visible'});const r=await response;if(r.error)throw r.error;await r.finished();assert.ok(r.ok(),`PDF response ${r.status()}: ${expected}`);
  await page.waitForTimeout(t.kind==='full-text'?4500:3000);
  assert.match(r.headers()['content-type'],/application\/pdf/);assert.ok(!/deny|sameorigin/i.test(r.headers()['x-frame-options']||''));
  assert.equal(await page.locator('#textbookOriginalFrame').getAttribute('src'),expected+`#page=${t.page}&view=FitH`);
  assert.equal(await page.locator('#textbookPdfTab').innerText(),t.kind==='sample'?'Publisher sample PDF':'Full-text PDF');
  assert.match(await page.locator('#textbookReaderMessage').innerText(),t.kind==='sample'?/not a complete textbook/:/Historical|historical/);
  assert.equal(page.context().pages().length,1);assert.ok(page.url().startsWith(base));
  await page.screenshot({path:path.join(out,`reader-${i}.png`)});
  if(t.key==='igcse_0610_9'){
   // Within one chapter, an unmapped topic must clear the original PDF.
   const missing=await page.evaluate(()=>{const s=fullSyllabus['igcse_0610_9'];for(let ci=0;ci<s.chapters.length;ci++)for(let ti=0;ti<s.chapters[ci].topics.length;ti++)if(!TextbookReader.bookFile(s.key,s.chapters[ci],ti))return {ci,ti};});
   await page.locator(`[data-reader-chapter="${missing.ci}"][data-reader-topic="${missing.ti}"]`).evaluate(el=>el.click());
   assert.equal(await page.locator('#textbookOriginalFrame').getAttribute('src'),'about:blank');assert.match(await page.locator('#textbookReaderMessage').innerText(),/original textbook PDF is not available/);
  }
  await page.locator('#pdfViewerClose').click();console.log(JSON.stringify({...t,status:r.status(),openedInsideWebsite:true}));
 }
 await page.setViewportSize({width:390,height:844});await page.goto(base);await page.goto(base+'#learn/igcse/9/igcse_0610_9');await page.locator('.chapter-header').first().click();await page.locator('.topic-item:visible').first().click();await page.locator('.textbook-reader-open').click();await page.locator('#textbookOriginal').waitFor({state:'visible'});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Mobile reader fits');
 assert.ok((await page.locator('#textbookOriginalFrame').boundingBox()).height>=250,'Mobile PDF has useful reading space');assert.ok(!(await page.locator('#textbookContents').isVisible()));
 await page.locator('#textbookContentsToggle').click();assert.ok(await page.locator('#textbookContents').isVisible());assert.equal(await page.locator('#textbookContentsToggle').getAttribute('aria-expanded'),'true');
 await page.locator('#textbookContents button').first().click();assert.equal(await page.locator('#textbookContentsToggle').getAttribute('aria-expanded'),'false');assert.ok(!(await page.locator('#textbookContents').isVisible()));
 await page.waitForTimeout(3500);assert.ok(await page.locator('#textbookOriginal').isVisible());assert.ok((await page.locator('#textbookOriginalFrame').boundingBox()).height>=250);assert.match(await page.locator('#textbookOriginalFrame').getAttribute('src'),/9781108936767_excerpt\.pdf#page=3/);await page.screenshot({path:path.join(out,'reader-mobile.png')});
 assert.deepEqual(errors,[]);console.log('PASS: actual publisher PDFs and full historical scans open inside the website at the mapped page; labels, missing-topic isolation and mobile reader verified.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
