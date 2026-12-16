/* Focused, accessible resource workspace for each syllabus topic. */
(function () {
    'use strict';
    const names=['Textbook','Practice Questions','Practice Question Solutions','Worksheets','Worksheet Solutions','Quiz','Test','Activity'];
    const icons=['📖','✍️','✓','📝','🔑','🧠','📋','✦'];
    const descriptions=['Study explanations, key vocabulary, worked examples and recap answers.','Build confidence, one question at a time.','Review the reasoning behind your answers.','Put your learning into practice.','Check your working and learn from each step.','Test your understanding with quick questions.','Bring together what you have learned.','Explore the topic through guided, visual activities.'];
    const esc=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    function inline(value){return esc(value).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');}
    function format(value){
        const lines=String(value||'').split(/\r?\n/).filter(line=>!/^\*\*Board:\*\*/.test(line));
        let html='',inList=false;
        for(const line of lines){
            const text=line.trim().replace(/for Class\s*\./g,'for this class.');
            if(!text){if(inList){html+='</ul>';inList=false;}continue;}
            const bullet=text.match(/^(?:•|[-*])\s+(.+)$/);
            if(bullet){if(!inList){html+='<ul>';inList=true;}html+=`<li>${inline(bullet[1])}</li>`;continue;}
            if(inList){html+='</ul>';inList=false;}
            html+=/^\*\*[^*]+\*\*:?$/.test(text)?`<h4>${inline(text)}</h4>`:`<p>${inline(text)}</p>`;
        }
        return html+(inList?'</ul>':'');
    }
    function render({key,chapter,ti,topic,board,resources,skillsHTML=''}){
        const subject=fullSyllabus[key];
        const resourceNames=board==='olympiad'?resources.map(r=>r.title):names;
        const resourceIcons=board==='olympiad'?resources.map(r=>r.icon):icons;
        const resourceDescriptions=board==='olympiad'?resources.map(r=>r.description):descriptions;
        const grade=(classData[board]||[]).find(c=>c.subjects.some(s=>s.key===key));
        const boardName={igcse:'Cambridge IGCSE',cbse:'CBSE',icse:'ICSE / ISC',state:'State Board',ib:'IB',olympiad:'Olympiad'}[board]||board;
        const id=`topic-${key}-${chapter.no}-${ti}`;
        const illustration=ActivityVisuals.guide({t:topic,c:chapter.title},SubjectActivities.category(key,subject.title)).html;
        return `<div class="topic-workspace" data-workspace-id="${esc(id)}">
            <header class="topic-workspace-hero"><div><div class="topic-workspace-breadcrumb">${esc(boardName)}${grade?` <span>›</span> ${esc(grade.name)}`:''} <span>›</span> ${esc(subject.title)}</div><span class="topic-workspace-eyebrow">Chapter ${esc(chapter.no)} · Topic ${ti+1}</span><h3>${esc(topic)}</h3><p>${esc(chapter.title)}</p></div><div class="topic-workspace-art" aria-hidden="true">${illustration}</div></header>
            <div class="topic-workspace-caption"><strong>Your learning toolkit</strong><span>${resourceNames.length} ways to explore this topic</span></div>
            <div class="topic-resource-tabs" role="tablist" aria-label="Learning resources">${resourceNames.map((name,i)=>`<button type="button" id="${id}-tab-${i}" class="topic-resource-tab" data-resource-index="${i}" role="tab" aria-selected="${i===0}" aria-controls="${id}-panel-${i}" tabindex="${i===0?'0':'-1'}"><span class="topic-resource-icon" aria-hidden="true">${resourceIcons[i]}</span><span><small>${String(i+1).padStart(2,'0')}</small>${name}</span></button>`).join('')}</div>
            ${resources.map((resource,i)=>`<section id="${id}-panel-${i}" class="topic-resource-panel" role="tabpanel" aria-labelledby="${id}-tab-${i}" tabindex="0"${i?' hidden':''}><div class="topic-panel-intro"><span>${esc(resourceNames[i])}</span><p>${esc(resourceDescriptions[i])}</p></div>${renderResourceSection(resource)}${i===1&&skillsHTML?`<details class="topic-extra-skills"><summary>Explore related skills</summary>${skillsHTML}</details>`:''}</section>`).join('')}
            <footer class="topic-workspace-footer"><button type="button" data-topic-step="-1"${ti===0?' disabled':''}>← Previous topic</button><span>Topic ${ti+1} of ${(chapter.topics||[]).length}</span><button type="button" data-topic-step="1"${ti+1>=chapter.topics.length?' disabled':''}>Next topic →</button></footer>
        </div>`;
    }
    function attach(container,{onMove}={}){
        const workspace=container.querySelector('.topic-workspace');if(!workspace)return;
        const tabs=Array.from(workspace.querySelectorAll('[data-resource-index]'));
        const panels=Array.from(workspace.querySelectorAll('.topic-resource-panel'));
        function select(index){
            const previous=tabs.findIndex(t=>t.getAttribute('aria-selected')==='true');
            if(previous===7&&index!==7)TopicActivity.stop();
            tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});
            panels.forEach((panel,i)=>panel.hidden=i!==index);
        }
        tabs.forEach((tab,i)=>{
            tab.addEventListener('click',()=>select(i));
            tab.addEventListener('keydown',event=>{
                const choices={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1};
                if(!(event.key in choices))return;event.preventDefault();const next=choices[event.key];select(next);tabs[next].focus();
            });
        });
        workspace.querySelectorAll('[data-topic-step]').forEach(button=>button.addEventListener('click',()=>{if(onMove&&!button.disabled)onMove(Number(button.dataset.topicStep));}));
    }
    window.TopicWorkspace={render,attach,format,inline,names};
})();
