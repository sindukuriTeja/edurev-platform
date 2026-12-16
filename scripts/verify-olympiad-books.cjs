const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=process.env.EDULEARN_ROOT||path.resolve(__dirname,'..');
const harness=fs.readFileSync(path.join(root,'scripts/verify-cisce.cjs'),'utf8').split('assert.equal(vm.runInContext')[0];
const setup=harness.replace("const root=process.env.EDULEARN_ROOT||path.resolve(__dirname,'..');",`const root=${JSON.stringify(root)};`);
const context={require,console,URL,__dirname:path.join(root,'scripts'),process};vm.createContext(context);vm.runInContext(setup+'\nthis.c=c;',context);const c=context.c;
const data=c.OLYMPIAD_READING_BOOKS,courses=c.OLYMPIAD_CURRICULUM.courses;
assert.equal(data.books.length,6);assert.equal(data.books.filter(b=>b.embedded).length,4);assert.equal(Object.keys(data.sources).length,74);assert.equal(c.OlympiadTextbookPdfs.topicLinks,199);
assert.equal(data.books.find(b=>b.id==='cphb').pages,296);assert.equal(data.books.find(b=>b.id==='ioaa').pages,982);
assert.equal(data.books.find(b=>b.id==='number-theory').pages,129);assert.match(data.books.find(b=>b.id==='number-theory').edition,/Third edition/);
let linked=0,missing=0;
for(const course of courses)for(const ch of course.chapters)for(const [ti,topic] of ch.topics.entries()){
 const file=c.TextbookReader.bookFile(course.key,ch,ti),expected=course.slug==='ziozco'||course.slug==='nsea'&&ch.title==='Elementary Astronomy'||course.slug==='ioqm'&&ch.title==='Number Theory'||course.slug==='nsec'&&ch.title==='Chemical Kinetics'&&ti===0;
 assert.equal(!!file,expected,course.key+':'+ch.title+':'+ti);
 if(file){linked++;assert.equal(file.scope,'full-text');assert.equal(file.sourceHosted,true);assert.equal(file.remote,undefined);assert.equal(file.publisherHosted,undefined);assert.match(file.file,/^https:\/\/(?:cses\.fi|cdn\.ioaastrophysics\.org|s3\.amazonaws\.com|chem\.hbcse\.tifr\.res\.in)\//);assert.ok(file.startPage>=1&&file.startPage<=file.pages);}
 else missing++;
 const panel=c.OlympiadTextbookPdfs.panel(course,ch,ti);assert.doesNotMatch(panel,/undefined|NCERT|Publisher sample PDF/);
 if(!expected)assert.match(panel,/No verified embeddable full book/);
 if(course.groups[0]==='sof'){assert.match(panel,/Official book recommendations/);assert.doesNotMatch(panel,/Read complete book in website/);}
 if(['nsep','nseb'].includes(course.slug)){assert.match(panel,/blocks embedded viewing/);assert.doesNotMatch(panel,/Read complete book in website/);}
}
assert.equal(linked,199);
const sources=JSON.parse(fs.readFileSync(path.join(root,'curriculum-audit/olympiad/book-source-links.json'),'utf8'));assert.ok(sources.every(s=>s.status===200&&!s.error));
for(const b of data.books){const p=path.join(root,'curriculum-audit/olympiad/sources',({cphb:'cphb',ioaa:'ioaa',inpho:'inpho',inbo:'biology','number-theory':'olympiad-number-theory','chem-experimental':'chemistry-full-experimental'})[b.id]+'.pdf');const file=fs.readFileSync(p);assert.equal(require('crypto').createHash('sha256').update(file).digest('hex'),b.sha256);}
const first=data.books[0].mappings[0],old=first.page;first.page=100000;assert.throws(()=>vm.runInContext(fs.readFileSync(path.join(root,'olympiad-textbook-runtime.js'),'utf8'),c),/topic\/page mismatch/);first.page=old;
const nt=data.books.find(b=>b.id==='number-theory'),original=nt.url;nt.url='https://s3.amazonaws.com/unrelated.pdf';assert.throws(()=>vm.runInContext(fs.readFileSync(path.join(root,'olympiad-textbook-runtime.js'),'utf8'),c),/Untrusted Olympiad author PDF path/);nt.url=original;
console.log(JSON.stringify({result:'PASS',books:6,inSiteBooks:4,linkedTopics:linked,unmatchedTopics:missing,verifiedBookRecommendationPages:sources.length,checks:'All courses and topics, exact page mapping, correct full-book labels, external-only HBCSE restrictions, no unrelated/NCERT substitution, source hashes and invalid metadata rejection'}));
