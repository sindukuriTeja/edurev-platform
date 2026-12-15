/* Uses an explicitly labelled synthetic PDF; never publishes it as a textbook. */
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),{chromium}=require(process.env.PLAYWRIGHT_RUNTIME||'playwright');
const base=process.env.EDULEARN_URL||'http://127.0.0.1:8091/',fixture=path.join(root,'curriculum-audit/cisce/sources/reader-fixture.pdf');
(async()=>{
 const bytes=fs.readFileSync(fixture),c={window:{}};vm.createContext(c);for(const f of ['syllabus.js','syllabus-full.js','cisce-curriculum.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c);
 const course=c.window.CISCE_CURRICULUM.courses.find(c=>c.key==='cisce_math_9'),chapter=course.chapters[2];
 const manifest={version:1,books:[{title:'READER TEST FIXTURE - NOT A TEXTBOOK',edition:'Integration test only',grade:9,examYear:2028,pages:2,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),file:'textbooks/cisce/reader-test.pdf',mappings:[{subjectKey:course.key,chapterNo:chapter.no,chapterTitle:chapter.title,page:2,topicPages:{0:1,1:2}}]}]};
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{})});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/cisce-textbook-manifest.js*',r=>r.fulfill({contentType:'application/javascript',body:'window.CISCE_TEXTBOOK_MANIFEST='+JSON.stringify(manifest)+';'}));
  await page.route('**/textbooks/cisce/reader-test.pdf',r=>r.fulfill({contentType:'application/pdf',body:bytes,headers:{'Accept-Ranges':'bytes'}}));
  await page.goto(base+'#learn/icse/9/cisce_math_9');await page.locator('.chapter-header').nth(2).click();await page.locator('.topic-item:visible').first().click();await page.locator('.textbook-reader-open').click();
  await page.locator('#textbookOriginal').waitFor({state:'visible'});assert.ok(await page.locator('#textbookPdfTab').isVisible());
  const frame=page.locator('#textbookOriginalFrame'),first=new URL(await frame.getAttribute('src'));
  assert.equal(first.origin,new URL(base).origin);assert.equal(first.pathname,new URL('textbooks/cisce/reader-test.pdf',base).pathname);assert.match(first.hash,/page=1/);
  assert.match(await page.locator('#textbookReaderMessage').innerText(),/READER TEST FIXTURE/);
  await page.locator('#textbookNext').click();assert.match(await frame.getAttribute('src'),/#page=2/);
  const valid=await page.evaluate(async url=>{const r=await fetch(url);const blob=await r.blob();return r.ok&&(await blob.slice(0,5).text())==='%PDF-'&&(await blob.slice(-2048).text()).includes('%%EOF');},first.href.split('#')[0]);assert.ok(valid);
  await page.screenshot({path:path.join(root,'curriculum-audit/cisce/sources/reader-fixture-browser.png')});
  await page.locator('#textbookNotesTab').click();assert.equal(await frame.getAttribute('src'),'about:blank');await page.locator('#textbookPdfTab').click();assert.match(await frame.getAttribute('src'),/#page=2/);
  assert.deepEqual(errors,[]);assert.ok(page.url().startsWith(base));assert.equal((await browser.contexts()[0].pages()).length,1,'No external tab should open');
  console.log(JSON.stringify({result:'PASS',base,checks:'Original PDF opens in the site iframe; project path retained; real PDF bytes verified; chapter/topic pages, note/PDF toggle and no external tabs; synthetic test data stays unpublished'}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
