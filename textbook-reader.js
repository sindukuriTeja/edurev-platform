/* Self-contained subject reader; original books are never replaced by lesson notes. */
(function () {
    'use strict';
    const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const topicName = topic => typeof topic==='string'?topic:topic.topic||topic.title||'';
    const el = id => document.getElementById(id);
    let current=null, previousFocus=null, fontSize=18;
    const sessionPdfs=new Map(), downloadedPdfs=new Map();
    let pdfRequest=0, pdfAbort=null;
    function isStaticHost() { return window.EDULEARN_PDF_API===false || /\.github\.io$/i.test(window.location.hostname||''); }
    function getSubject(key) {return typeof fullSyllabus!=='undefined'?fullSyllabus[key]:null;}
    function bookFile(key,chapter,topicIndex=0) {
        const subject=getSubject(key),entry=(window.TEXTBOOK_LIBRARY||{})[key];
        const file=entry&&entry.chapters&&entry.chapters[chapter.no];
        if(file&&file.title.trim().toLowerCase()===chapter.title.trim().toLowerCase())return file;
        const publisher=window.PublisherPdfs?.resolve(key,chapter,topicIndex);if(publisher)return publisher;
        const igcse=window.IgcseTextbookPdfs?.resolve(key,chapter,topicIndex);if(igcse)return igcse;
        const olympiad=window.OlympiadTextbookPdfs?.resolve(key,chapter,topicIndex);if(olympiad)return olympiad;
        const hosted=window.TextbookService?.resolve(key,chapter);if(hosted)return hosted;
        if(subject?.academicYear==='2026–27'&&!chapter.pdfUnavailable&&chapter.bookCode&&chapter.pdfIndex&&!isStaticHost()&&/^https?:$/.test(window.location.protocol))return {file:'api/ncert-pdf?file='+chapter.bookCode+String(chapter.pdfIndex).padStart(2,'0')+'.pdf',remote:true,edition:chapter.bookTitle+' · '+subject.academicYear};
        return null;
    }
    function format(content) {
        return String(content||'').split(/\r?\n/).filter(line=>!/^\*\*(Board|Textbook Reference):/.test(line)).map(line=>{
            const safe=esc(line).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
            if(!line.trim())return '';
            if(/^\*\*[^*]+\*\*:?$/.test(line.trim()))return `<h3>${safe}</h3>`;
            return `<p>${safe}</p>`;
        }).join('');
    }
    function contentFor(key,chapter,ti) {
        const subject=getSubject(key),topic=topicName(chapter.topics[ti]);
        const resources=generateTopicResources(topic,chapter,key,ti);
        const kind=SubjectActivities.category(key,subject.title);
        const illustration=resources.lessonNotes?.diagramHTML||ActivityVisuals.guide({t:topic,c:chapter.title},kind).html;
        return `<header><span class="reader-kicker">EduLearn lesson notes · ${esc(subject.title)}</span><h2>${esc(topic)}</h2><p>${chapter.bookTitle ? esc(chapter.bookTitle) + " · " : ""}${chapter.bookSection ? esc(chapter.bookSection) + " · " : ""}Chapter ${esc(chapter.bookChapterNo||chapter.no)} · ${esc(chapter.title)}</p></header>
            <p class="reader-attribution">These are the website’s supplementary lesson notes, not the original published textbook.</p>
            ${illustration}<section aria-label="Chapter concepts"><h3>Chapter concepts</h3><ul>${(chapter.concepts||[]).map(c=>`<li>${esc(c)}</li>`).join('')}</ul></section>
            <section class="reader-explanation" aria-label="Lesson explanation">${typeof TopicWorkspace!=='undefined'?TopicWorkspace.format(resources.textbook.content):format(resources.textbook.content)}</section>`;
    }
    function renderContents() {
        const subject=getSubject(current.key);
        el('textbookContents').innerHTML=subject.chapters.map((ch,ci)=>`<details ${ci===current.ci?'open':''}><summary>${esc(ch.bookChapterNo||ch.no)}. ${esc(ch.title)}${ch.bookTitle ? " · " + esc(ch.bookTitle) : ""}</summary>${(ch.topics||[]).map((topic,ti)=>`<button type="button" data-reader-chapter="${ci}" data-reader-topic="${ti}" ${ci===current.ci&&ti===current.ti?'aria-current="page"':''}>${esc(topicName(topic))}</button>`).join('')}</details>`).join('');
    }
    function showNotes() {
        pdfRequest++; if(pdfAbort){pdfAbort.abort();pdfAbort=null;}
        el('textbookOriginalFrame').src='about:blank';
        el('textbookOriginal').hidden=true;
        el('textbookLesson').hidden=false;
        el('textbookNotesTab').setAttribute('aria-pressed','true');
        el('textbookPdfTab').setAttribute('aria-pressed','false');
        el('textbookReaderMessage').textContent=!sessionPdfs.has(`${current.key}:${getSubject(current.key).chapters[current.ci].no}`)&&!bookFile(current.key,getSubject(current.key).chapters[current.ci],current.ti)?'The original textbook PDF is not available for this chapter yet. Open your PDF or textbook folder to read your copy here. Files selected from your device are not uploaded.':'Reading the website’s supplementary lesson notes. Use the PDF tab to read the available published pages inside the website.';
    }
    async function showOriginal() {
        if(!current)return;
        const subject=getSubject(current.key),chapter=subject.chapters[current.ci];
        const imported=sessionPdfs.get(`${current.key}:${chapter.no}`),published=bookFile(current.key,chapter,current.ti);
        if(!imported&&!published)return;
        const frame=el('textbookOriginalFrame');
        const page=imported?1:published&&published.topicPages&&published.topicPages[current.ti]||published&&published.startPage||1;
        let pdfUrl=imported?imported.url:new URL(published.file,document.baseURI).href;
        if(published?.publisherHosted&&!imported){
            // Public previews are embedded from the publisher; no server copy or CORS bypass.
        }else if(published?.remote&&published.rangeReader&&!imported){
            const request=++pdfRequest;if(pdfAbort)pdfAbort.abort();pdfAbort=new AbortController();
            el('textbookReaderMessage').textContent='Preparing the original PDF for page-by-page viewing.';
            try{const response=await fetch(pdfUrl,{method:'HEAD',signal:pdfAbort.signal});if(!response.ok||!response.headers.get('content-type')?.includes('application/pdf'))throw Error('The original PDF could not be prepared. Select Original PDF to retry.');if(request!==pdfRequest||!current)return;}
            catch(error){if(request===pdfRequest&&error.name!=='AbortError')el('textbookReaderMessage').textContent=error.message;return;}
        }else if(published?.remote&&!imported){
            const request=++pdfRequest;
            if(pdfAbort)pdfAbort.abort();pdfAbort=new AbortController();
            el('textbookReaderMessage').textContent='Loading the original NCERT chapter. The first download can take a moment.';
            try{
                if(!downloadedPdfs.has(pdfUrl)){
                    const response=await fetch(pdfUrl,{signal:pdfAbort.signal});
                    if(!response.ok)throw Error('The official chapter is temporarily unavailable. Select Original PDF to retry.');
                    const blob=await response.blob();
                    if(await blob.slice(0,5).text()!=='%PDF-')throw Error('The source did not return a PDF. Select Original PDF to retry.');
                    if(!(await blob.slice(-2048).text()).includes('%%EOF'))throw Error('The PDF download was incomplete. Select Original PDF to retry.');
                    if(request!==pdfRequest||!current)return;
                    downloadedPdfs.set(pdfUrl,URL.createObjectURL(blob));
                }
                if(request!==pdfRequest||!current)return;
                pdfUrl=downloadedPdfs.get(pdfUrl);
            }catch(error){if(request===pdfRequest&&error.name!=='AbortError')el('textbookReaderMessage').textContent=error.message;return;}
        }
        frame.src=pdfUrl+`#page=${page}&view=FitH`;
        el('textbookOriginal').hidden=false;
        el('textbookLesson').hidden=true;
        el('textbookNotesTab').setAttribute('aria-pressed','false');
        el('textbookPdfTab').setAttribute('aria-pressed','true');
        el('textbookReaderMessage').textContent=published?.sourceHosted&&!imported?`Complete source-hosted book · ${published.bookTitle} · ${published.publisher} · ${published.edition}. Matched section: ${published.bookSection}, PDF page ${page}. ${published.coverageNote}`:published?.publisherHosted&&!imported?`Publisher sample PDF · ${published.bookTitle} · ${published.publisher}. ${published.coverageNote} ${published.edition}.`:imported?`Reading your selected PDF: ${imported.name}${imported.scope==='book'?' (whole book)':''}. It stays in this browser session.`:`Original ${published.scope==='full-text'?'full-text':published.scope==='book'?'textbook':'chapter'} PDF · ${published.bookTitle?published.bookTitle+' · ':''}${published.edition}. ${published.remote?"Loaded from NCERT into this website’s reader.":"This file is bundled with the website."}`;
    }
    function render(preferOriginal=false) {
        el('textbookReader').classList.remove('reader-show-contents');
        el('textbookContentsToggle')?.setAttribute('aria-expanded','false');
        const subject=getSubject(current.key),chapter=subject.chapters[current.ci];
        current.ti=Math.min(Math.max(0,current.ti),chapter.topics.length-1);
        el('pdfViewerTitle').textContent=`${subject.title} · ${chapter.title}`;
        el('textbookLesson').innerHTML=contentFor(current.key,chapter,current.ti);
        el('textbookLesson').style.fontSize=fontSize+'px';
        const hasPdf=!!bookFile(current.key,chapter,current.ti)||sessionPdfs.has(`${current.key}:${chapter.no}`);
        el('textbookPdfTab').hidden=!hasPdf;
        const linked=sessionPdfs.has(`${current.key}:${chapter.no}`)?null:bookFile(current.key,chapter,current.ti);
        el('textbookPdfTab').textContent=linked?.scope==='sample'?'Publisher sample PDF':linked?.scope==='full-text'?'Full-text PDF':'Original PDF';
        el('textbookFolderControls').hidden=hasPdf;
        el('textbookReferenceNotice').hidden=!current.referenceNote;
        el('textbookReferenceNotice').textContent=current.referenceNote?'Reading a current NCERT reference book. Original selection: '+current.referenceNote+'. Its chapter list follows the current NCERT edition.':'';
        el('textbookReaderPosition').textContent=`Chapter ${current.ci+1} of ${subject.chapters.length} · Topic ${current.ti+1} of ${chapter.topics.length}`;
        el('textbookPrevious').disabled=current.ci===0&&current.ti===0;
        el('textbookNext').disabled=current.ci===subject.chapters.length-1&&current.ti===chapter.topics.length-1;
        renderContents();
        showNotes();
        if(preferOriginal&&hasPdf)showOriginal();
        el('textbookReadingPane').scrollTop=0;
    }
    function open(key,chNo,ti=0,referenceNote='') {
        const subject=getSubject(key);
        if(!subject||!subject.chapters.length)return;
        if(el('pdfViewerModal').classList.contains('active')&&!current)PdfViewer.close();
        previousFocus=document.activeElement;
        const ci=subject.chapters.findIndex(ch=>String(ch.no)===String(chNo));
        current={key,ci:ci<0?0:ci,ti:Number(ti)||0,referenceNote};
        el('pdfViewerFrame').src='about:blank';
        el('pdfViewerFrame').hidden=true;
        el('pdfViewerSourceCard').hidden=true;
        el('pdfViewerModal').classList.add('active','reader-mode');
        document.body.style.overflow='hidden';
        render(true);
        el('textbookNotesTab').focus();
    }
    function close() {
        for(const url of downloadedPdfs.values())URL.revokeObjectURL(url);downloadedPdfs.clear();
        pdfRequest++; if(pdfAbort){pdfAbort.abort();pdfAbort=null;}
        el('textbookOriginalFrame').src='about:blank';
        el('textbookLesson').innerHTML='';
        el('textbookContents').innerHTML='';
        el('pdfViewerModal').classList.remove('active','reader-mode');
        document.body.style.overflow=document.querySelector('.modal.active')?'hidden':'';
        current=null;
        if(previousFocus&&previousFocus.isConnected)previousFocus.focus();
    }
    function move(direction) {
        if(!current)return;
        const subject=getSubject(current.key);
        let ci=current.ci,ti=current.ti+direction;
        if(ti<0&&ci>0){ci--;ti=subject.chapters[ci].topics.length-1;}
        else if(ti>=subject.chapters[ci].topics.length&&ci+1<subject.chapters.length){ci++;ti=0;}
        else if(ti<0||ti>=subject.chapters[ci].topics.length)return;
        const preferOriginal=!el('textbookOriginal').hidden;
        current.ci=ci;current.ti=ti;render(preferOriginal);
    }
    function releaseUnusedPdf(url) {
        if(url && ![...sessionPdfs.values()].some(pdf=>pdf.url===url))URL.revokeObjectURL(url);
    }
    async function importTextbookFolder(event) {
        const files=Array.from(event.target.files||[]);event.target.value='';
        if(!files.length)return;
        const names=new Map(),groups=new Map();
        for(const file of files){const name=file.name.toLowerCase();if(!name.endsWith('.pdf'))continue;names.set(name,names.has(name)?null:file);}
        for(const [key,subject]of Object.entries(fullSyllabus))for(const chapter of subject.chapters){
            const chapterNames=[`${key}_ch${chapter.no}.pdf`,`${key}_chapter${chapter.no}.pdf`];
            if(chapter.bookCode&&chapter.pdfIndex)chapterNames.unshift(chapter.bookCode+String(chapter.pdfIndex).padStart(2,'0')+'.pdf');
            const bookNames=[`${key}.pdf`];if(chapter.bookCode)bookNames.unshift(chapter.bookCode+'.pdf');
            let file=chapterNames.map(name=>names.get(name.toLowerCase())).find(Boolean),scope='chapter';
            if(!file){file=bookNames.map(name=>names.get(name.toLowerCase())).find(Boolean);scope='book';}
            if(file){if(!groups.has(file))groups.set(file,[]);groups.get(file).push({id:`${key}:${chapter.no}`,scope});}
        }
        let matched=0,validFiles=0;const oldUrls=new Set();
        el('textbookReaderMessage').textContent='Checking your textbook folder. These files stay on your device.';
        for(const [file,entries]of groups){
            if(new TextDecoder().decode(await file.slice(0,5).arrayBuffer())!=='%PDF-')continue;
            const url=URL.createObjectURL(file);validFiles++;
            for(const {id,scope}of entries){const old=sessionPdfs.get(id);if(old)oldUrls.add(old.url);sessionPdfs.set(id,{url,name:file.name,scope});matched++;}
        }
        for(const url of oldUrls)releaseUnusedPdf(url);
        if(current)render(true);
        el('textbookFolderStatus').textContent=matched?`${validFiles} PDF files connected to ${matched} chapter entries. Files stay in this browser session and are not uploaded.`:'No matching textbook PDFs were found. You can open an individual PDF using the adjacent file control.';
    }

    async function importPdf(event) {
        const file=event.target.files&&event.target.files[0];
        event.target.value='';
        if(!file||!current)return;
        const target={...current};
        try {
            const magic=new TextDecoder().decode(await file.slice(0,5).arrayBuffer());
            if(magic!=='%PDF-')throw Error('Please select an actual PDF file.');
            const chapter=getSubject(target.key).chapters[target.ci];
            const id=`${target.key}:${chapter.no}`;
            const old=sessionPdfs.get(id);
            sessionPdfs.set(id,{url:URL.createObjectURL(file),name:file.name});if(old)releaseUnusedPdf(old.url);
            if(current&&current.key===target.key&&current.ci===target.ci)render(true);
        }catch(error){el('textbookReaderMessage').textContent=error.message||'The PDF could not be opened.';}
    }
    function resourceButton(resource) {
        const source=resource.source||{};
        if(!source.subjectKey||!getSubject(source.subjectKey))return '<p class="textbook-source-note">No lesson is available for this selection.</p>';
        const subject=getSubject(source.subjectKey),chapter=subject.chapters.find(ch=>String(ch.no)===String(source.chNo));
        const available=chapter&&(bookFile(source.subjectKey,chapter,Number(source.ti)||0)||sessionPdfs.has(`${source.subjectKey}:${chapter.no}`));
        const ref=available?null:window.TextbookService?.referenceCourse(source.subjectKey);
        const key=ref?ref.key:source.subjectKey,chNo=ref?ref.chapter:source.chNo,ti=ref?0:source.ti;
        const label=ref?`Read NCERT ${ref.subject} reference (Class ${ref.grade})`:available?.scope==='sample'?'Read publisher PDF sample':available?.scope==='full-text'?'Read full-text PDF':available?'Read textbook PDF':'Open textbook reader';
        return `<button type="button" class="pdf-download-btn textbook-reader-open" data-reader-subject="${esc(key)}" data-reader-chapter-no="${esc(chNo)}" data-reader-topic-index="${esc(ti)}" data-reader-reference-note="${esc(ref?subject.title+' — '+chapter.title:'')}">📖 ${label} in website</button>`;
    }
    function init() {
        document.addEventListener('click',event=>{
            const openButton=event.target.closest('.textbook-reader-open');
            if(openButton){open(openButton.dataset.readerSubject,openButton.dataset.readerChapterNo,openButton.dataset.readerTopicIndex,openButton.dataset.readerReferenceNote||'');return;}
            const topicButton=event.target.closest('[data-reader-chapter][data-reader-topic]');
            if(topicButton&&current){const preferOriginal=!el('textbookOriginal').hidden;current.ci=Number(topicButton.dataset.readerChapter);current.ti=Number(topicButton.dataset.readerTopic);render(preferOriginal);}
        });
        el('textbookContentsToggle')?.addEventListener('click',()=>{
            const open=el('textbookReader').classList.toggle('reader-show-contents');
            el('textbookContentsToggle').setAttribute('aria-expanded',String(open));
        });
        el('textbookNotesTab').addEventListener('click',showNotes);
        el('textbookPdfTab').addEventListener('click',showOriginal);
        el('textbookPrevious').addEventListener('click',()=>move(-1));
        el('textbookNext').addEventListener('click',()=>move(1));
        el('textbookPdfInput').addEventListener('change',importPdf);
        el('textbookFolderInput').addEventListener('change',event=>{importTextbookFolder(event).catch(()=>{el('textbookFolderStatus').textContent='The folder could not be read. Try opening an individual PDF.';});});
        el('textbookFontDown').addEventListener('click',()=>{fontSize=Math.max(14,fontSize-2);el('textbookLesson').style.fontSize=fontSize+'px';});
        el('textbookFontUp').addEventListener('click',()=>{fontSize=Math.min(28,fontSize+2);el('textbookLesson').style.fontSize=fontSize+'px';});
        if(window.location){
            const params=new URL(window.location.href).searchParams;
            if(params.has('textbook'))open(params.get('textbook'),params.get('chapter')||1,params.get('topic')||0);
        }
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
    window.TextbookReader={open,close,resourceButton,contentFor,bookFile,move,importFolder:importTextbookFolder};
})();
