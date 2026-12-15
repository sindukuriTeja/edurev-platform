const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const root=process.env.EDULEARN_ROOT||require('path').resolve(__dirname,'..');
const nodes={},listeners={},pending=[];
function node(id){if(!nodes[id]){const classes=new Set();nodes[id]={innerHTML:'',textContent:'',src:'about:blank',hidden:false,style:{},events:{},isConnected:true,focus(){},setAttribute(){},addEventListener(k,f){this.events[k]=f},classList:{contains(x){return classes.has(x)},add(...xs){xs.forEach(x=>classes.add(x))},remove(...xs){xs.forEach(x=>classes.delete(x))}}};}return nodes[id];}
const c={console,URL,Blob,AbortController,TextDecoder,location:{protocol:'http:',href:'http://127.0.0.1:8091/'},fetch(url,options){return new Promise(resolve=>pending.push({url,options,resolve}))},document:{baseURI:'http://127.0.0.1:8091/',readyState:'loading',body:{style:{}},activeElement:node('origin'),getElementById:node,querySelector(){return null},addEventListener(k,f){(listeners[k]||=[]).push(f)}}};c.window=c;vm.createContext(c);
for(const f of ['syllabus.js','syllabus-full.js','cbse-curriculum-2026.js','inline-solutions.js','cbse-resources.js','resources.js','activity-visuals.js','subject-activities.js','textbook-library.js','textbook-reader.js'])vm.runInContext(fs.readFileSync(root+'/'+f,'utf8'),c,{filename:f});
listeners.DOMContentLoaded.forEach(f=>f());
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const pdf=()=>({ok:true,blob:async()=>new Blob(['%PDF-1.7\nreader test stub\n%%EOF'])});
(async()=>{
    c.TextbookReader.open('cbse_math_1',1);assert.match(pending[0].url,/api\/ncert-pdf\?file=aejm101.pdf$/);assert.match(node('textbookReaderMessage').textContent,/Loading/);
    pending.shift().resolve(pdf());await tick();assert.match(node('textbookOriginalFrame').src,/^blob:/);assert.equal(node('textbookOriginal').hidden,false);
    c.TextbookReader.move(1);assert.match(pending[0].url,/aejm102.pdf$/);pending.shift().resolve({ok:false,status:502});await tick();assert.match(node('textbookReaderMessage').textContent,/temporarily unavailable/);assert.equal(node('textbookOriginalFrame').src,'about:blank');assert.equal(node('textbookLesson').hidden,false);
    node('textbookPdfTab').events.click();pending.shift().resolve({ok:true,blob:async()=>new Blob(['<html>not a PDF</html>'])});await tick();assert.match(node('textbookReaderMessage').textContent,/did not return a PDF/);assert.equal(node('textbookOriginalFrame').src,'about:blank');
    node('textbookPdfTab').events.click();const request=pending.shift();c.TextbookReader.close();assert.equal(request.options.signal.aborted,true);request.resolve(pdf());await tick();assert.equal(node('textbookOriginalFrame').src,'about:blank');assert.equal(node('pdfViewerModal').classList.contains('reader-mode'),false);
    c.location.hostname='sindukuriteja.github.io';
    assert.equal(c.TextbookReader.bookFile('cbse_math_1',vm.runInContext('fullSyllabus.cbse_math_1.chapters[0]',c)),null);
    assert.ok(!c.TextbookReader.resourceButton({source:{subjectKey:'cbse_math_1',chNo:1,ti:0}}).includes('target="_blank"'));
    c.TextbookReader.open('cbse_math_1',1);assert.equal(pending.length,0);assert.equal(node('textbookPdfTab').hidden,true);assert.match(node('textbookReaderMessage').textContent,/original textbook PDF is not available/);c.TextbookReader.close();
    console.log('PASS: static GitHub Pages fallback does not request a nonexistent backend; reader remains inside the website and clearly identifies missing PDF attachments.');
    console.log('PASS: original-PDF loading, successful display, server failure, rejection of HTML masquerading as PDF, retry, cancellation, and stale response cleanup.');
})().catch(error=>{console.error(error);process.exitCode=1});
