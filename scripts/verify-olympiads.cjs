const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=process.env.EDULEARN_ROOT||path.resolve(__dirname,'..');
const harness=fs.readFileSync(path.join(root,'scripts/verify-cisce.cjs'),'utf8').split('assert.equal(vm.runInContext')[0];
const setup=harness.replace("const root=process.env.EDULEARN_ROOT||path.resolve(__dirname,'..');",`const root=${JSON.stringify(root)};`);
const context={require,console,URL,__dirname:path.join(root,'scripts'),process};vm.createContext(context);vm.runInContext(setup+'\nthis.c=c;this.node=node;',context);
const c=context.c,courses=c.OLYMPIAD_CURRICULUM.courses,classes=vm.runInContext('classData.olympiad',c);
assert.equal(courses.length,106);assert.equal(classes.length,12);
const codes=['IMO','ISO','IEO','IGKO','ICSO','ISSO','IHO','ICO','IOQM','NSEJS','NSEP','NSEC','NSEB','NSEA','ZIOZCO'];
assert.deepEqual([...new Set(courses.map(s=>s.examCode))].sort(),codes.sort());
for(const [code,min,max] of [['IMO',1,12],['ISO',1,12],['IEO',1,12],['IGKO',1,10],['ICSO',1,10],['ISSO',3,10],['IHO',3,10],['ICO',11,12],['IOQM',8,12],['NSEJS',8,10],['NSEP',10,12],['NSEC',10,12],['NSEB',10,12],['NSEA',10,12],['ZIOZCO',1,12]])assert.deepEqual(Array.from(courses.filter(s=>s.examCode===code),s=>s.grade),Array.from({length:max-min+1},(_,i)=>i+min));
let units=0,topics=0,rendered=0;
for(const course of courses){
 const grade=classes.find(x=>x.class===course.grade);assert.ok(grade.subjects.some(s=>s.key===course.key));
 c.renderClassPage(grade,'olympiad');c.showSubjectSyllabus(course.key);const summary=context.node('subjectSyllabusArea').innerHTML;
 assert.match(summary,/Eligibility:/);assert.doesNotMatch(summary,/CBSE|NCERT|undefined|8 learning resources/);
 assert.equal(c.ClassPage.parse(`#learn/olympiad/${course.grade}/${course.slug}`).subject,course.key);
 assert.ok(course.eligibility);assert.ok(course.chapters.length);
 for(const [ci,ch]of course.chapters.entries()){
  units++;assert.equal(ch.no,ci+1);assert.ok(ch.title.trim());assert.ok(ch.topics.length);
  assert.doesNotMatch(ch.title,/^The$|^-and$|^-Block|^As Per Your|^Syllabus$|^The syllabus/);
  assert.equal(c.TextbookService.resolve(course.key,ch),null);
  for(const [ti,t]of ch.topics.entries()){
   topics++;assert.ok(t.trim());assert.doesNotMatch(t,/undefined|\ufffd/);
   const pack=c.OlympiadResources.choose(course,ch,t);assert.ok(pack&&pack.items.length===6);
   for(const item of pack.items){assert.ok(item.answer&&item.explanation);assert.ok(!item.wrong.includes(item.answer));assert.equal(new Set([item.answer,...item.wrong]).size,4);}
   const r=c.generateTopicResources(t,ch,course.key,ti);assert.equal(r.practiceQuestions.questions.length,3);assert.equal(r.worksheet.questions.length,3);
   for(const sol of [...r.practiceSolutions.solutions,...r.worksheetSolutions.solutions])assert.doesNotMatch(sol,/refer (?:to )?(?:the )?textbook|undefined/i);
   if(ti===0){const html=c.generateTopicResourceHTML(course.key,ch,ti,t,ti,'olympiad');rendered++;assert.equal((html.match(/class="topic-resource-tab"/g)||[]).length,12);assert.doesNotMatch(html,/undefined|CBSE|NCERT/);assert.match(html,/Submit and see score/);}
  }
 }
 for(const p of course.papers){assert.ok(['past','sample','answer-key','worked-solutions'].includes(p.kind));assert.match(p.url,/^https:\/\/(?:sofworld\.org|iapt\.org\.in|www\.iarcs\.org\.in|olympiads\.hbcse\.tifr\.res\.in)\//);}
 if(course.groups[0]==='sof')assert.ok(course.papers.some(p=>p.kind==='sample'));
}
for(const grade of classes)for(const old of ['imo','iso','ieo',...(grade.class<=10?['igko','ico']:[])]){
 const expected=`olympiad_${old==='ico'?'icso':old}_${grade.class}`;
 assert.equal(c.ClassPage.parse(`#learn/olympiad/${grade.class}/${old}Class${grade.class}`).subject,expected);
}
const get=(code,g)=>courses.find(s=>s.slug===code&&s.grade===g);
assert.match(get('iso',1).coverageNote,/renamed NSO/);assert.match(get('nsejs',8).eligibility,/2012.*2013/);assert.match(get('nsep',10).eligibility,/2007.*2012/);assert.match(get('ioqm',8).eligibility,/2007.*2014/);
assert.ok(get('iso',12).chapters.some(ch=>/d.*f.*Block Elements/.test(ch.title)));
assert.ok(get('imo',11).chapters.some(ch=>ch.section==='Applied Mathematics option'));
assert.ok(get('iso',11).chapters.some(ch=>ch.section==='Biology option'));
assert.equal(get('ziozco',1).chapters.length,13);assert.match(get('ziozco',12).eligibility,/C\+\+, Java and Python/);
const f=c.OlympiadResources.lessons.find(p=>p.id==='algo-dp');assert.equal(f.items[5].answer,'21');
assert.ok(c.OlympiadResources.lessons.find(p=>p.id==='geometry').items.every(p=>p.explanation.includes('180')));
console.log(JSON.stringify({result:'PASS',courses:courses.length,examGroups:15,units,topics,renderedUnits:rendered,lessonPacks:c.OlympiadResources.lessons.length,checks:'Official class coverage, eligibility fixtures, source-paper types, all 12 tabs, all topic resources, worked answers, unique quiz options, course routes, old ICO migration and textbook isolation'}));
