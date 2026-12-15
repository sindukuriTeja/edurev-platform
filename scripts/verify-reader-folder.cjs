const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const root=process.env.EDULEARN_ROOT||require('path').resolve(__dirname,'..');
const nodes={},listeners={};let network=0;
function node(id){if(!nodes[id]){const classes=new Set();nodes[id]={innerHTML:'',textContent:'',src:'about:blank',hidden:false,style:{},events:{},isConnected:true,focus(){},setAttribute(){},addEventListener(k,f){this.events[k]=f},classList:{contains(x){return classes.has(x)},add(...xs){xs.forEach(x=>classes.add(x))},remove(...xs){xs.forEach(x=>classes.delete(x))}}};}return nodes[id];}
const c={console,URL,Blob,TextDecoder,AbortController,location:{protocol:'https:',hostname:'sindukuriteja.github.io',href:'https://sindukuriteja.github.io/edurev-platform-site/'},fetch(){network++;throw Error('Folder books must not request a server')},document:{baseURI:'https://sindukuriteja.github.io/edurev-platform-site/',readyState:'loading',body:{style:{}},activeElement:node('origin'),getElementById:node,querySelector(){return null},addEventListener(k,f){(listeners[k]||=[]).push(f)}}};c.window=c;vm.createContext(c);
for(const f of ['syllabus.js','syllabus-full.js','cbse-curriculum-2026.js','inline-solutions.js','cbse-resources.js','resources.js','activity-visuals.js','subject-activities.js','textbook-library.js','textbook-reader.js'])vm.runInContext(fs.readFileSync(root+'/'+f,'utf8'),c,{filename:f});
listeners.DOMContentLoaded.forEach(f=>f());
function file(name,body='%PDF-1.7\nSynthetic reader test\n%%EOF'){const f=new Blob([body],{type:'application/pdf'});Object.defineProperty(f,'name',{value:name});return f;}
const event=files=>({target:{files,value:'folder'}});
(async()=>{
    const courses=c.CBSE_CURRICULUM.courses;
    const files=courses.flatMap(course=>course.chapters.map(ch=>file(ch.bookCode+String(ch.pdfIndex).padStart(2,'0')+'.pdf')));
    const unique=[...new Map(files.map(f=>[f.name,f])).values()];
    await c.TextbookReader.importFolder(event(unique));assert.match(node('textbookFolderStatus').textContent,/843 chapter entries/);
    let chapters=0;
    for(const course of courses)for(const ch of course.chapters){
        c.TextbookReader.open(course.key,ch.no);assert.equal(node('textbookOriginal').hidden,false,course.key+':'+ch.no);assert.match(node('textbookOriginalFrame').src,/^blob:/);assert.equal(node('textbookPdfTab').hidden,false);chapters++;
    }
    const library=c.TEXTBOOK_LIBRARY;library.cbse_math_1={chapters:{1:{title:courses[0].chapters[0].title,file:'textbooks/attached-fixture.pdf'}}};c.location.hostname='localhost';assert.equal(c.TextbookReader.bookFile('cbse_math_1',courses[0].chapters[0]).file,'textbooks/attached-fixture.pdf');delete library.cbse_math_1;c.location.hostname='sindukuriteja.github.io';
    await c.TextbookReader.importFolder(event([file('aemr1.pdf')]));c.TextbookReader.open('cbse_english_1',1);const shared=node('textbookOriginalFrame').src.split('#')[0];
    await node('textbookPdfInput').events.change(event([file('my-chapter.pdf')]));c.TextbookReader.open('cbse_english_1',2);assert.equal(node('textbookOriginalFrame').src.split('#')[0],shared);assert.equal((await fetch(shared)).status,200,'Replacing one chapter must not revoke a whole-book URL used by other chapters');
    await c.TextbookReader.importFolder(event([file('aejm101.pdf','<html>invalid</html>')]));assert.match(node('textbookFolderStatus').textContent,/No matching/);
    c.TextbookReader.close();c.TextbookReader.open('cbse_math_9',9);assert.equal(node('textbookOriginal').hidden,false,'Folder library survives closing the reader within the browser session');
    assert.equal(network,0);
    console.log(`PASS: ${chapters} chapter PDFs match and open inside the static live-site reader; multipart numbering; local attachments before backend; whole-book sharing; invalid-file rejection; no network redirects or uploads.`);
})().catch(e=>{console.error(e);process.exitCode=1});
