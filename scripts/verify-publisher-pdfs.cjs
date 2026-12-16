const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),c={window:{},URL};vm.createContext(c);
for(const file of ['syllabus.js','syllabus-full.js','cisce-curriculum.js','textbook-library.js','cisce-textbook-manifest.js','cisce-textbook-loader.js','cisce-publisher-pdfs.js','cisce-publisher-pdf-runtime.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),c,{filename:file});
assert.equal(c.window.PublisherPdfs.books.length,63);assert.equal(c.window.PublisherPdfs.topicLinks,255);
const sy=vm.runInContext('fullSyllabus',c),p=c.window.PublisherPdfs,hash=s=>crypto.createHash('sha256').update(s).digest('hex');let sourceChecks=0;
for(const book of p.books){
 assert.equal(book.kind,'sample');assert.ok(book.coverageNote.includes('not a complete textbook'));assert.ok(book.mappings.length);assert.match(book.sourcePage,/^https:\/\/(?:orientblackswan|www.kopykitab)\.com\//);
 const source=path.join(root,'curriculum-audit/cisce/sources/online-pdf-search',book.evidence.file);
 if(fs.existsSync(source)){const b=fs.readFileSync(source);assert.equal(hash(b),book.sha256);assert.equal(b.subarray(0,5).toString(),'%PDF-');sourceChecks++;}
 for(const m of book.mappings){const ch=sy[m.key].chapters.find(ch=>ch.no===m.chapterNo);assert.equal(ch.title,m.chapterTitle);for(const [ti,page]of Object.entries(m.topicPages)){const file=p.resolve(m.key,ch,+ti);assert.equal(file.file,book.url);assert.equal(file.startPage,page);assert.equal(file.scope,'sample');assert.equal(file.publisherHosted,true);}}
}
assert.equal(p.resolve('cisce_chemistry_9',sy.cisce_chemistry_9.chapters[0],1),null,'A sample lacking relative atomic mass must not be linked to that topic');
assert.equal(p.resolve('cisce_biology_8',sy.cisce_biology_8.chapters.find(ch=>/Human Body/.test(ch.title)),0),null,'Ecosystem PDF must not be linked to endocrine systems');
let fullTopics=0;for(const book of c.window.CISCE_TEXTBOOK_MANIFEST.books){assert.equal(book.kind,'full-text');const bytes=fs.readFileSync(path.join(root,book.file));assert.equal(hash(bytes),book.sha256);fullTopics+=Object.keys(book.mappings[0].topicPages).length;assert.match(book.source,/^https:\/\/archive.org\/details\//);}
assert.equal(fullTopics,10);assert.equal(c.window.TEXTBOOK_LIBRARY.cisce_englishliterature_9.chapters[1].topicPages[1],72);
assert.equal(c.window.TEXTBOOK_LIBRARY.cisce_englishliterature_10.chapters[1].topicPages[0],96);
const courses=c.window.CISCE_CURRICULUM.courses,rows=['class,course,linked_pdf_topics,total_topics,status'];let linkedCourses=0;
for(const course of courses){let linked=0,total=0;for(const ch of course.chapters)for(const [ti]of ch.topics.entries()){total++;if(c.window.TEXTBOOK_LIBRARY[course.key]?.chapters[ch.no]||p.resolve(course.key,ch,ti))linked++;}if(linked)linkedCourses++;rows.push([course.grade,'"'+course.name.replace(/"/g,'""')+'"',linked,total,linked?'Verified PDF links available':'No verified public textbook PDF linked'].join(','));}
fs.writeFileSync(path.join(root,'curriculum-audit/cisce/pdf-availability.csv'),rows.join('\n')+'\n');
assert.equal(linkedCourses,67);console.log(JSON.stringify({result:'PASS',publisherSamples:63,completeHistoricalWorks:2,linkedCourses,topicLinks:p.topicLinks+fullTopics,originalSourceHashChecks:sourceChecks,checks:'Exact class/chapter/topic/page mapping, no unrelated topic fallbacks, publisher attribution, sample/full-text labels, real PDF bytes and unchanged source scans'}));

const biology=sy.cisce_biology_6.chapters.find(ch=>ch.title==='Human Body');assert.equal(p.resolve('cisce_biology_6',biology,2).startPage,10);assert.equal(p.resolve('cisce_biology_6',biology,12),null,'Digestion preview must not be assigned to heart-health habits');
