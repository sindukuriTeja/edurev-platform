/* Treat PDF files and publisher/catalogue webpages as distinct resources. */
(function () {
    'use strict';
    const escape = value => String(value || '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    let current = null, origin = null, reminder = null;
    const el = id => document.getElementById(id);
    function safeUrl(value) {
        try { const url = new URL(value); return ['http:','https:'].includes(url.protocol) ? url.href : null; } catch { return null; }
    }
    function isPdf(value) {
        const url = safeUrl(value);
        return !!url && /\.pdf$/i.test(new URL(url).pathname);
    }
    function resolve({subjectKey, chNo, ti, pdfUrl}) {
        const topicKey = `${subjectKey}_ch${chNo}_t${ti}`, chapterKey = `${subjectKey}_ch${chNo}`;
        const topicTables = [typeof TOPIC_PDFS!=='undefined'?TOPIC_PDFS:{},typeof CBSE_TOPIC_PDFS!=='undefined'?CBSE_TOPIC_PDFS:{},typeof IB_TOPIC_PDFS!=='undefined'?IB_TOPIC_PDFS:{},typeof OLYMPIAD_TOPIC_PDFS!=='undefined'?OLYMPIAD_TOPIC_PDFS:{}];
        const chapterTables = [typeof CHAPTER_PDFS!=='undefined'?CHAPTER_PDFS:{},typeof CBSE_CHAPTER_PDFS!=='undefined'?CBSE_CHAPTER_PDFS:{},typeof IB_CHAPTER_PDFS!=='undefined'?IB_CHAPTER_PDFS:{},typeof OLYMPIAD_CHAPTER_PDFS!=='undefined'?OLYMPIAD_CHAPTER_PDFS:{}];
        const books = [typeof TEXTBOOK_PDFS!=='undefined'?TEXTBOOK_PDFS:{},typeof CBSE_TEXTBOOK_PDFS!=='undefined'?CBSE_TEXTBOOK_PDFS:{},typeof IB_TEXTBOOK_PDFS!=='undefined'?IB_TEXTBOOK_PDFS:{},typeof OLYMPIAD_TEXTBOOK_PDFS!=='undefined'?OLYMPIAD_TEXTBOOK_PDFS:{}];
        const entries = [...topicTables.map(t=>t[topicKey]),...chapterTables.map(t=>t[chapterKey]),...books.map(t=>t[subjectKey])].filter(Boolean);
        const urls = [...new Set([...entries.map(x=>x.pdfUrl),pdfUrl].map(safeUrl).filter(Boolean))];
        const url = urls.find(isPdf) || urls[0] || null;
        return {subjectKey,chNo,ti,url,kind:isPdf(url)?'pdf':'page', alternatives:[...new Set([...urls,...entries.flatMap(x=>[x.chapterWise,x.alt])].map(safeUrl).filter(x=>x&&x!==url))]};
    }
    function resourceButton(resource) {
        if (resource.source && resource.source.subjectKey) return TextbookReader.resourceButton(resource);
        const source=resource.source || {url:safeUrl(resource.pdfUrl),alternatives:[]};
        if(!source.url)return '<p class="textbook-source-note">No textbook file is linked for this topic. You can read the topic explanation above.</p>';
        return `<button type="button" class="pdf-download-btn textbook-open" data-textbook-url="${escape(source.url)}" data-textbook-title="${escape(resource.title)}" data-textbook-alternatives="${escape(JSON.stringify(source.alternatives||[]))}">${isPdf(source.url)?'📖 View textbook PDF':'📚 Open textbook source'}</button>`;
    }
    function showPreview(mode) {
        clearTimeout(reminder);
        const frame=el('pdfViewerFrame');
        const direct=mode!=='alternative';
        frame.hidden=false;
        el('pdfViewerSourceCard').hidden=true;
        el('pdfViewerStatus').textContent=direct?'Opening the PDF in your browser…':'Opening the alternative PDF preview…';
        frame.src=direct?current.url:'https://docs.google.com/gview?embedded=1&url='+encodeURIComponent(current.url);
        reminder=setTimeout(()=>{el('pdfViewerStatus').textContent='If the preview is blank or unavailable, select Open PDF to read the original file in a new tab, or try the alternative viewer.';},8000);
    }
    function open(url,title,alternatives=[]) {
        const safe=safeUrl(url);
        if(!safe)return;
        clearTimeout(reminder);
        origin=document.activeElement;
        current={url:safe,title:title||'Textbook',alternatives:Array.isArray(alternatives)?alternatives.map(safeUrl).filter(x=>x&&x!==safe):[]};
        const pdf=isPdf(safe), modal=el('pdfViewerModal'), frame=el('pdfViewerFrame');
        frame.src='about:blank';
        el('pdfViewerTitle').textContent=current.title;
        el('pdfViewerDownload').href=safe;
        el('pdfViewerDownload').textContent=pdf?'Open PDF ↗':'Open textbook source ↗';
        el('pdfViewerFallback').href=safe;
        el('pdfViewerFallback').textContent=pdf?'Open original PDF':'Open source website';
        el('pdfViewerSourceLink').href=safe;
        el('pdfViewerSourceLink').textContent='Open '+new URL(safe).hostname+' ↗';
        el('pdfViewerRetry').hidden=!pdf;
        el('pdfViewerAlternative').hidden=!pdf;
        el('pdfViewerSources').innerHTML=current.alternatives.map((link,i)=>`<a href="${escape(link)}" target="_blank" rel="noopener noreferrer">Other source ${i+1}: ${escape(new URL(link).hostname)} ↗</a>`).join('');
        modal.classList.add('active');
        document.body.style.overflow='hidden';
        if(pdf)showPreview('direct');
        else {
            frame.hidden=true;
            el('pdfViewerSourceCard').hidden=false;
            el('pdfViewerStatus').textContent='This link is a textbook webpage, not a PDF file. Open the source to select the book or chapter.';
        }
        el('pdfViewerClose').focus();
    }
    function close() {
        clearTimeout(reminder);
        el('pdfViewerFrame').src='about:blank';
        el('pdfViewerModal').classList.remove('active');
        document.body.style.overflow=document.querySelector('.modal.active')?'hidden':'';
        current=null;
        if(origin&&origin.isConnected)origin.focus();
    }
    function init() {
        document.addEventListener('click',event=>{
            const button=event.target.closest('.textbook-open');
            if(!button)return;
            let alternatives=[];
            try{alternatives=JSON.parse(button.dataset.textbookAlternatives||'[]');}catch{}
            open(button.dataset.textbookUrl,button.dataset.textbookTitle,alternatives);
        });
        el('pdfViewerRetry').addEventListener('click',()=>{if(current)showPreview('direct');});
        el('pdfViewerAlternative').addEventListener('click',()=>{if(current)showPreview('alternative');});
        el('pdfViewerFrame').addEventListener('error',()=>{
            clearTimeout(reminder);
            el('pdfViewerStatus').textContent='The preview could not open. Try Open PDF or another source below.';
        });
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
    window.PdfViewer={open,close,resolve,resourceButton,isPdf,safeUrl};
})();
