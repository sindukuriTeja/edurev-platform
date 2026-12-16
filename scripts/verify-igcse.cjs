const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=process.env.EDULEARN_ROOT||path.resolve(__dirname,'..');
// Use the existing lightweight DOM harness, loading the real HTML script order.
const harness=fs.readFileSync(path.join(root,'scripts/verify-cisce.cjs'),'utf8').split('assert.equal(vm.runInContext')[0];
const setup=harness.replace("const root=process.env.EDULEARN_ROOT||path.resolve(__dirname,'..');",`const root=${JSON.stringify(root)};`);
const context={require,console,URL,__dirname:path.join(root,'scripts'),process};vm.createContext(context);
vm.runInContext(setup+`\nthis.c=c;this.node=node;`,context);
const c=context.c,syllabus=vm.runInContext('fullSyllabus',c),classes=vm.runInContext('classData.igcse',c);
assert.deepEqual(Array.from(classes,g=>g.class),[9,10]);assert.equal(c.IGCSE_CURRICULUM.courses.length,69);
let units=0,topics=0;
for(const grade of classes){
 assert.equal(grade.subjects.length,69);c.renderClassPage(grade,'igcse');
 assert.match(context.node('classModalContent').innerHTML,/Subject area/);
 for(const descriptor of grade.subjects){
  const course=syllabus[descriptor.key];assert.equal(course.board,'igcse');assert.equal(course.grade,grade.class);assert.ok(course.chapters.length);
  assert.equal(c.ClassPage.parse('#learn/igcse/'+grade.class+'/'+descriptor.key).subject,descriptor.key);
  c.showSubjectSyllabus(descriptor.key);const html=context.node('subjectSyllabusArea').innerHTML;assert.match(html,/Cambridge IGCSE/);assert.doesNotMatch(html,/CBSE|NCERT|undefined/);
  assert.match(course.sourceDocuments[0].url,/^https:\/\/www.cambridgeinternational.org\/Images\/\d+.+\.pdf$/);
  const titles=new Set();
  for(const [i,ch]of course.chapters.entries()){
   units++;assert.equal(ch.no,i+1);assert.ok(!titles.has(ch.title),course.subjectCode+' duplicate '+ch.title);titles.add(ch.title);
   assert.ok(ch.topics.length);const pdf=c.TextbookReader.bookFile(course.key,ch);if(pdf)assert.doesNotMatch(pdf.file,/ncert|syllabus\.pdf/i,'Do not substitute NCERT or a syllabus as an IGCSE textbook');
   for(const [ti,t]of ch.topics.entries()){
    topics++;assert.ok(t.trim());assert.doesNotMatch(t,/Notes and examples|Extended content only|[\u0000-\u0008\u000e-\u001f]/);
    const r=c.generateTopicResources(t,ch,course.key,ti);assert.match(r.textbook.content,/Cambridge IGCSE/);assert.doesNotMatch(r.textbook.content,/CBSE|NCERT|CISCE|undefined/);
    for(const [q,a]of [['practiceQuestions','practiceSolutions'],['worksheet','worksheetSolutions']]){assert.equal(r[q].questions.length,r[a].solutions.length);assert.equal(r[a].solutions.length,3);for(const answer of r[a].solutions)assert.doesNotMatch(answer,/refer (?:to )?(?:the )?textbook|undefined/i);}
    for(const q of r.quiz.questions)assert.ok(q.opts[q.ans]);
    const activity=c.SubjectActivities.build({key:course.key,chapter:ch,topic:t,topicIndex:ti});assert.ok(activity.lesson.p.length);assert.ok(activity.lesson.p.every(q=>q.options.includes(q.answer)));
    const rendered=c.generateTopicResourceHTML(course.key,ch,ti,t,ti,'igcse');assert.equal((rendered.match(/class="topic-resource-tab"/g)||[]).length,8);
   }
  }
 }
}
const byCode=code=>c.IGCSE_CURRICULUM.courses.find(s=>s.subjectCode===code);
assert.equal(byCode('0625').chapters.length,6);assert.equal(byCode('0610').chapters.length,21);assert.equal(byCode('0620').chapters.length,12);assert.equal(byCode('0580').chapters.length,9);
assert.ok(byCode('0580').chapters.some(ch=>ch.topics.some(t=>t.startsWith('E'))));assert.equal(byCode('0499').examYear,2027);assert.match(byCode('0499').coverageNote,/final assessment June 2027/i);
assert.ok(byCode('0264'));assert.equal(byCode('0450'),undefined);assert.equal(byCode('0265'),undefined);
console.log(JSON.stringify({result:'PASS',classes:2,subjectsPerClass:69,units,topics,checks:'All IGCSE outlines, routes, source links, eight tabs, in-site worked answers, quiz keys, activity answers, no NCERT substitution and current syllabus fixtures'}));
