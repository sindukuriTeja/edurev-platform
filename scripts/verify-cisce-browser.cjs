const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');fs.mkdirSync(path.join(root,'curriculum-audit/cisce/sources'),{recursive:true});
const {chromium}=require(process.env.PLAYWRIGHT_RUNTIME||'playwright');
const base=process.env.EDULEARN_URL||'http://127.0.0.1:8091/';
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{})});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1050}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'#learn/icse/11/cisce_computer_11');await page.locator('.chapter-header').first().waitFor();
  assert.equal(await page.locator('.subject-chip').count(),31);
  await page.selectOption('#subjectGroup','commerce');assert.ok(await page.locator('[data-subject-key="cisce_business_11"]').isVisible());assert.ok(!(await page.locator('[data-subject-key="cisce_physics_11"]').isVisible()));
  await page.fill('#subjectSearch','COMMERCE');assert.equal(await page.locator('.subject-chip:visible').count(),1);await page.locator('[data-subject-key="cisce_business_11"]').click();await page.waitForURL(/cisce_business_11/);await page.waitForFunction(()=>document.querySelector('.curriculum-note')?.textContent.includes('Business Studies (857)'));assert.match(await page.locator('.curriculum-note').first().innerText(),/Business Studies \(857\)/);
  await page.goto(base+'#learn/icse/9/cisce_physics_9');await page.locator('.chapter-header').first().click();await page.locator('.topic-item:visible').first().click();
  assert.equal(await page.locator('.topic-resource-tab').count(),8);
  await page.locator('.topic-resource-tab').nth(2).click();assert.ok(await page.locator('.res-sol:visible').count());assert.match(await page.locator('.res-sol').innerText(),/20 m/);
  await page.locator('.topic-resource-tab').nth(4).click();assert.ok(await page.locator('.res-wsol:visible').count());
  await page.locator('.topic-resource-tab').nth(5).click();const answer=await page.locator('.quiz-q').first().getAttribute('data-ans');await page.locator('.quiz-q').first().locator(`[data-oi="${answer}"]`).click();assert.ok(await page.locator('.quiz-opt.correct').count());
  await page.locator('.topic-resource-tab').nth(7).click();await page.getByRole('button',{name:'Start activity',exact:true}).click();
  const correct=await page.evaluate(()=>{const key='cisce_physics_9',ch=fullSyllabus[key].chapters[0];return CisceResources.activity({key,chapter:ch,topic:ch.topics[0]}).lesson.p[0].answer});
  await page.selectOption('#practiceAnswer',correct);await page.locator('#practiceForm button[type=submit]').click();assert.equal(await page.locator('#practiceAnswered').innerText(),'1');assert.equal(await page.locator('#practiceScore').innerText(),'100');
  await page.screenshot({path:path.join(root,'curriculum-audit/cisce/sources/browser-activity.png'),fullPage:false});
  await page.locator('.topic-resource-tab').first().click();await page.locator('.textbook-reader-open').click();assert.ok(await page.locator('#textbookReader').isVisible());assert.match(await page.locator('#textbookLesson').innerText(),/supplementary/);assert.ok(await page.locator('#textbookPdfTab').isVisible());assert.equal(await page.locator('#textbookPdfTab').innerText(),'Publisher sample PDF');await page.locator('#textbookNotesTab').click();await page.locator('#pdfViewerClose').click();
  await page.goto(base+'#learn/icse/1/cisce_english_1');await page.locator('.chapter-header').first().waitFor();assert.equal(await page.locator('.subject-chip').count(),7);assert.equal(await page.locator('.chapter-header').count(),3);
  await page.setViewportSize({width:390,height:844});await page.goto(base+'#learn/icse/11/cisce_english_11');await page.locator('.chapter-header').first().waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Mobile page must not overflow horizontally');
  await page.screenshot({path:path.join(root,'curriculum-audit/cisce/sources/browser-mobile.png'),fullPage:false});
  await page.goto(base+'#learn/icse/9/cisce_physics_9');await page.locator('.chapter-header').first().click();await page.locator('.topic-item:visible').first().click();await page.locator('.topic-resource-tab').nth(7).click();await page.getByRole('button',{name:'Start activity',exact:true}).click();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Mobile activity must fit the screen');await page.screenshot({path:path.join(root,'curriculum-audit/cisce/sources/browser-mobile-activity.png'),fullPage:false});
  assert.deepEqual(errors,[]);console.log(JSON.stringify({result:'PASS',base,checks:'Actual Chromium: class and subject navigation, stream/search filters, eight tabs, in-site solutions, quiz feedback, scored activity, reader notes, primary English, mobile layout, no JavaScript errors'}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});






