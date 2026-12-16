const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=process.env.EDULEARN_ROOT||path.resolve(__dirname,'..');
const prefix=fs.readFileSync(path.join(root,'scripts/verify-cisce.cjs'),'utf8').split('assert.equal(vm.runInContext')[0].replace("const root=process.env.EDULEARN_ROOT||path.resolve(__dirname,'..');",`const root=${JSON.stringify(root)};`);
const ctx={require,console,URL,__dirname:path.join(root,'scripts'),process};vm.createContext(ctx);vm.runInContext(prefix+'\nthis.c=c;',ctx);const c=ctx.c;
const classes=vm.runInContext('classData',c),syllabus=vm.runInContext('fullSyllabus',c),seen=new Set(),counts={};
for(const [board,grades]of Object.entries(classes)){
 counts[board]={courses:0,topics:0,matchedConcepts:0,detailedWalkthroughs:0,foundationGuides:0};
 for(const g of grades)for(const s of g.subjects){const course=syllabus[s.key];if(!course||seen.has(board+':'+s.key))continue;seen.add(board+':'+s.key);counts[board].courses++;
  for(const ch of course.chapters)for(const [i,t]of ch.topics.entries()){
   const topic=typeof t==='string'?t:t.topic||t.title;const base=c.generateBaseTopicResources(topic,ch,s.key,i),r=c.generateTopicResources(topic,ch,s.key,i),n=r.lessonNotes;
   assert.ok(n,s.key);assert.ok(n.text.length>1400,s.key+': substantial notes');assert.equal(n.recap.length,2);assert.ok(n.examples.length>=2);assert.ok(n.walkthrough.length>=3);assert.match(n.diagramHTML,/<svg[^>]*role="img"/);assert.match(n.diagramHTML,/<figcaption>/);assert.match(n.diagramHTML,/How to read this model/);assert.doesNotMatch(n.diagramHTML,/<script|onload=|<image|<foreignObject|<iframe/);if(n.matched)counts[board].matchedConcepts++;else counts[board].foundationGuides++;if(n.detailed)counts[board].detailedWalkthroughs++;assert.ok(n.vocabulary.length>=2);assert.ok(n.objectives.length===3);
   assert.doesNotMatch(n.text,/undefined|\[object Object\]|we get the required answer|detailed explanation with definitions/);
   for(const heading of ['Learning goals','Key vocabulary','Worked examples and reasoning','Common mistake and how to avoid it','Quick recap','Check your understanding','Answers and explanations'])assert.ok(n.text.includes('**'+heading+'**'),heading);
   assert.ok(r.textbook.content.startsWith(base.textbook.content));assert.equal(r.textbook.pdfUrl,base.textbook.pdfUrl);assert.equal(JSON.stringify(r.practiceSolutions),JSON.stringify(base.practiceSolutions));
   assert.equal(c.LessonNotes.enhance(r,topic,ch,s.key,i),r,'Idempotent enrichment');counts[board].topics++;
  }
 }
}
function fixture(domain,grade,topic){const key='notes_test';syllabus[key]={domain,grade,slug:domain};const n=c.LessonNotes.build(topic,{title:topic,topics:[topic],no:1},key);delete syllabus[key];return n;}
assert.match(fixture('math',6,'Fractions').text,/3\/4/);assert.match(fixture('math',11,'Differentiation').text,/f′\(3\) = 6/);assert.equal(fixture('math',2,'Differentiation').matched,false);assert.match(fixture('chemistry',9,'Atomic structure').text,/proton/);assert.equal(fixture('english',7,'A literary story').matched,false);assert.match(fixture('english',7,'A literary story').text,/do not turn a title or an invented event into evidence/);
assert.equal(c.LessonDetails.resolve('Molecular structure',{}, {},'chemistry',11).title,'Electron domains help predict simple molecular shapes');
assert.equal(c.LessonDetails.resolve('The Past',{}, {},'english',8),null);
assert.equal(c.LessonDetails.resolve('Speed of light',{}, {},'physics',10),null);
assert.equal(c.LessonDetails.resolve('Time and work',{}, {},'math',8),null);
assert.equal(c.LessonDetails.resolve('Right-angled triangles',{}, {},'math',2),null);
const detailedFixtures=[['math',8,'Angles','angles'],['math',9,'Pythagoras','triangle'],['computer',9,'Loops','loop'],['physics',9,'Reflection','reflection'],['chemistry',9,'Chemical reactions','particles'],['biology',10,'Genetics','inheritance']];
for(const [d,g,t,k]of detailedFixtures){const n=fixture(d,g,t);assert.ok(n.detailed);assert.ok(n.diagramHTML.includes('data-diagram-kind="'+k+'"'));}
console.log(JSON.stringify({result:'PASS',boards:counts,subjectFoundations:Object.keys(c.LessonNotes.foundations).length,topicExplanations:c.LessonNotes.concepts.length+c.LessonDetails.entries.length,checks:'Every catalogue topic has expanded notes, examples, vocabulary, recap answers; age gates, no invented literary events, idempotence and unchanged PDFs/exercises'}));

const bio=syllabus.cisce_biology_6;
assert.equal(bio.chapters.reduce((n,ch)=>n+ch.topics.length,0),46);
for(const ch of bio.chapters)for(const [i,t]of ch.topics.entries())assert.ok(c.LessonNotes.build(t,ch,bio.key,i).matched,t);
assert.ok(bio.chapters[2].topics.includes('Respiratory organs and their functions'));
assert.ok(!bio.chapters.some(ch=>ch.topics.includes('system')));
assert.ok(bio.chapters[0].topics.some(t=>t.includes('external structure and functions')));

const ellipse=fixture('math',11,'Ellipse');assert.ok(ellipse.matched);assert.match(ellipse.text,/c=4/);assert.ok(ellipse.diagramHTML.includes('data-diagram-kind="ellipse"'));
assert.equal(fixture('math',4,'Ellipse').matched,false);
assert.match(fixture('physics',10,'Specific heat capacity').text,/21,000 J/);
assert.match(fixture('math',10,'Nature of roots').text,/D=0/);

assert.match(fixture('chemistry',11,'Rate laws').text,/nine times/);assert.match(fixture('chemistry',10,'Ionic bonding').text,/CaCl₂/);assert.equal(fixture('chemistry',3,'Buffer solutions').matched,false);