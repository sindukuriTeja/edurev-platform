/* Full-page class routing. Hash URLs also work when opening index.html locally. */
(function () {
    'use strict';
    let current=null;
    const el=id=>document.getElementById(id);
    function parse(hash) {
        const parts=String(hash||'').replace(/^#/,'').split('/');
        if(parts[0]!=='learn')return null;
        try {
            const board=decodeURIComponent(parts[1]||'');
            const grade=(classData[board]||[]).find(c=>c.class===Number(parts[2]));
            if(!grade)return null;
            const rawRequested=decodeURIComponent(parts[3]||'');
            const requested=board==='icse'&&window.CisceCurriculum?CisceCurriculum.resolveAlias(rawRequested):board==='olympiad'&&window.OlympiadCurriculum?OlympiadCurriculum.resolveAlias(rawRequested):board==='ib'&&window.IbCurriculum?IbCurriculum.resolveAlias(rawRequested):rawRequested;
            const subject=grade.subjects.find(s=>s.key===requested)||grade.subjects.find(s=>s.slug===requested)||grade.subjects.find(s=>requested===s.slug+grade.class)||grade.subjects[0];
            return {board,grade,subject:subject&&subject.key};
        }catch{return null;}
    }
    function clearOverlays() {
        if(el('pdfViewerModal').classList.contains('active'))closePdfViewer();
        TopicActivity.stop();
    }
    function route() {
        const next=parse(window.location.hash);
        clearOverlays();
        if(!next){
            const wasActive=!!current;
            current=null;
            el('classPage').hidden=true;el('homePage').hidden=false;
            document.body.classList.remove('viewing-class');
            document.title='EduLearn — Find your learning path';
            if(wasActive){
                const target=window.location.hash.slice(1)||'schools';
                const section=document.getElementById(target);
                if(section)section.scrollIntoView({block:'start'});
            }
            return;
        }
        const sameClass=current&&current.board===next.board&&current.grade.class===next.grade.class;
        current=next;
        el('homePage').hidden=true;el('classPage').hidden=false;
        document.body.classList.add('viewing-class');
        document.body.style.overflow='';
        document.title=`${next.grade.name} · ${next.board.toUpperCase()} | EduLearn`;
        if(!sameClass)renderClassPage(next.grade,next.board);
        if(next.subject)showSubjectSyllabus(next.subject);
        if(!sameClass){window.scrollTo({top:0,behavior:'instant'});el('classPageTitle').focus({preventScroll:true});}
    }
    function open(board,grade) {
        const hash=`#learn/${encodeURIComponent(board)}/${grade}`;
        if(window.location.hash===hash)route();else window.location.hash=hash;
    }
    function selectSubject(key) {
        if(!current||!current.grade.subjects.some(s=>s.key===key))return;
        const hash=`#learn/${encodeURIComponent(current.board)}/${current.grade.class}/${encodeURIComponent(key)}`;
        if(window.location.hash===hash)route();else window.location.hash=hash;
    }
    function navigateHome(hash='#schools') {
        if(window.location.hash===hash)route();else window.location.hash=hash;
    }
    function init(){window.addEventListener('hashchange',route);route();}
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
    window.ClassPage={open,selectSubject,navigateHome,isActive:()=>!!current,parse,route};
})();
