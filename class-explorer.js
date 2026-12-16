/* Curriculum explorer: accessible class selection backed by the existing syllabus. */
(function () {
    'use strict';
    const boards={
        cbse:{name:'CBSE',title:'A strong foundation, every step of the way.',description:'2026–27 · Explore the available core courses, with current NCERT book contents and links to the official CBSE syllabus.'},
        icse:{name:'ICSE & ISC',title:'Go deeper into every subject.',description:'CISCE framework for Classes 1–8 and latest published 2028 examination courses for ICSE and ISC. Explore Hindi, Sanskrit, stream subjects and electives.'},
        igcse:{name:'Cambridge IGCSE',title:'Explore your world. Shape your next step.',description:'Two-year secondary courses for Classes 9–10. Browse official syllabus units, subject codes and examination years. Both classes share the complete course: your school chooses the teaching order. A*–G subject options; Cambridge Primary, Lower Secondary and AS & A Levels are separate programmes.'},
        state:{name:'State Boards',title:'Make your everyday learning count.',description:'Browse the subjects and chapters currently available in your class.'},
        olympiad:{name:'Olympiads',title:'Big ideas for curious problem solvers.',description:'Explore SOF competitions and national selection pathways, with organiser-linked topics, eligibility rules, worked practice, quizzes, mock tests and official paper links. IHO starts at Class 3; age and school-enrolment rules apply to national exams.'},
        ib:{name:'IB World School',title:'Explore, connect, and think independently.',description:'PYP Classes 1–5, MYP Classes 6–10, and separate DP / CP pathways in Classes 11–12. Explore subject groups, programme requirements, official IB links and clearly labelled illustrative learning units. Schools determine subject choices, languages and teaching sequences.'}
    };
    const stages={foundation:'Foundation',middle:'Middle school',secondary:'Secondary',senior:'Senior secondary'};
    const escape=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    let board='cbse',stage='all',query='',initialised=false;
    const node=id=>document.getElementById(id);
    const stageFor=n=>n<=5?'foundation':n<=8?'middle':n<=10?'secondary':'senior';
    function stats(info) {
        return info.subjects.reduce((out,s)=>{
            const subject=typeof fullSyllabus!=='undefined'?fullSyllabus[s.key]:null;
            out.chapters+=subject&&subject.chapters?subject.chapters.length:0;
            return out;
        },{subjects:info.subjects.length,chapters:0});
    }
    function matches(info) {
        const normal=query.trim().toLowerCase();
        return (stage==='all'||stageFor(info.class)===stage)&&(!normal||`${info.name} class ${info.class} ${info.subjects.map(s=>s.name).join(' ')}`.toLowerCase().includes(normal));
    }
    function card(info,boardKey) {
        const counts=stats(info),level=stageFor(info.class);
        return `<button type="button" class="class-card explorer-card stage-${level}" data-board="${boardKey}" data-class="${info.class}" aria-label="Explore ${escape(info.name)}, ${counts.subjects} subjects">
            <span class="explorer-card-top"><span class="explorer-grade" aria-hidden="true">${String(info.class).padStart(2,'0')}</span><span class="explorer-level">${stages[level]}</span></span>
            <span class="class-name explorer-class-name">${escape(info.name)}${boardKey==='ib'?`<small class="ib-programme-label">${escape(info.programme)}</small>`:''}</span><span class="class-num explorer-sr-only">${info.class}</span>
            <span class="explorer-subjects">${info.subjects.slice(0,3).map(s=>`<span>${escape(s.name)}</span>`).join('')}${counts.subjects>3?`<span class="explorer-more">+${counts.subjects-3}</span>`:''}</span>
            <span class="explorer-card-footer"><span>${counts.subjects} subjects <span aria-hidden="true">·</span> ${counts.chapters} ${['igcse','ib','olympiad'].includes(boardKey)?'units':'chapters'}</span><span class="explorer-card-arrow" aria-hidden="true">↗</span></span>
        </button>`;
    }
    function render() {
        Object.keys(boards).forEach(key=>{
            const grid=node(key+'Classes');
            grid.hidden=key!==board;
            grid.style.display=key===board?'grid':'none';
            grid.innerHTML=key===board?classData[key].filter(matches).map(info=>card(info,key)).join(''):'';
        });
        document.querySelectorAll('.class-tab').forEach(tab=>{
            const selected=tab.dataset.tab===board;
            tab.classList.toggle('active',selected);
            tab.setAttribute('aria-selected',String(selected));
            tab.tabIndex=selected?0:-1;
        });
        document.querySelectorAll('[data-class-stage]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.classStage===stage)));
        const total=classData[board].filter(matches).length;
        node('explorerBoardName').textContent=boards[board].name+' curriculum';
        node('explorerBoardTitle').textContent=boards[board].title;
        node('explorerBoardDescription').textContent=boards[board].description;
        node('explorerResultCount').textContent=`${total} ${total===1?'class':'classes'} to explore`;
        node('explorerEmpty').hidden=total!==0;
        node('classExplorerSearch').value=query;
    }
    function setQuery(value) {query=value||'';if(initialised)render();}
    function selectBoard(value) {if(!boards[value])return;board=value;stage='all';render();}
    function init() {
        if(initialised||!node('classExplorerSearch'))return;
        initialised=true;
        node('classExplorerSearch').addEventListener('input',event=>setQuery(event.target.value));
        document.querySelectorAll('.class-tab').forEach(tab=>{
            tab.addEventListener('click',()=>selectBoard(tab.dataset.tab));
            tab.addEventListener('keydown',event=>{
                const tabs=Array.from(document.querySelectorAll('.class-tab')),i=tabs.indexOf(tab);
                const directions={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1};
                if(!(event.key in directions))return;
                event.preventDefault();const next=tabs[directions[event.key]];selectBoard(next.dataset.tab);next.focus();
            });
        });
        document.querySelectorAll('[data-class-stage]').forEach(button=>button.addEventListener('click',()=>{stage=button.dataset.classStage;render();}));
        node('explorerReset').addEventListener('click',()=>{query='';stage='all';render();node('classExplorerSearch').focus();});
        document.querySelectorAll('.class-grid').forEach(grid=>grid.addEventListener('click',event=>{
            const selected=event.target.closest('.class-card');if(!selected)return;
            const info=classData[selected.dataset.board].find(info=>info.class===Number(selected.dataset.class));
            if(info)openClassModal(info,selected.dataset.board);
        }));
        const subjectKeys=new Set(Object.values(classData).flatMap(grades=>grades.flatMap(g=>g.subjects.map(s=>s.key))));
        node('explorerSubjectCount').textContent=subjectKeys.size+' subject courses';
        render();
    }
    window.ClassExplorer={init,setQuery,selectBoard,matches,card,stats};
})();
