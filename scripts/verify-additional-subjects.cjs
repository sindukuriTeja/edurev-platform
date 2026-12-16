const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const root=process.env.EDULEARN_ROOT||require('path').resolve(__dirname,'..');
const nodes={};function node(id){return nodes[id]||=( {innerHTML:'',style:{},hidden:false,events:{},getAttribute(){return 'cbse'},querySelectorAll(){return []},setAttribute(){},focus(){},classList:{contains(){return false},add(){},remove(){}},addEventListener(k,f){this.events[k]=f}});}
const c={console,URL,location:{protocol:'http:',hash:''},document:{baseURI:'http://127.0.0.1:8091/',readyState:'loading',getElementById:node,querySelectorAll(){return []},addEventListener(){}}};c.window=c;vm.createContext(c);
const load=file=>vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),c,{filename:file});
for(const file of ['syllabus.js','syllabus-full.js'])load(file);
const old=vm.runInContext('JSON.stringify({state:classData.state,icse:classData.icse,oldMath:fullSyllabus.math})',c);
for(const file of ['cbse-curriculum-2026.js','cbse-subjects-2026.js','physical-education-data.js','physical-education.js','textbook-service.js','textbook-pdfs.js','inline-solutions.js','cbse-resources.js','resources.js','skills-map.js','activity.js','activity-visuals.js','subject-activities.js','topic-activity.js','textbook-library.js','textbook-reader.js','pdf-viewer.js','topic-workspace.js','class-explorer.js','script.js','class-page.js'])load(file);
assert.equal(vm.runInContext('JSON.stringify({state:classData.state,icse:classData.icse,oldMath:fullSyllabus.math})',c),old,'Other boards and old book data must stay isolated');
const data=c.CBSE_CURRICULUM,syllabus=vm.runInContext('fullSyllabus',c),classes=vm.runInContext('classData.cbse',c);
assert.equal(classes.length,12);assert.equal(data.courses.length,235);
assert.deepEqual(Array.from(classes[0].subjects,s=>s.slug),['math','english','hindi','art','pe']);
assert.deepEqual(Array.from(classes[2].subjects,s=>s.slug),['math','english','hindi','evs','art','pe']);
assert.equal(syllabus.cbse_math_1.chapters[0].title,'Finding the Furry Cat! (Pre-number Concepts)');
assert.equal(syllabus.cbse_math_1.chapters[4].title,'How Many? (Addition and Subtraction of Single Digit Numbers)');
assert.equal(syllabus.cbse_english_4.chapters[6].title,'Fit Body, Fit Mind, Fit Nation');
assert.equal(syllabus.cbse_hindi_5.chapters[10].title,'हमारे ये कलामंदिर');
assert.equal(syllabus.cbse_social_6.chapters[10].title,'Grassroots Democracy — Part 2: Local Government in Rural Areas');
assert.equal(syllabus.cbse_social_6.chapters[11].title,'Grassroots Democracy — Part 3: Local Government in Urban Areas');
assert.equal(syllabus.cbse_math_9.chapters.length,14);
assert.equal(syllabus.cbse_math_9.chapters[8].bookChapterNo,9);
assert.equal(syllabus.cbse_math_9.chapters[8].pdfIndex,1);
assert.equal(syllabus.cbse_social_7.chapters.length,20);
assert.equal(syllabus.cbse_social_8.chapters.length,15);
assert.deepEqual(Array.from(syllabus.cbse_economics_11.codes),['kest1','leec2']);
assert.deepEqual(Array.from(syllabus.cbse_economics_12.codes),['leec1','keec1']);
assert.equal(syllabus.cbse_english_11.chapters[0].topics.includes('A Photograph'),true);
assert.equal(syllabus.cbse_english_11.chapters[0].topics.includes('if We Can All Be Together'),false);
assert.equal(syllabus.cbse_physics_11.chapters[7].bookChapterNo,8);
assert.ok(syllabus.cbse_computer_12.chapters[3].studyNote);
let topics=0,chapters=0;
const order=['res-textbook','res-practice','res-sol','res-worksheet','res-wsol','res-quiz','res-test','res-activity'];
const allowed=new Set(['pdf-allowlist.json','additional-pdf-allowlist.json'].flatMap(f=>JSON.parse(fs.readFileSync(path.join(root,'curriculum-audit',f)))));
const sourceManifest=new Map(JSON.parse(fs.readFileSync(path.join(root,'curriculum-audit/source-manifest.json'))).map(book=>[book.code,book]));
for(const grade of classes)for(const subject of grade.subjects){
    const course=syllabus[subject.key];assert.equal(course.grade,grade.class);assert.equal(course.academicYear,'2026–27');
    c.renderClassPage(grade,'cbse');c.showSubjectSyllabus(subject.key);
    assert.equal((node('subjectSyllabusArea').innerHTML.match(/class="chapter-header"/g)||[]).length,course.chapters.length);
    assert.match(node('subjectSyllabusArea').innerHTML,/Official syllabus/);assert.doesNotMatch(node('subjectSyllabusArea').innerHTML,/undefined|ICSE/);
    const route=c.ClassPage.parse(`#learn/cbse/${grade.class}/${subject.key}`);assert.equal(route.subject,subject.key);
    assert.equal(c.ClassPage.parse(`#learn/cbse/${grade.class}/${subject.slug}`).subject,subject.key);
    assert.equal(c.ClassPage.parse(`#learn/cbse/${grade.class}/${subject.slug}${grade.class}`).subject,subject.key);
    assert.match(course.syllabusUrl,/^https:\/\/(cbseacademic|ncert)\.nic\.in\//);
    const seen=new Set();
    for(const [i,ch]of course.chapters.entries()){
        assert.equal(ch.no,i+1);assert.ok(ch.title&&ch.topics.length);assert.ok(!seen.has(ch.no));seen.add(ch.no);chapters++;
        if(ch.bookCode&&!ch.pdfUnavailable){
        const book=sourceManifest.get(ch.bookCode);assert.ok(book&&book.status==='downloaded');assert.equal(book.pdfSource,ch.contentsSource);
        const sourceFile=path.join(root,`curriculum-audit/sources/${ch.bookCode}ps.pdf`);if(fs.existsSync(sourceFile))assert.equal(fs.readFileSync(sourceFile).subarray(0,5).toString(),'%PDF-');
        const name=ch.bookCode+String(ch.pdfIndex).padStart(2,'0')+'.pdf';assert.ok(allowed.has(name));assert.equal(ch.pdfSource,'https://ncert.nic.in/textbook/pdf/'+name);
        const mapped=new URL(c.TextbookReader.bookFile(subject.key,ch).file);assert.equal(mapped.origin,c.TextbookService.baseUrl);assert.equal(mapped.searchParams.get('file'),name);if(ch.pdfBytes>32*1024*1024)assert.equal(mapped.searchParams.get('stream'),'1');
        }else assert.equal(c.TextbookReader.bookFile(subject.key,ch),null,'Units and unavailable files must not form broken PDF URLs');
        for(const [ti,topic]of ch.topics.entries()){
            const resources=c.generateTopicResources(topic,ch,subject.key,ti);
            for(const [q,a]of [['practiceQuestions','practiceSolutions'],['worksheet','worksheetSolutions']]){
                assert.equal(resources[q].questions.length,resources[a].solutions.length);assert.ok(resources[q].questions.length);
                for(const answer of resources[a].solutions)assert.doesNotMatch(answer,/refer (?:to )?(?:the )?textbook|undefined|\[result\]/i);
            }
            assert.doesNotMatch(resources.textbook.content,/ICSE|IX\/10|Class undefined/);
            const html=c.generateTopicResourceHTML(subject.key,ch,ti,topic,ti,'cbse');
            assert.deepEqual(Array.from(html.matchAll(/class="resource-section ([^"]+)"/g),m=>m[1]),order);
            assert.equal((html.match(/class="topic-resource-tab"/g)||[]).length,8);
            const lesson=c.TopicActivity.resolveLesson({key:subject.key,chapter:ch,topic,topicIndex:ti,board:'cbse'});assert.equal(lesson.lesson.t,topic);assert.equal(lesson.lesson.c,ch.title);
            assert.match(c.ActivityVisuals.guide(lesson.lesson,lesson.type).html,/<svg[^>]+role="img"/);
            topics++;
        }
    }
}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const src of Array.from(html.matchAll(/<script[^>]+src="([^"]+)"/g),m=>m[1].split('?')[0]))assert.ok(fs.existsSync(path.join(root,src)),src);
assert.ok(html.indexOf('cbse-curriculum-2026.js')>html.indexOf('syllabus-full.js'));
assert.ok(html.indexOf('src="cbse-resources.js')<html.indexOf('src="resources.js'));
console.log(`PASS: ${classes.length} classes, ${data.courses.length} courses, ${chapters} chapters, ${topics} topics; current-book regression fixtures; routes and legacy links; 8 resource tabs; paired answers; activity visuals; original-PDF mapping; other-board isolation.`);

const required={};for(let g=1;g<=12;g++)required[g]=g<=2?['english','hindi','math','art','pe']:g<=5?['english','hindi','math','evs','art','pe']:g<=8?['english','hindi','math','science','social','sanskrit','computer','vocational','art','pe']:g<=10?['english',g===10?'hindiA':'hindi','math','science','social','it','pe']:['english','physics','chemistry','math','biology','computer','informatics','accountancy','business','economics','appliedmath','entrepreneurship','history','geography','political','psychology','sociology','legal','hindi','sanskrit','pe','finearts','home','ai'];
for(const [g,slugs]of Object.entries(required))for(const slug of slugs)assert.ok(classes[+g-1].subjects.some(s=>s.slug===slug),'Missing '+g+' '+slug);
for(const g of [11,12])assert.equal(classes[g-1].subjects.filter(s=>syllabus[s.key].subjectCode).length,42);
assert.equal(c.SubjectActivities.category('cbse_art_6','Art'),'arts');assert.equal(c.SubjectActivities.category('cbse_ai_11','Artificial Intelligence'),'computer');assert.equal(c.SubjectActivities.category('cbse_sanskrit_6','Sanskrit'),'english');
assert.ok(c.CBSE_ADDITIONAL_SUBJECTS.courses.length===171);
console.log('PASS: every requested subject, all 42 senior skill choices, accurate book/unit distinction, original PDF guards, stream metadata, and new subject activity profiles.');
