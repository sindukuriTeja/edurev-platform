const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=process.env.EDULEARN_ROOT||path.resolve(__dirname,'..');let chips=[];const nodes={};
function node(id){return nodes[id]||={attrs:{},style:{},value:id==='subjectGroup'?'all':'',hidden:false,events:{},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},focus(){},classList:{contains(){return false},add(){},remove(){}},querySelectorAll(){return id==='classModalContent'?chips:[]},addEventListener(k,f){this.events[k]=f},set innerHTML(v){this.html=v;if(id==='classModalContent')chips=[...v.matchAll(/<button type="button" class="subject-chip" data-subject-key="([^"]+)" data-groups="([^"]*)">([\s\S]*?)<\/button>/g)].map(m=>({dataset:{subjectKey:m[1],groups:m[2]},textContent:m[3].replace(/<[^>]+>/g,''),events:{},hidden:false,addEventListener(k,f){this.events[k]=f},classList:{toggle(){}}}));},get innerHTML(){return this.html||''}};}
const c={console,URL,location:{protocol:'http:',hostname:'localhost',hash:''},document:{baseURI:'http://localhost:8091/',readyState:'loading',getElementById:node,querySelectorAll(){return []},addEventListener(){}}};c.window=c;vm.createContext(c);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');let otherBoards;
for(const [,src]of html.matchAll(/<script[^>]+src="([^"]+)"/g)){
 const file=src.split('?')[0];
 if(file==='cisce-curriculum.js')otherBoards=vm.runInContext('JSON.stringify({cbse:classData.cbse,state:classData.state,ib:classData.ib,olympiad:classData.olympiad})',c);
 vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),c,{filename:file});
}
assert.equal(vm.runInContext('JSON.stringify({cbse:classData.cbse,state:classData.state,ib:classData.ib,olympiad:classData.olympiad})',c),otherBoards);
const catalogue=c.CISCE_CURRICULUM,classes=vm.runInContext('classData.icse',c),syllabus=vm.runInContext('fullSyllabus',c);
assert.equal(catalogue.courses.length,204);assert.equal(classes.length,12);
const required=g=>g<=2?['english','hindi','math','evs','computer','art','pe']:g<=5?['english','hindi','math','science','social','computer','art','pe']:g<=8?['englishlanguage','englishliterature','hindi','sanskrit','math','physics','chemistry','biology','history','civics','geography','computer','art','pe']:g<=10?['englishlanguage','englishliterature','hindi','sanskrit','math','physics','chemistry','biology','history','civics','geography','computerapplications','economics','commercialstudies','environmental','skills','pe','healthpe']:['english','hindi','sanskrit','math','appliedmath','physics','chemistry','biology','computer','biotechnology','accountancy','business','economics','entrepreneurship','history','geography','political','psychology','sociology','legal','art','music','pe','healthpe','homescience','fashion','environmental','massmedia','hospitality','ai','robotics'];
let units=0,topics=0;
for(const grade of classes){
 const slugs=new Set(Array.from(grade.subjects,s=>s.slug));for(const slug of required(grade.class))assert.ok(slugs.has(slug),`Missing ${grade.class} ${slug}`);
 c.renderClassPage(grade,'icse');
 for(const subject of grade.subjects){
  const course=syllabus[subject.key];assert.equal(course.board,'icse');assert.equal(course.grade,grade.class);
  c.showSubjectSyllabus(subject.key);const rendered=node('subjectSyllabusArea').innerHTML;
  assert.doesNotMatch(rendered,/CBSE|NCERT|undefined|Class IX\/10/);assert.match(rendered,/Official syllabus/);
  assert.equal((rendered.match(/class="chapter-header"/g)||[]).length,course.chapters.length);
  for(const route of [subject.key,subject.slug,subject.slug+grade.class])assert.equal(c.ClassPage.parse(`#learn/icse/${grade.class}/${route}`).subject,subject.key);
  assert.match(course.syllabusUrl,/^https:\/\/cisce\.org\//);if(grade.class>=9)assert.equal(course.examYear,2028);
  const titles=new Set();
  for(const [i,ch]of course.chapters.entries()){
   units++;assert.equal(ch.no,i+1);assert.ok(ch.title.length>2&&ch.title.length<120,ch.title);assert.ok(!titles.has(ch.title),`Duplicate ${subject.key} ${ch.title}`);titles.add(ch.title);
   assert.ok(ch.topics.length);const pdf=c.TextbookReader.bookFile(subject.key,ch);if(pdf)assert.doesNotMatch(pdf.file,/ncert|api\/ncert-pdf/i,'CISCE must not open an unrelated NCERT book');assert.ok(!ch.bookCode&&!ch.pdfIndex);
   for(const [ti,topic]of ch.topics.entries()){
    topics++;assert.equal(typeof topic,'string');assert.ok(topic.trim());
    const r=c.generateTopicResources(topic,ch,subject.key,ti);assert.match(r.textbook.content,/supplementary/);assert.doesNotMatch(r.textbook.content,/CBSE|NCERT|undefined/);
    for(const [q,a]of [['practiceQuestions','practiceSolutions'],['worksheet','worksheetSolutions']]){
     assert.equal(r[q].questions.length,3);assert.equal(r[q].questions.length,r[a].solutions.length);assert.equal(new Set(r[q].questions).size,3);
     for(const answer of r[a].solutions)assert.doesNotMatch(answer,/refer (?:to )?(?:the )?textbook|undefined|\[result\]|…/i);
    }
    const answers=new Set();for(const q of r.quiz.questions){assert.equal(new Set(q.opts).size,q.opts.length);assert.ok(q.opts[q.ans]);answers.add(q.ans);}assert.equal(answers.size,3);
    assert.match(r.test.content,/Answers and reasoning/);
    const ui=c.generateTopicResourceHTML(subject.key,ch,ti,topic,ti,'icse');assert.equal((ui.match(/class="topic-resource-tab"/g)||[]).length,8);
    assert.deepEqual(Array.from(ui.matchAll(/class="resource-section ([^"]+)"/g),m=>m[1]),['res-textbook','res-practice','res-sol','res-worksheet','res-wsol','res-quiz','res-test','res-activity']);
    const activity=c.TopicActivity.resolveLesson({key:subject.key,chapter:ch,topic,topicIndex:ti,board:'icse'});assert.equal(activity.lesson.t,topic);assert.equal(activity.lesson.p.length,4);
    for(const q of activity.lesson.p){assert.ok(q.options.includes(q.answer));assert.equal(new Set(q.options).size,3);}
    assert.match(c.ActivityVisuals.guide(activity.lesson,activity.type).html,/<svg[^>]+role="img"/);
   }
  }
 }
}
const get=(g,slug)=>syllabus[`cisce_${slug}_${g}`];
assert.equal(get(9,'physics').chapters.length,8);assert.equal(get(10,'physics').chapters.length,6);
assert.equal(get(9,'civics').chapters[2].title,'The State Legislatures');assert.equal(get(9,'history').chapters.length,8);
assert.equal(get(11,'physics').chapters.length,10);assert.equal(get(12,'physics').chapters.length,9);
assert.equal(get(11,'biology').chapters.length,5);assert.equal(get(12,'biology').chapters.length,5);
assert.equal(get(11,'geography').chapters.length,7);assert.equal(get(12,'geography').chapters[2].title,'Resources of India and their Utilisation');
assert.equal(get(12,'accountancy').chapters[0].title,'Accounting for Partnership');assert.equal(get(12,'accountancy').chapters.length,6);
assert.equal(get(9,'assistantbeautytherapist').chapters[5].title,'Introduction to the Beauty and Wellness Industry and Beauty Therapy');
assert.equal(get(10,'assistantbeautytherapist').chapters[5].title,'Basic Skin Care Services');
assert.equal(get(11,'business').subjectCode,'857');assert.equal(get(11,'entrepreneurship').subjectCode,'859');
assert.ok(get(11,'computer').chapters.some(ch=>/python/i.test(ch.title)));assert.ok(get(12,'legal').chapters[0].title.includes('2023'));
assert.equal(get(9,'englishliterature').chapters[0].topics.join(','),'Act I,Act II');assert.equal(get(10,'englishliterature').chapters[0].topics.join(','),'Act III,Act IV,Act V');
assert.ok(get(9,'hindi').chapters[4].topics.includes('Sarg 1–13'));assert.ok(get(10,'hindi').chapters[4].topics.includes('Sarg 14–26'));
for(const g of [1,2,3,4,5])assert.equal(get(g,'english').chapters.length,3);
c.renderClassPage(classes[10],'icse');assert.equal(chips.length,31);assert.match(node('classModalContent').innerHTML,/Explore a stream/);
node('subjectGroup').value='commerce';node('subjectGroup').events.change();assert.ok(chips.some(x=>!x.hidden&&x.dataset.subjectKey==='cisce_business_11'));assert.ok(!chips.some(x=>!x.hidden&&x.dataset.subjectKey==='cisce_physics_11'));
node('subjectSearch').value='COMMERCE';node('subjectSearch').events.input();assert.equal(chips.filter(x=>!x.hidden).length,1);
node('subjectSearch').value='not-a-subject';node('subjectSearch').events.input();assert.ok(chips.every(x=>x.hidden));
for(const file of ['cisce-curriculum.js','cisce-resources.js'])assert.ok(html.includes(file));
console.log(JSON.stringify({result:'PASS',classes:12,courses:catalogue.courses.length,units,topics,checks:'All requested subjects, current-year fixtures, correct class split, stream/search filters, routes, eight tabs, in-site answers, rotated quiz keys, activities, SVGs, PDF isolation and other-board regressions'}));
