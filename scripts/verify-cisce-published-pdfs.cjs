const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const root=path.resolve(__dirname,'..'),nodes={};
function node(id){return nodes[id]||={style:{},hidden:false,innerHTML:'',textContent:'',src:'about:blank',focus(){},setAttribute(){},addEventListener(){},classList:{contains(){return false},add(){},remove(){}}};}
const c={console,URL,AbortController,location:{protocol:'https:',hostname:'sindukuriteja.github.io',href:'https://sindukuriteja.github.io/edurev-platform-site/'},document:{baseURI:'https://sindukuriteja.github.io/edurev-platform-site/',readyState:'loading',getElementById:node,querySelector(){return null},addEventListener(){},body:{style:{}}}};c.window=c;vm.createContext(c);
const load=name=>vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),c,{filename:name});
for(const f of ['syllabus.js','syllabus-full.js','cisce-curriculum.js','textbook-library.js','cisce-textbook-manifest.js','cisce-textbook-loader.js','textbook-reader.js'])load(f);
assert.equal(c.CISCE_TEXTBOOK_STATUS.books,4,'Two complete historical texts cover the four examination classes.');
const courses=c.CISCE_CURRICULUM.courses,syllabus=vm.runInContext('fullSyllabus',c);
const books=courses.map(course=>({title:'Reader integration fixture only',edition:'Test fixture - not a real textbook',grade:course.grade,examYear:course.examYear||null,pages:2,sha256:'a'.repeat(64),file:'textbooks/cisce/test-fixture.pdf',mappings:course.chapters.map(ch=>({subjectKey:course.key,chapterNo:ch.no,chapterTitle:ch.title,page:2,topicPages:{0:1}}))}));
const data={version:1,books};const entries=c.CisceTextbooks.validate(data);assert.equal(entries.length,1385);c.CisceTextbooks.install(data);
for(const course of courses)for(const ch of course.chapters){const file=c.TextbookReader.bookFile(course.key,ch);assert.equal(file.title,ch.title);assert.equal(file.startPage,2);assert.equal(file.topicPages[0],1);assert.equal(new URL(file.file,c.document.baseURI).origin,new URL(c.document.baseURI).origin);}
const before=JSON.stringify(c.TEXTBOOK_LIBRARY);
for(const mutate of [b=>b.file='https://example.com/other.pdf',b=>b.grade=99,b=>b.examYear=2099,b=>b.mappings[0].chapterTitle='Wrong book',b=>b.mappings[0].page=3,b=>b.mappings[0].topicPages={999:1},b=>b.sha256='missing',b=>b.mappings.push(b.mappings[0])]){
 const bad=structuredClone(data);mutate(bad.books[0]);assert.throws(()=>c.CisceTextbooks.install(bad));assert.equal(JSON.stringify(c.TEXTBOOK_LIBRARY),before,'Invalid manifest must not partially change the library.');
}
assert.equal(c.TEXTBOOK_LIBRARY.math.chapters[1].file,'textbooks/math/shapes-and-space.pdf');
assert.ok(!fs.existsSync(path.join(root,'textbooks/cisce/test-fixture.pdf')),'Synthetic test content must never become a published textbook.');
console.log(JSON.stringify({result:'PASS',courses:books.length,chapterMappings:entries.length,checks:'Same-origin publishing, correct project path, exact class/edition/title checks, whole-book and topic pages, atomic validation, CBSE preservation, no fake production textbooks'}));
