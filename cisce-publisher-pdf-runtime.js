/* Verified public publisher previews. These URLs remain on the source host. */
(function(){
 'use strict';
 const data=window.CISCE_PUBLISHER_PDFS,links=new Map();
 const hosts=new Set(['orientblackswan.com','www.orientblackswan.com','content.kopykitab.com']);
 for(const book of data.books){
  const url=new URL(book.url);
  if(url.protocol!=='https:'||!hosts.has(url.hostname)||url.username||url.password||!url.pathname.toLowerCase().endsWith('.pdf'))throw Error('Untrusted publisher PDF URL');
  if(book.kind!=='sample'||!Number.isInteger(book.pages)||book.pages<1||!/^[a-f0-9]{64}$/.test(book.sha256))throw Error('Invalid publisher PDF metadata');
  for(const map of book.mappings){
   const course=fullSyllabus[map.key],chapter=course?.chapters.find(ch=>ch.no===map.chapterNo);
   if(course?.board!=='icse'||course.grade!==book.grade||chapter?.title!==map.chapterTitle)throw Error('Publisher PDF class/chapter mismatch');
   for(const [ti,page]of Object.entries(map.topicPages)){
    if(!/^\d+$/.test(ti)||!chapter.topics[Number(ti)]||!Number.isInteger(page)||page<1||page>book.pages)throw Error('Invalid publisher topic page');
    const key=map.key+':'+map.chapterNo+':'+ti;
    if(links.has(key))throw Error('Duplicate publisher topic PDF');
    links.set(key,{title:chapter.title,file:book.url,bookTitle:book.title,edition:book.edition,source:book.sourcePage,startPage:page,topicPages:{[ti]:page},publisherHosted:true,publisher:book.publisher,scope:'sample',pages:book.pages,sha256:book.sha256,coverageNote:book.coverageNote});
   }
  }
 }
 function resolve(key,chapter,ti=0){return links.get(key+':'+chapter.no+':'+ti)||null;}
 function coverage(key){const course=fullSyllabus[key];return {linked:[...links.keys()].filter(id=>id.startsWith(key+':')).length,total:course?.chapters.reduce((n,ch)=>n+ch.topics.length,0)||0};}
 function badge(key,chapter,ti){const file=resolve(key,chapter,ti);return file?'<small class="topic-pdf-label">Publisher PDF sample</small>':'';}
 window.PublisherPdfs={resolve,coverage,badge,books:data.books,topicLinks:links.size};
})();
