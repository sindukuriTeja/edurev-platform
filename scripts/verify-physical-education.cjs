const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path'),root=process.env.EDULEARN_ROOT||path.resolve(__dirname,'..');
const c={console,URL,location:{protocol:'https:',hostname:'sindukuriteja.github.io',href:'https://sindukuriteja.github.io/edurev-platform-site/'},document:{readyState:'loading',addEventListener(){}}};c.window=c;vm.createContext(c);
for(const file of ['syllabus.js','syllabus-full.js','cbse-curriculum-2026.js','cbse-subjects-2026.js','physical-education-data.js','physical-education.js','inline-solutions.js','cbse-resources.js','resources.js','subject-activities.js','topic-activity.js','activity-visuals.js','textbook-library.js','textbook-service.js','textbook-reader.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),c,{filename:file});
const syllabus=vm.runInContext('fullSyllabus',c);let topics=0,units=0,pdfs=0;
for(let grade=1;grade<=12;grade++){
 const key='cbse_pe_'+grade,course=syllabus[key];assert.ok(course.peCourse);assert.equal(course.chapters.length,c.PE_LEARNING_DATA.topics[grade].length);
 assert.equal(course.grade,grade);assert.ok(course.syllabusAreas.length);assert.match(course.syllabusUrl,/^https:\/\/(?:cbseacademic|ncert)\.nic\.in\//);
 for(const chapter of course.chapters){units++;assert.ok(chapter.peModule);assert.ok(chapter.topics.length);if(chapter.bookCode&&!chapter.pdfUnavailable){assert.ok(c.TextbookReader.bookFile(key,chapter));pdfs++;}
  for(const [i,topic]of chapter.topics.entries()){
   topics++;const r=c.generateTopicResources(topic,chapter,key,i);
   assert.ok(r.textbook.content.includes(topic));assert.ok(r.textbook.content.length>650);assert.doesNotMatch(r.textbook.content,/undefined|which book contains|selected lesson:|identify the main ideas in this unit/i);
   for(const [questions,answers]of [[r.practiceQuestions.questions,r.practiceSolutions.solutions],[r.worksheet.questions,r.worksheetSolutions.solutions]]){assert.ok(questions.length>=2);assert.equal(questions.length,answers.length);for(const answer of answers){assert.ok(answer.length>20);assert.doesNotMatch(answer,/refer (?:to )?(?:the )?textbook|undefined|\[result\]/i);}}
   assert.ok(r.quiz.questions.length>=2);for(const q of r.quiz.questions){assert.ok(q.ans>=0&&q.ans<q.opts.length);assert.equal(new Set(q.opts).size,q.opts.length);assert.doesNotMatch(q.q,/which book|which chapter are you studying/i);}
   assert.match(r.test.content,/Answers and marking guide/);
   const a=c.TopicActivity.resolveLesson({key,chapter,topic,topicIndex:i,board:'cbse'});assert.equal(a.type,'wellbeing');assert.equal(a.lesson.t,topic);assert.ok(a.lesson.pe);const marked=a.lesson.p.filter(q=>q.answer!==undefined);assert.ok(marked.length>=2);for(const q of marked)assert.ok(q.options.includes(q.answer));
   const visual=c.ActivityVisuals.guide(a.lesson,a.type);assert.equal(visual.kind,'pe-knowledge');assert.match(visual.html,/<svg[^>]+role="img"/);assert.doesNotMatch(visual.html,/(?:NaN|undefined)/);
  }
 }
}
const large=c.TextbookReader.bookFile('cbse_pe_6',syllabus.cbse_pe_6.chapters[2]);assert.ok(large.rangeReader);assert.match(large.file,/stream=1/);const table=c.PhysicalEducation.resources('Drive, Topspin and Smash',syllabus.cbse_pe_8.chapters[3],'cbse_pe_8');assert.doesNotMatch(table.textbook.content,/shuttle/i);
assert.equal(topics,259);assert.equal(units,79);assert.match(syllabus.cbse_pe_9.syllabusAreas[0].topics[0],/20 marks theory and 80 marks practical/);assert.match(syllabus.cbse_pe_11.syllabusAreas[0].topics[0],/70 marks.*30 marks/);
assert.ok(syllabus.cbse_pe_12.chapters[0].topics.some(t=>t.includes('Knockout')));assert.ok(syllabus.cbse_pe_6.chapters[2].topics.includes('Giving Kho'));
const management=c.PhysicalEducation.resources('League Fixtures',syllabus.cbse_pe_12.chapters[0],'cbse_pe_12');assert.match(management.textbook.content,/15 matches/);assert.match(management.textbook.content,/8 − 1 = 7/);
const forces=c.PhysicalEducation.resources('Newton’s Laws in Sports',syllabus.cbse_pe_12.chapters[7],'cbse_pe_12');assert.match(forces.textbook.content,/6 N/);
for(const no of [6,8,13])assert.equal(c.TextbookReader.bookFile('cbse_pe_10',syllabus.cbse_pe_10.chapters[no-1]),null);
console.log(JSON.stringify({result:'PASS',classes:12,units,topics,originalPdfMappings:pdfs,checks:'Real explanations, paired answers, rotated quiz keys, graded knowledge activity, diagrams, assessment, numerical examples and PDF availability'}));
