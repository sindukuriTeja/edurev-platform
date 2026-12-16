const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=process.env.EDULEARN_ROOT||path.resolve(__dirname,'..');
const harness=fs.readFileSync(path.join(root,'scripts/verify-cisce.cjs'),'utf8').split('assert.equal(vm.runInContext')[0];
const setup=harness.replace("const root=process.env.EDULEARN_ROOT||path.resolve(__dirname,'..');",`const root=${JSON.stringify(root)};`);
const context={require,console,URL,__dirname:path.join(root,'scripts'),process};vm.createContext(context);vm.runInContext(setup+'\nthis.c=c;this.node=node;',context);const c=context.c;
const courses=c.IB_CURRICULUM.courses,classes=vm.runInContext('classData.ib',c);assert.equal(courses.length,110);assert.equal(classes.length,12);
for(const g of classes){
 const selected=courses.filter(x=>x.grade===g.class);assert.equal(g.subjects.length,g.class<=5?7:g.class<=10?9:15);
 if(g.class<=5)assert.equal(selected.filter(x=>x.kind==='subject').length,6);
 if(g.class>=6&&g.class<=10)assert.equal(selected.filter(x=>x.kind==='subject').length,8);
 if(g.class>=11){assert.equal(selected.filter(x=>x.programme==='dp'&&x.kind==='subject').length,6);assert.equal(selected.filter(x=>x.programme==='dp'&&x.kind==='core').length,3);assert.equal(selected.filter(x=>x.programme==='cp').length,6);}
}
let units=0,topics=0;
for(const course of courses){
 assert.equal(course.board,'ib');assert.ok(course.coverageNote.includes('school')||course.coverageNote.includes('School'));assert.match(course.syllabusUrl,/^https:\/\/(?:www\.)?ibo\.org\//);
 c.renderClassPage(classes[course.grade-1],'ib');c.showSubjectSyllabus(course.key);const summary=context.node('subjectSyllabusArea').innerHTML;assert.match(summary,/Official IB framework/);assert.doesNotMatch(summary,/CBSE|NCERT|undefined/);
 assert.equal(c.ClassPage.parse(`#learn/ib/${course.grade}/${course.slug}`).subject,course.key);
 for(const [i,ch]of course.chapters.entries()){
  units++;assert.equal(ch.no,i+1);assert.ok(ch.topics.length);assert.equal(c.TextbookReader.bookFile(course.key,ch),null);assert.equal(c.TextbookService.resolve(course.key,ch),null);
  for(const [ti,t]of ch.topics.entries()){
   topics++;const r=c.generateTopicResources(t,ch,course.key,ti);assert.match(r.textbook.content,/IB .*Class/);assert.match(r.textbook.content,/not an IB textbook/);assert.doesNotMatch(r.textbook.content,/undefined|CBSE|NCERT/);
   assert.equal(r.practiceQuestions.questions.length,3);assert.equal(r.worksheet.questions.length,3);assert.equal(r.practiceSolutions.solutions.length,3);assert.equal(r.worksheetSolutions.solutions.length,3);
   for(const answer of [...r.practiceSolutions.solutions,...r.worksheetSolutions.solutions])assert.doesNotMatch(answer,/refer (?:to )?(?:the )?textbook|undefined/i);
   for(const q of r.quiz.questions){assert.ok(q.opts[q.ans]);assert.equal(new Set(q.opts).size,4);}
   const html=c.generateTopicResourceHTML(course.key,ch,ti,t,ti,'ib');assert.equal((html.match(/class="topic-resource-tab"/g)||[]).length,8);
   const a=c.SubjectActivities.build({key:course.key,chapter:ch,topic:t,topicIndex:ti});assert.equal(a.lesson.p.length,4);for(const q of a.lesson.p)assert.ok(q.options.includes(q.answer));
  }
 }
}
const by=(p,slug,g)=>courses.find(x=>x.programme===p&&x.slug===p+'_'+slug&&x.grade===g);
assert.equal(by('pyp','inquiry',5).chapters.length,7);assert.equal(by('pyp','inquiry',1).chapters.length,6);assert.equal(by('myp','core',10).chapters.at(-1).title,'Personal Project');assert.match(by('myp','core',8).chapters.at(-1).title,/conditional/);
assert.match(by('cp','pps',11).coverageNote,/100 hours/);assert.match(by('cp','lcs',11).coverageNote,/70 learning hours/);assert.match(by('cp','lcs',11).coverageNote,/30 guided/);assert.match(by('cp','pps',11).coverageNote,/May 2027/);
assert.equal(by('cp','lcs',11).chapters[1].title,'Area of Exploration (choose one)');assert.match(by('cp','dp_subjects',12).coverageNote,/at least two DP courses/);assert.match(by('cp','dp_subjects',12).coverageNote,/not added as compulsory CP/);
assert.match(by('myp','language_acquisition',6).coverageNote,/not class/);assert.ok(by('dp','math',11).chapters.some(x=>x.title.includes('Applications and Interpretation')));
for(const [old,key,g]of [['pyptechnologyClass1','ib_pyp_inquiry_1',1],['myplanguageAcquisitionClass8','ib_myp_language_acquisition_8',8],['dpLangBClass12','ib_dp_language_acquisition_12',12],['dpCoreClass11','ib_dp_tok_11',11]])assert.equal(c.ClassPage.parse(`#learn/ib/${g}/${old}`).subject,key);
assert.equal(c.IbResources.choose(by('myp','design',6),by('myp','design',6).chapters[0],'Develop a design brief').name,'Design decisions and testing');
// The IB overlay must preserve every other board's descriptors and syllabus records.
const isolated={window:{}};vm.createContext(isolated);for(const file of ['syllabus.js','syllabus-full.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),isolated);
const snapshot=()=>vm.runInContext('JSON.stringify({classes:Object.fromEntries(Object.entries(classData).filter(([k])=>k!=="ib")),syllabus:Object.fromEntries(Object.entries(fullSyllabus).filter(([k])=>!classData.ib.some(g=>g.subjects.some(s=>s.key===k))))})',isolated);
const before=snapshot();vm.runInContext(fs.readFileSync(path.join(root,'ib-curriculum.js'),'utf8'),isolated);assert.equal(snapshot(),before);
console.log(JSON.stringify({result:'PASS',programmes:4,classes:12,courses:courses.length,units,topics,checks:'All requested groups, DP/CP distinction, current CP core, proficiency-based MYP, school-selected units, original answers and activities, eight tabs, aliases, textbook isolation and other-board preservation'}));
