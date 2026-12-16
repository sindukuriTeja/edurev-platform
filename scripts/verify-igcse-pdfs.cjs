const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),assert=require('assert/strict');
const root=process.env.EDULEARN_ROOT||path.resolve(__dirname,'..');
const harness=fs.readFileSync(path.join(root,'scripts/verify-cisce.cjs'),'utf8').split('assert.equal(vm.runInContext')[0];
const context={require,console,URL,__dirname:path.join(root,'scripts'),process};vm.createContext(context);
vm.runInContext(harness+`\nthis.c=c;`,context);
const c=context.c,syllabus=vm.runInContext('fullSyllabus',c),books=c.IGCSE_TEXTBOOK_PDFS.books;
assert.equal(books.length,42);assert.equal(books.filter(b=>b.kind==='sample').length,40);assert.equal(books.filter(b=>b.kind==='full-text').length,2);
let links=0,unmapped=0;const subjects=new Set(),ids=new Set();
for(const b of books){
 assert.ok(b.title.length>5);assert.doesNotMatch(b.title,/^\d|Approaches to Learning|privacy|answers\.pdf|anti-slavery/i);
 if(b.kind==='full-text'){
  const raw=fs.readFileSync(path.join(root,b.file));assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),b.sha256);assert.equal(raw.subarray(0,5).toString(),'%PDF-');assert.ok(raw.subarray(-2048).includes(Buffer.from('%%EOF')));
 }else{
  assert.match(b.url,/^https:\/\/(?:assets\.cambridge\.org|media\.hachettelearning\.com)\//);
  const f=path.join(root,'curriculum-audit/igcse/sources/textbook-search',b.id+'.pdf');
  if(fs.existsSync(f)){const raw=fs.readFileSync(f);assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),b.sha256);assert.equal(raw.length,b.bytes);}
  assert.match(b.coverageNote,/not a complete textbook/);
 }
 for(const m of b.mappings)for(const grade of [9,10]){
  const key=`igcse_${m.subjectCode}_${grade}`,subject=syllabus[key],ch=subject.chapters.find(ch=>ch.title===m.chapterTitle),ti=ch.topics.indexOf(m.topicTitle);
  const id=`${key}:${ch.no}:${ti}`;assert.ok(!ids.has(id));ids.add(id);subjects.add(m.subjectCode);links++;
  const pdf=c.TextbookReader.bookFile(key,ch,ti);assert.equal(pdf.file,b.file||b.url);assert.equal(pdf.scope,b.kind);assert.equal(pdf.topicPages[ti],m.page);assert.ok(m.page>=1&&m.page<=b.pages);
  const html=c.generateTopicResourceHTML(key,ch,ti,m.topicTitle,ti,'igcse');assert.match(html,b.kind==='sample'?/Read publisher PDF sample/:/Read full-text PDF/);
  assert.equal(c.IgcseTextbookPdfs.resolve('cisce_physics_9',ch,ti),null);
 }
}
for(const s of Object.values(syllabus).filter(s=>s.board==='igcse'))for(const ch of s.chapters)for(const [ti,t]of ch.topics.entries()){
 if(!ids.has(`${s.key}:${ch.no}:${ti}`)){assert.equal(c.TextbookReader.bookFile(s.key,ch,ti),null,'Unmapped topics must not fall back to an unrelated PDF');unmapped++;}
}
assert.equal(links,156);assert.equal(c.IgcseTextbookPdfs.topicLinks,links);assert.equal(subjects.size,33);
const pristine=JSON.parse(JSON.stringify(c.IGCSE_TEXTBOOK_PDFS));
function reject(change,pattern){const payload=JSON.parse(JSON.stringify(pristine));change(payload);const x={URL,window:{IGCSE_TEXTBOOK_PDFS:payload},fullSyllabus:syllabus};vm.createContext(x);assert.throws(()=>vm.runInContext(fs.readFileSync(path.join(root,'igcse-textbook-runtime.js'),'utf8'),x),pattern);}
reject(x=>x.books[0].url='https://evil.example/book.pdf',/Untrusted/);
reject(x=>x.books[0].url=x.books[0].url.replace('https:','http:'),/Untrusted/);
reject(x=>x.books[0].mappings[0].page=100000,/mismatch/);
reject(x=>x.books[0].mappings[0].topicTitle='An unrelated topic',/mismatch/);
reject(x=>x.books.push(x.books[0]),/Duplicate/);
reject(x=>x.books.find(b=>b.kind==='full-text').file='../secret.pdf',/Invalid/);
console.log(JSON.stringify({result:'PASS',books:books.length,samples:40,completeHistoricalTexts:2,subjects:subjects.size,links,unmapped,checks:'Exact topic pages, source hashes, labels, no fallback for missing topics, board isolation and malformed metadata rejection'}));
