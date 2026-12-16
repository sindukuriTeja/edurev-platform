/* Native in-site reading uses the author's/organiser's public URL; no proxies or copies. */
(function(){
 'use strict';
 const data=window.OLYMPIAD_READING_BOOKS,links=new Map();
 const allowed=new Set(['cses.fi','cdn.ioaastrophysics.org','olympiads.hbcse.tifr.res.in','s3.amazonaws.com','chem.hbcse.tifr.res.in']);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 for(const b of data.books){
  const u=new URL(b.url);if(u.protocol!=='https:'||!allowed.has(u.hostname)||u.username||u.password||!u.pathname.endsWith('.pdf')||!Number.isInteger(b.pages)||b.pages<1||!/^[a-f0-9]{64}$/.test(b.sha256))throw Error('Invalid Olympiad book source');
  if(u.hostname==='s3.amazonaws.com'&&u.pathname!=='/aops-cdn.artofproblemsolving.com/resources/articles/olympiad-number-theory.pdf')throw Error('Untrusted Olympiad author PDF path');
  if(!b.embedded&&b.mappings.length)throw Error('A non-embeddable book cannot be a topic reader source');
  for(const m of b.mappings){
   const course=fullSyllabus[m.subjectKey],ch=course?.chapters.find(ch=>ch.title===m.chapterTitle),ti=ch?.topics.indexOf(m.topicTitle);
   if(course?.board!=='olympiad'||!ch||ti<0||!Number.isInteger(m.page)||m.page<1||m.page>b.pages)throw Error('Olympiad book topic/page mismatch');
   const id=`${m.subjectKey}:${ch.no}:${ti}`;if(links.has(id))throw Error('Duplicate Olympiad topic PDF');
   links.set(id,{file:b.url,title:ch.title,bookTitle:b.title,publisher:b.author,edition:b.edition,scope:'full-text',sourceHosted:true,source:b.sourcePage,pages:b.pages,startPage:m.page,topicPages:{[ti]:m.page},bookSection:m.bookSection,coverageNote:b.coverageNote,sha256:b.sha256});
  }
 }
 function resolve(key,ch,ti=0){return fullSyllabus[key]?.board==='olympiad'?links.get(`${key}:${ch.no}:${ti}`)||null:null;}
 function coverage(key){const c=fullSyllabus[key];return {linked:[...links.keys()].filter(x=>x.startsWith(key+':')).length,total:c?.chapters.reduce((n,ch)=>n+ch.topics.length,0)||0};}
 function forCourse(c){return data.books.filter(b=>c.slug==='nsec'?b.id==='chem-experimental':c.slug==='ioqm'?b.id==='number-theory':c.slug==='ziozco'?b.id==='cphb':c.slug==='nsea'?b.id==='ioaa':c.slug==='nsep'?b.id==='inpho':c.slug==='nseb'?b.id==='inbo':false);}
 function panel(course,ch,ti){
  const mapped=resolve(course.key,ch,ti),books=forCourse(course),source=data.sources[course.key];
  const heading=`<h4>Textbooks and complete Olympiad books</h4><p class="olympiad-source-note">${mapped?'A reviewed PDF section is linked to this topic. The complete book opens in the website reader.':'No verified embeddable full book is matched to this selected topic. Official book recommendations and personally acquired PDFs are available below.'}</p>`;
  const cards=books.map(b=>`<article class="olympiad-book-card"><strong>${esc(b.title)}</strong><p>${esc(b.author)} · ${b.pages} pages · ${esc(b.edition)}</p><span>${b.kind==='preparation-textbook'?'Full preparation textbook':'Full problem-book collection'}</span><p>${esc(b.coverageNote)}</p>${b.embedded?`<button type="button" class="olympiad-button" data-olympiad-pdf="${esc(b.url)}" data-paper-title="${esc(b.title)}">Read complete book in website</button>`:`<a class="olympiad-button secondary" href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">Open official full PDF ↗</a>`}<a href="${esc(b.sourcePage)}" target="_blank" rel="noopener noreferrer">${b.embedded?'Author / organiser book page':'HBCSE publication page'} ↗</a></article>`).join('');
  const matched=mapped?`<p><strong>Matched book section:</strong> ${esc(mapped.bookSection)} · PDF page ${mapped.startPage}</p>${TextbookReader.resourceButton({source:{subjectKey:course.key,chNo:ch.no,ti}})}`:`<button type="button" class="pdf-download-btn textbook-reader-open" data-reader-subject="${esc(course.key)}" data-reader-chapter-no="${ch.no}" data-reader-topic-index="${ti}">Open a PDF you already own in this reader</button><p class="olympiad-book-status">No book is supplied by this button. Choose your own PDF using the reader’s file control; it stays in your browser.</p>`;
  const catalogue=source?`<p><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">SOF ${esc(course.examCode)}${source.classSpecific?' · Class '+course.grade:''} · Official book recommendations ↗</a></p><p class="olympiad-book-status">Many recommended workbooks are paid publications. Personal purchase does not provide permission to publish the PDF on this website.</p>`:!books.length?`<p><a href="https://olympiads.hbcse.tifr.res.in/olympiad-books/" target="_blank" rel="noopener noreferrer">Official Olympiad book catalogue ↗</a></p>`:'';
  return `<section class="olympiad-book-library" aria-label="Olympiad textbooks">${heading}${matched}${cards}${catalogue}</section>`;
 }
 window.OlympiadTextbookPdfs={resolve,coverage,panel,books:data.books,topicLinks:links.size,forCourse};
})();
