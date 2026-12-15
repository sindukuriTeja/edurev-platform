const fs=require('fs'),path=require('path'),assert=require('assert/strict'),vm=require('vm');
const root=process.env.EDULEARN_ROOT||path.resolve(__dirname,'..'),base=process.env.EDULEARN_URL||'http://127.0.0.1:8091/';
const {chromium}=require(process.env.PLAYWRIGHT_RUNTIME||'playwright');
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{})});try{
 const page=await browser.newPage({viewport:{width:1500,height:1050}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const context={window:{}};vm.createContext(context);for(const f of ['cisce-publisher-pdfs.js','cisce-textbook-manifest.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),context);
 const candidates=[context.window.CISCE_PUBLISHER_PDFS.books.find(b=>b.id.startsWith('inspired-science-6-99')),context.window.CISCE_PUBLISHER_PDFS.books.find(b=>b.id.startsWith('kopy-a5')),context.window.CISCE_TEXTBOOK_MANIFEST.books.find(b=>b.grade===11)];
 for(const [i,book]of candidates.entries()){
  const m=book.mappings[0],key=m.key||m.subjectKey,ti=Number(Object.keys(m.topicPages)[0]),expectedPage=m.topicPages[ti];
  await page.goto(base+`#learn/icse/${book.grade}/${key}`,{waitUntil:'domcontentloaded'});
  await page.locator(`.chapter-header[data-ch="${m.chapterNo}"]`).click();await page.locator(`.topic-item[data-ch="${m.chapterNo}"][data-ti="${ti}"]`).click();
  const expectedUrl=new URL(book.url||book.file,base).href;
  const response=page.waitForResponse(r=>r.url().split('#')[0]===expectedUrl,{timeout:45000});
  await page.locator('.textbook-reader-open').click();await page.locator('#textbookOriginal').waitFor({state:'visible'});const r=await response;await r.finished();await page.waitForTimeout(3500);assert.ok(r.ok(),`PDF ${r.status()} ${expectedUrl}`);
  const src=await page.locator('#textbookOriginalFrame').getAttribute('src');assert.equal(src.split('#')[0],expectedUrl);assert.match(src,new RegExp('#page='+expectedPage+'(?:&|$)'));
  assert.equal((await page.context().pages()).length,1);assert.ok(page.url().startsWith(base));assert.match(await page.locator('#textbookReaderMessage').innerText(),book.kind==='sample'?/sample PDF/:/Historical reading edition/);
  await page.screenshot({path:path.join(root,`curriculum-audit/cisce/sources/online-pdf-search/browser-real-pdf-${i}.png`)});
  await page.locator('#textbookNotesTab').click();assert.equal(await page.locator('#textbookOriginalFrame').getAttribute('src'),'about:blank');await page.locator('#pdfViewerClose').click();
  console.log(JSON.stringify({grade:book.grade,title:book.title,kind:book.kind,status:r.status(),page:expectedPage,openedInsideWebsite:true}));
 }
 assert.deepEqual(errors,[]);console.log('PASS: real publisher PDFs and complete historical books load in the in-site reader at the mapped topic page, with no new tab or page navigation.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
