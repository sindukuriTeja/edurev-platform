const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../..'),dir=path.join(root,'curriculum-audit');
const books=JSON.parse(fs.readFileSync(path.join(dir,'reviewed-books.json'))), courses=JSON.parse(fs.readFileSync(path.join(dir,'course-plan.json')));
const byCode=Object.fromEntries(books.map(b=>[b.code,b]));
const clean=s=>s.replace(/[\uF020-\uF0FF]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xF000)).replace(/[\x00-\x1F]/g,' ').replace(/\s+/g,' ').trim();
byCode.ehve1.chapters[10].title='हमारे ये कलामंदिर';
byCode.desa1.chapters[6].title='Fit Body, Fit Mind, Fit Nation';
byCode.desa1.chapters[10].title='A Journey to the Magical Mountains';
byCode.desa1.chapters.forEach((ch,i)=>ch.sourceNo=i+1);
byCode.fees1.chapters[10].title='Grassroots Democracy — Part 2: Local Government in Rural Areas';
byCode.fees1.chapters[11].title='Grassroots Democracy — Part 3: Local Government in Urban Areas';
const hornbillPoems={0:['A Photograph'],2:['The Laburnum Top','The Voice of the Rain'],3:['Childhood'],5:['Father to Son']};
byCode.kehb1.chapters.forEach((c,i)=>c.topics=hornbillPoems[i]||[]);
const offsets={keph2:7,leph2:8,kech2:6,lech2:5};
function sections(book){
    const text=fs.readFileSync(path.join(dir,'sources',book.code+'ps.txt'),'utf8').replace(/[\uF020-\uF0FF]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xF000));
    const result={};let last=null;
    for(const raw of text.split(/\r?\n/)){
        const s=raw.replace(/\s+/g,' ').trim(),m=s.match(/^(\d{1,2})\.(\d{1,2})\s+(.+?)\s+(\d+)$/);
        if(m){const key=+m[1];(result[key]||=[]).push(clean(m[3]));last={key,index:result[key].length-1};}
        else if(last&&s&&!/^\d|Reprint|CHAPTER|UNIT|APPEND|ANSWER|CONTENTS|[ivxlcdm]+$/i.test(s)&&!s.match(/\d$/)&&s.length<95){result[last.key][last.index]+=' '+clean(s);last=null;}
        else if(s)last=null;
    }
    return result;
}
const result=[],allow=[];
const sourceIndex=JSON.parse(fs.readFileSync(path.join(dir,'cbse-syllabus-sources.json')));
function syllabus(c){
    const secondary={math:c.grade===9?'Maths_SecP1IX':'Maths_SecP1X',science:c.grade===9?'ScienceSt_SecP1':'Science_SecP1',social:c.grade===9?'SocialScience_SecP1IX':'SocialScience_SecP1X',english:c.grade===9?'English_LL_SecP1IX':'English_LL_SecP1',hindi:'Hindi_SecP1IX',hindiA:'Hindi_A_SecP1',hindiB:'Hindi_B_SecP1'};
    const senior={math:'Maths',physics:'Physics',chemistry:'Chemistry',biology:'Biology',english:'English_core',hindi:'Hindi_Core',business:'BusinessStudies',accountancy:'Accountancy',economics:'Economics',computer:'Computer_Science'};
    const token=c.grade>=11?senior[c.slug]:secondary[c.slug];
    return c.grade<9?'https://ncert.nic.in/textbook.php':sourceIndex.find(s=>s.url.includes('/'+token+'_'))?.url||'https://cbseacademic.nic.in/curriculum_2027.html';
}
for(const c of courses){
    const key=`cbse_${c.slug}_${c.grade}`,chapters=[];
    for(const code of c.codes){
        const book=byCode[code];
        if(/ejm1/.test(code))book.title='Joyful Mathematics';
        if(/emm1/.test(code))book.title='Maths Mela';
        if(/eev1/.test(code))book.title='Our Wondrous World';
        const numbered=sections(book);
        book.chapters.forEach((ch,i)=>{
            const originalNo=code==='lefl1'&&i>=8?i-7:offsets[code]?(i+1+offsets[code]):ch.sourceNo;
            let topics=numbered[originalNo]?.length?numbered[originalNo]:ch.topics;
            if(book.subject==='English'&&c.grade>=9)topics=[ch.title,...ch.topics];
            topics=[...new Set(topics.map(clean).filter(t=>t&&!/^Self[- ]Assessment|^©|^Foreword|^Reprint|^About the/.test(t)))];
            const topicCoverage=topics.length?'contents sections':'whole chapter';
            if(!topics.length)topics=[ch.title];
            const pdfIndex=code==='lefl1'&&i>=8?i+3:i+1;
            const file=`${code}${String(pdfIndex).padStart(2,'0')}.pdf`;
            const chapter={no:chapters.length+1,title:ch.title,bookTitle:book.title.trim(),bookCode:code,bookChapterNo:originalNo,pdfIndex,pdfSource:`https://ncert.nic.in/textbook/pdf/${file}`,contentsSource:book.pdfSource||`https://ncert.nic.in/textbook/pdf/${code}ps.pdf`,topicCoverage,topics,concepts:[]};
            if(code==='lefl1')chapter.bookSection=i>=8?'Poetry':'Prose';
            // Reference book sections are never labelled as the complete assessed syllabus.
            if(code==='lecs1'&&[4,5,6,7,12].includes(i+1))chapter.studyNote='Reference / enrichment: this textbook chapter is not a standalone unit in the CBSE 2026–27 Computer Science syllabus.';
            if(code==='kecs1'&&i===2)chapter.studyNote='Reference / enrichment. Check the CBSE syllabus for assessed topics.';
            chapters.push(chapter);allow.push(file);
        });
    }
    const syllabusAreas=[];
    if(c.slug==='english'&&c.grade===9)syllabusAreas.push({title:'Grammar in the CBSE syllabus (R1 / R2)',topics:['Tense sequence; modal auxiliaries; reported speech','First conditional; subject–verb agreement; determiners','Noun clauses and relative clauses','R1 and R2 have different writing and assessment requirements. Use the official syllabus for your school’s language level.']});
    if(c.slug==='english'&&c.grade===10)syllabusAreas.push({title:'Reading, writing and grammar',topics:['Unseen reading comprehension','Determiners; tenses; modals; subject–verb agreement; reported speech','Formal letters and analytical paragraphs','Listening and speaking assessment']});
    if(c.slug==='english'&&c.grade===11)syllabusAreas.push({title:'Additional syllabus areas',topics:['Unseen reading; note making and summarising','Grammar and creative writing','Listening, speaking and project work']});
    if(c.slug==='english'&&c.grade===12)syllabusAreas.push({title:'Additional syllabus areas',topics:['Unseen reading comprehension','Notices; invitations and replies; letters; articles and reports','Listening, speaking and project work']});
    if(c.slug==='computer')syllabusAreas.push({title:'CBSE assessed units — check these alongside the reference book',topics:c.grade===11?['Computer Systems and Organisation, including Boolean logic and encoding','Computational Thinking and Programming – I: Python basics, control flow, strings, lists, tuples, dictionaries and modules','Society, Law and Ethics','Practical programs, report file and project']:['Computational Thinking and Programming – II: revision, user-defined functions, exception handling, text/binary/CSV files and stacks','Computer Networks','Database Management: relational concepts, SQL and Python–SQL connectivity','Practical programs, report file and project']});
    result.push({...c,key,title:c.name,academicYear:'2026–27',curriculumEdition:'NCERT 2026–27 reference contents',syllabusUrl:syllabus(c),textbook:c.codes.map(code=>byCode[code].title.trim()).join(' · '),syllabusAreas,chapters});
}
const data={academicYear:'2026–27',reviewedOn:'2026-12-15',source:'https://cbseacademic.nic.in/curriculum_2027.html',scope:'Available core courses; NCERT book contents, not a complete list of CBSE electives or assessed sections.',courses:result};
const overlay=`/* Current CBSE catalogue. Generated from curriculum-audit/source-manifest.json and reviewed official contents. */\n(function(){'use strict';const data=${JSON.stringify(data)};\nwindow.CBSE_CURRICULUM=data;\nclassData.cbse=Array.from({length:12},(_,i)=>({class:i+1,name:'Class '+(i+1),academicYear:data.academicYear,subjects:data.courses.filter(c=>c.grade===i+1).map(c=>({key:c.key,name:c.name,icon:c.icon,slug:c.slug}))}));\nfor(const course of data.courses)fullSyllabus[course.key]=course;\n})();\n`;
fs.writeFileSync(path.join(root,'cbse-curriculum-2026.js'),overlay);
fs.writeFileSync(path.join(dir,'cbse-2026-catalogue.json'),JSON.stringify(data,null,2));
fs.writeFileSync(path.join(dir,'pdf-allowlist.json'),JSON.stringify([...new Set(allow)]));
fs.writeFileSync(path.join(dir,'reviewed-books.json'),JSON.stringify(books,null,2));
console.log(JSON.stringify({classes:12,courses:result.length,books:new Set(courses.flatMap(c=>c.codes)).size,chapters:result.reduce((n,c)=>n+c.chapters.length,0),topics:result.reduce((n,c)=>n+c.chapters.reduce((n,ch)=>n+ch.topics.length,0),0)}));
