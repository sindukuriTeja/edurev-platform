/* Published original textbooks only. Supplementary notes never become PDF entries. */
(function(){
 'use strict';
 function validate(data){
  if(data?.version!==1||!Array.isArray(data.books))throw Error('Invalid CISCE textbook manifest.');
  const entries=[],seen=new Set();
  for(const book of data.books){
   if(!book.title?.trim()||!book.edition?.trim()||!/^textbooks\/cisce\/[a-z0-9-]+\.pdf$/.test(book.file||''))throw Error('Invalid published textbook metadata.');
   if(!/^[a-f0-9]{64}$/.test(book.sha256||'')||!Number.isInteger(book.pages)||book.pages<1)throw Error('Missing verified PDF metadata.');
   if(!Array.isArray(book.mappings)||!book.mappings.length)throw Error('A textbook needs a chapter mapping.');
   for(const map of book.mappings){
    const course=fullSyllabus[map.subjectKey],chapter=course?.chapters.find(ch=>ch.no===map.chapterNo);
    if(course?.board!=='icse'||!chapter||chapter.title!==map.chapterTitle||course.grade!==book.grade||(course.examYear||null)!==(book.examYear||null))throw Error('Textbook does not match the selected CISCE course edition.');
    const id=map.subjectKey+':'+map.chapterNo;if(seen.has(id))throw Error('Two textbooks are mapped to the same chapter.');seen.add(id);
    const validPage=n=>Number.isInteger(n)&&n>=1&&n<=book.pages;
    if(!validPage(map.page))throw Error('Invalid textbook start page.');
    if(Object.entries(map.topicPages||{}).some(([ti,page])=>!/^\d+$/.test(ti)||Number(ti)>=chapter.topics.length||!validPage(page)))throw Error('Invalid textbook topic page.');
    entries.push({key:map.subjectKey,no:map.chapterNo,value:{title:chapter.title,bookTitle:book.title,file:book.file,edition:book.edition,startPage:map.page,topicPages:map.topicPages||{},scope:book.kind==='full-text'?'full-text':'book',sha256:book.sha256,pages:book.pages,source:book.source||''}});
   }
  }
  return entries;
 }
 function install(data){
  const entries=validate(data);window.TEXTBOOK_LIBRARY=window.TEXTBOOK_LIBRARY||{};
  for(const entry of entries){const course=window.TEXTBOOK_LIBRARY[entry.key]||(window.TEXTBOOK_LIBRARY[entry.key]={chapters:{}});course.chapters[entry.no]=entry.value;}
  window.CISCE_TEXTBOOK_STATUS={books:data.books.length,chapters:entries.length};return entries;
 }
 window.CisceTextbooks={validate,install};
 install(window.CISCE_TEXTBOOK_MANIFEST);
})();
