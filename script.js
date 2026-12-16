// ===== Initialize on DOM Load =====
document.addEventListener('DOMContentLoaded', () => {
    initClassCards();
    initCourseTabs();
    initSearch();
    initMobileMenu();
    initSmoothScroll();
    initScrollAnimation();
});

// ===== Curriculum explorer =====
function initClassCards() { ClassExplorer.init(); }

// ===== Class Modal =====
function openClassModal(classInfo, board) {
    if (classInfo) ClassPage.open(board, classInfo.class);
}

function renderClassPage(classInfo, board) {
    if (!classInfo) return;
    TopicActivity.stop();
    const content = document.getElementById('classModalContent');
    if (!content) return;
    const boardName = {igcse:'Cambridge IGCSE',cbse:'CBSE',icse:'ICSE & ISC',state:'State Boards',olympiad:'Olympiads',ib:'IB World School'}[board] || board;
    const counts = ClassExplorer.stats(classInfo);
    content.setAttribute('data-board', board);
    content.setAttribute('data-class', classInfo.class);
    content.innerHTML = `<nav class="class-page-breadcrumb" aria-label="Breadcrumb"><a href="#schools">← All classes</a><span aria-hidden="true">/</span><span>${boardName}</span><span aria-hidden="true">/</span><span>${classInfo.name}</span></nav><div class="class-modal-header"><span class="class-modal-eyebrow">${boardName}${classInfo.academicYear ? " · " + classInfo.academicYear : ""} · Your learning space</span><h1 id="classPageTitle" tabindex="-1">${classInfo.name}</h1><p>${counts.subjects} subjects · ${counts.chapters} ${['igcse','olympiad','ib'].includes(board)?'units':'chapters'} · One step at a time.</p></div>
        <div class="class-page-layout"><aside class="class-page-subjects"><h2>Your subjects</h2>
        <label class="subject-search-label" for="subjectSearch">Find a subject</label><input id="subjectSearch" class="subject-search" type="search" placeholder="Search subjects" autocomplete="off">
        ${board==='ib'&&classInfo.class>=11?'<label class="subject-search-label" for="subjectGroup">Choose your programme</label><select id="subjectGroup" class="subject-search"><option value="all">DP and CP pathways</option><option value="dp">Diploma Programme (DP)</option><option value="cp">Career-related Programme (CP)</option></select>':board==='olympiad'?'<label class="subject-search-label" for="subjectGroup">Competition pathway</label><select id="subjectGroup" class="subject-search"><option value="all">All competitions</option><option value="sof">SOF Olympiads</option><option value="national">National selection exams</option></select>':board==='igcse'?'<label class="subject-search-label" for="subjectGroup">Subject area</label><select id="subjectGroup" class="subject-search"><option value="all">All subjects</option><option value="languages">Languages</option><option value="science">Sciences and mathematics</option><option value="humanities">Humanities</option><option value="business">Business and economics</option><option value="creative">Creative and practical</option><option value="technical">Computing and technology</option></select>':(board==='cbse'||board==='icse')&&classInfo.class>=11?'<label class="subject-search-label" for="subjectGroup">Explore a stream</label><select id="subjectGroup" class="subject-search"><option value="all">All subjects</option><option value="science">Science</option><option value="commerce">Commerce</option><option value="humanities">Humanities</option><option value="additional">Additional electives</option><option value="skills">Skill subjects</option></select>':''}
        <p class="subject-filter-status" id="subjectFilterStatus" role="status" aria-live="polite">${counts.subjects} subjects</p>
        <div class="subjects-grid">${classInfo.subjects.map(subject => `<button type="button" class="subject-chip" data-subject-key="${subject.key}" data-groups="${(subject.groups||[]).join(" ")}"><span class="s-icon" aria-hidden="true">${subject.icon}</span><span class="s-name">${subject.name}</span></button>`).join('')}</div></aside>
        <div id="subjectSyllabusArea"><div class="explorer-modal-empty"><h4>Every subject starts a new adventure.</h4><p>Choose a subject above to discover its chapters, lesson notes, practice questions, quizzes, and activities.</p></div></div></div>`;
    content.querySelectorAll('.subject-chip').forEach(chip => chip.addEventListener('click', () => ClassPage.selectSubject(chip.dataset.subjectKey)));
    const filterSubjects=()=>{
        const query=document.getElementById('subjectSearch').value.trim().toLocaleLowerCase();
        const group=document.getElementById('subjectGroup')?.value||'all';let visible=0;
        content.querySelectorAll('.subject-chip').forEach(chip=>{
            const matches=chip.textContent.toLocaleLowerCase().includes(query)&&(group==='all'||chip.dataset.groups.split(' ').includes(group));
            chip.hidden=!matches;if(matches)visible++;
        });
        document.getElementById('subjectFilterStatus').textContent=visible?visible+' subjects':'No matching subjects. Try another search or stream.';
    };
    document.getElementById('subjectSearch').addEventListener('input',filterSubjects);
    document.getElementById('subjectGroup')?.addEventListener('change',()=>{filterSubjects();if(board==='ib'){const chips=Array.from(content.querySelectorAll('.subject-chip'));if(!chips.some(c=>c.classList.contains('is-selected')&&!c.hidden)){const first=chips.find(c=>!c.hidden);if(first)ClassPage.selectSubject(first.dataset.subjectKey);}}});
}



function topicPdfBadge(key,chapter,ti){
    if(!['icse','igcse','olympiad'].includes(fullSyllabus[key]?.board)||typeof TextbookReader==='undefined')return '';
    const file=TextbookReader.bookFile(key,chapter,ti);
    return file?`<small class="topic-pdf-label">${file.scope==='sample'?'PDF sample':'Full-text PDF'}</small>`:'';
}
function textbookPdfCoverage(subject){
    if(subject.board==='olympiad'){const n=OlympiadTextbookPdfs.coverage(subject.key);return `<p class="textbook-coverage-note">${n.linked?`${n.linked} of ${n.total} topics have reviewed full-book PDF sections available in this website.`:'No embeddable full-book PDF is matched to this course.'} Open Concept Explanations for book sources, availability and reading options.</p>`;}
    if(!['icse','igcse'].includes(subject.board)||typeof TextbookReader==='undefined')return '';
    let linked=0,total=0;
    for(const chapter of subject.chapters)for(const [ti,topic]of chapter.topics.entries()){total++;if(TextbookReader.bookFile(subject.key,chapter,ti))linked++;}
    return `<p class="textbook-coverage-note">${linked?`${linked} of ${total} topics have verified PDF links. Public sample pages are labelled separately from complete texts.`:'No verified public textbook PDF has been found for this course yet.'}</p>`;
}

function curriculumSummary(subject) {
    if(!subject.academicYear)return '';
    if(subject.board==='ib')return `<aside class="curriculum-note ib-programme-note"><strong>IB ${subject.programme.toUpperCase()} · ${subject.name} · Class ${subject.grade}</strong><p>${TopicWorkspace.inline(subject.coverageNote)}</p><p><strong>Programme age range:</strong> ${IB_CURRICULUM.programmes[subject.programme].ageRange}. Reviewed 16 December 2026. Units are learning overviews, not a prescribed textbook chapter order.</p><div class="curriculum-links"><a href="${subject.syllabusUrl}" target="_blank" rel="noopener noreferrer">Official IB framework / course overview ↗</a>${subject.programme==='cp'?'<a href="https://www.ibo.org/university-admission/latest-curriculum-updates/cp-core-components-updates/" target="_blank" rel="noopener noreferrer">CP core · first assessment 2027 ↗</a>':''}</div></aside>`;
    if(subject.board==='olympiad')return `<aside class="curriculum-note"><strong>${TopicWorkspace.inline(subject.name)} · ${subject.academicYear}</strong><p>${TopicWorkspace.inline(subject.coverageNote)}</p><p><strong>Eligibility:</strong> ${TopicWorkspace.inline(subject.eligibility)}</p>${textbookPdfCoverage(subject)}<div class="curriculum-links"><a href="${subject.syllabusUrl}" target="_blank" rel="noopener noreferrer">Official syllabus ↗</a><a href="${subject.eligibilityUrl||subject.syllabusUrl}" target="_blank" rel="noopener noreferrer">Organiser rules ↗</a></div></aside>`;
    const cisce=subject.board==='icse',igcse=subject.board==='igcse';
    const label=igcse?`Cambridge IGCSE ${subject.subjectCode} · Exams ${subject.examYears} · Class ${subject.grade}`:cisce?`${subject.boardLabel} · ${subject.examYear?'Examination '+subject.examYear:'Framework curriculum'} · Class ${subject.grade}`:`CBSE ${subject.academicYear} · Class ${subject.grade}`;
    const description=igcse?'Official syllabus units and topic outlines. Core / Extended options and optional units follow the linked examination syllabus. Lesson notes and worked practice are supplementary; textbook chapters vary by publisher.':cisce?'Syllabus themes, skills and prescribed reading selections. Practice and lesson notes are original supplementary material.':subject.coverage==='units'?'Curriculum learning units and course requirements. These are not published textbook chapters.':'NCERT reference book contents. Topics follow published contents; chapters without a section list open as a whole lesson.';
    return `<aside class="curriculum-note"><strong>${label}</strong><p>${description}</p><p>${subject.coverageNote?TopicWorkspace.inline(subject.coverageNote):'School choices and assessment requirements follow the official syllabus.'}</p>${textbookPdfCoverage(subject)}<div class="curriculum-links"><a href="${subject.syllabusUrl}" target="_blank" rel="noopener noreferrer">Official syllabus ↗</a>${(subject.codes||[]).map(code=>`<a href="https://ncert.nic.in/textbook/pdf/${code}ps.pdf" target="_blank" rel="noopener noreferrer">${code} · Book contents ↗</a>`).join('')}${(subject.sourceDocuments||[]).map(doc=>`<a href="${doc.url}" target="_blank" rel="noopener noreferrer">${TopicWorkspace.inline(doc.title)} ↗</a>`).join('')}${cisce&&subject.examYear?`<a href="https://cisce.org/regulations-and-syllabus-${subject.grade<=10?'icse':'isc'}-2027/" target="_blank" rel="noopener noreferrer">Appearing in 2027? Use your examination syllabus ↗</a>`:''}</div></aside>`;
}

// ===== Show Subject Syllabus =====
function showSubjectSyllabus(key) {
    document.querySelectorAll('#classModalContent .subject-chip').forEach(chip => chip.classList.toggle('is-selected', chip.dataset.subjectKey === key));
    TopicActivity.stop();
    const area = document.getElementById('subjectSyllabusArea');
    const subject = fullSyllabus[key];
    // Determine board from the modal content's data-board attribute
    const contentEl = document.getElementById('classModalContent');
    const board = (contentEl && contentEl.getAttribute('data-board')) || 'cbse';
    if (!area || !subject) {
        if (area) area.innerHTML = '<p style="text-align:center;color:var(--text-light);padding:20px;">Syllabus data coming soon for this subject.</p>';
        return;
    }

    const chaptersHTML = subject.chapters.map(ch => {
        // Normalize topics to array of strings
        const topics = (ch.topics || []).map(t => (typeof t === 'string' ? t : (t.topic || t.title || '')));
        const topicsHTML = topics.map((t, ti) => `
            <button type="button" class="topic-item" aria-expanded="false" data-key="${key}" data-ch="${ch.no}" data-ti="${ti}">
                <span class="topic-dot">•</span>
                <span class="topic-name">${TopicWorkspace.inline(t)}</span>${topicPdfBadge(key,ch,ti)}
                <span class="topic-toggle" aria-hidden="true">+</span>
            </button>
        `).join('');

        return `
            <div class="chapter-block">
                <button type="button" class="chapter-header" aria-expanded="false" aria-controls="chapter-${key}-${ch.no}" data-ch="${ch.no}">
                    <span class="ch-no">${ch.bookChapterNo||ch.no}</span>
                    <strong>${TopicWorkspace.inline(ch.title)}${board==='olympiad'&&ch.section?`<span class="chapter-book">${TopicWorkspace.inline(ch.section)}</span>`:''}${ch.bookTitle ? `<span class="chapter-book">${TopicWorkspace.inline(ch.bookTitle)}${ch.bookSection ? " · " + ch.bookSection : ""} · ${ch.bookCode ? "Chapter" : "Unit"} ${ch.bookChapterNo}</span>` : ""}</strong>
                    <span class="ch-toggle" aria-hidden="true">▼</span>
                </button>
                <div class="chapter-content" id="chapter-${key}-${ch.no}" hidden>
                ${ch.studyNote ? `<p class="chapter-study-note">${TopicWorkspace.inline(ch.studyNote)}</p>` : ""}<div class="topics-list">${topicsHTML}</div>
                <div class="chapter-body" style="display:none;">
                    <div class="topic-resources" id="res-${key}-${ch.no}"></div>
                </div>
                </div>
            </div>
        `;
    }).join('');

    let grammarHTML = '';
    if (subject.grammarTopics && subject.grammarTopics.length > 0) {
        grammarHTML = `
            <h4 style="font-size:1rem;margin:20px 0 12px;display:flex;align-items:center;gap:8px;">✏️ Grammar Topics</h4>
            <ul style="list-style:none;padding:0;margin:0;">
                ${subject.grammarTopics.map(g => `<li style="padding:6px 0;border-bottom:1px solid var(--border);font-size:0.9rem;color:var(--text);">• ${g}</li>`).join('')}
            </ul>
        `;
    }

    area.innerHTML = `
        <div class="syllabus-preview" style="border:2px solid var(--primary);">
            ${curriculumSummary(subject)}
            <h4 style="font-size:1.1rem;margin-bottom:12px;">📖 ${subject.title} ${subject.coverage==='units'?(subject.unitLabel||'Learning Units'):'Syllabus'}${subject.textbook ? ' (' + subject.textbook + ')' : ''}</h4>
            <p style="font-size:0.85rem;color:var(--text-light);margin-bottom:16px;">${subject.coverage==='units'?'Choose a learning unit':'Click a chapter to expand'}, then click a topic to view its ${board==='olympiad'?12:8} learning resources.</p>
            ${(subject.syllabusAreas||[]).map(section=>`<details class="curriculum-note"><summary>${TopicWorkspace.inline(section.title)}</summary><ul>${section.topics.map(t=>`<li>${TopicWorkspace.inline(t)}</li>`).join("")}</ul><a href="${subject.syllabusUrl}" target="_blank" rel="noopener noreferrer">Read the official requirements ↗</a></details>`).join("")}
            ${chaptersHTML}
            ${grammarHTML}
        </div>
    `;

    // Attach chapter expand handlers
    area.querySelectorAll('.chapter-header').forEach(hdr => {
        hdr.addEventListener('click', () => {
            TopicActivity.stop();
            const body = hdr.nextElementSibling;
            const toggle = hdr.querySelector('.ch-toggle');
            body.hidden = !body.hidden;
            hdr.setAttribute('aria-expanded', String(!body.hidden));
            toggle.textContent = body.hidden ? '▼' : '▲';

        });
    });

    // Attach topic expand handlers
    area.querySelectorAll('.topic-item').forEach(tip => {
        tip.addEventListener('click', () => {
            TopicActivity.stop();
            const key = tip.getAttribute('data-key');
            const chNo = tip.getAttribute('data-ch');
            const ti = parseInt(tip.getAttribute('data-ti'));
            const resArea = document.getElementById('res-' + key + '-' + chNo);
            const subject = fullSyllabus[key];
            const chapter = subject.chapters.find(ch => String(ch.no) === String(chNo));
            const item = chapter.topics[ti];
            const topicStr = typeof item === 'string' ? item : (item.topic || item.title || '');
            const thisToggle = tip.querySelector('.topic-toggle');

            // If THIS topic is already open (toggle shows −), close it
            if (thisToggle && thisToggle.textContent === '−') {
                resArea.style.display = 'none';
                thisToggle.textContent = '+';
                tip.setAttribute('aria-expanded', 'false');
                return;
            }

            resArea.parentElement.style.display = 'block';

            // Collapse other topics in same chapter
            resArea.parentElement.querySelectorAll('.topic-resources').forEach(r => { r.style.display = 'none'; });
            tip.parentElement.querySelectorAll('.topic-toggle').forEach(t => { if (t !== thisToggle) t.textContent = '+'; });

            resArea.innerHTML = generateTopicResourceHTML(key, chapter, ti, topicStr, ti, board);
            TopicActivity.attach(resArea, {key, chapter, topic: topicStr, topicIndex: ti, board});
            if(board==='olympiad')OlympiadResources.attach(resArea);
            TopicWorkspace.attach(resArea, {onMove: step => {
                const next = ti + step;
                const destination = tip.parentElement.querySelector('[data-ti="' + next + '"]');
                if (destination) { destination.click(); destination.focus(); }
            }});
            resArea.style.display = 'block';
            thisToggle.textContent = '−';
            tip.parentElement.querySelectorAll('.topic-item').forEach(item => item.setAttribute('aria-expanded', String(item === tip)));

            // Attach quiz handlers
            resArea.querySelectorAll('.quiz-q').forEach(qq => {
                const correctAns = parseInt(qq.getAttribute('data-ans'));
                qq.querySelectorAll('.quiz-opt').forEach(opt => {
                    opt.addEventListener('click', () => {
                        const chosen = parseInt(opt.getAttribute('data-oi'));
                        qq.querySelectorAll('.quiz-opt').forEach(o => o.classList.remove('correct', 'wrong'));
                        if (chosen === correctAns) {
                            opt.classList.add('correct');
                        } else {
                            opt.classList.add('wrong');
                            qq.querySelector('.quiz-opt[data-oi="' + correctAns + '"]').classList.add('correct');
                        }
                        const ansDiv = qq.querySelector('.quiz-answer');
                        if (ansDiv) ansDiv.style.display = 'block';
                    });
                });
            });

            // Attach skill map handlers (toggle + quiz)
            attachSkillHandlers(resArea);
        });
    });
}

// ===== Attach Skill Map Event Handlers =====
function attachSkillHandlers(container) {
    // Toggle skill quiz visibility
    container.querySelectorAll('.skill-quiz-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const skillId = btn.getAttribute('data-skill-id');
            const body = document.getElementById('skill-quiz-' + skillId);
            if (body) {
                const isOpen = body.style.display === 'block';
                body.style.display = isOpen ? 'none' : 'block';
                btn.textContent = isOpen ? '🧠 Practice Questions' : '🧠 Hide Practice Questions';
            }
        });
    });

    // Skill quiz answer checking
    container.querySelectorAll('.skill-quiz-q').forEach(qq => {
        const correctAns = parseInt(qq.getAttribute('data-ans'));
        qq.querySelectorAll('.skill-quiz-opt').forEach(opt => {
            opt.addEventListener('click', () => {
                const chosen = parseInt(opt.getAttribute('data-oi'));
                qq.querySelectorAll('.skill-quiz-opt').forEach(o => o.classList.remove('correct', 'wrong'));
                if (chosen === correctAns) {
                    opt.classList.add('correct');
                } else {
                    opt.classList.add('wrong');
                    qq.querySelector('.skill-quiz-opt[data-oi="' + correctAns + '"]').classList.add('correct');
                }
                const ansDiv = qq.querySelector('.skill-quiz-answer');
                if (ansDiv) ansDiv.style.display = 'block';
            });
        });
    });
}

// ===== Generate Topic Resource HTML =====
function generateTopicResourceHTML(key, chapter, ti, topicStr, topicIndex, board) {
    if(board==='olympiad')return TopicWorkspace.render({key,chapter,ti,topic:topicStr,board,resources:OlympiadResources.sections(key,chapter,ti,topicStr)});
    const resources = generateTopicResources(topicStr, chapter, key, topicIndex);
    const resList = [
        { icon: '📚', title: 'Textbook', type: 'text', content: resources.textbook.content, diagramHTML: resources.lessonNotes?.diagramHTML||'', pdfUrl: resources.textbook.pdfUrl || null, source: PdfViewer.resolve({subjectKey: key, chNo: chapter.no, ti, pdfUrl: resources.textbook.pdfUrl}), cls: 'res-textbook' },
        { icon: '✍️', title: 'Practice Questions', type: 'list', items: resources.practiceQuestions.questions, cls: 'res-practice' },
        { icon: '✅', title: 'Practice Question Solutions', type: 'list', items: resources.practiceSolutions.solutions, questions: resources.practiceQuestions.questions, answerLabel: resources.practiceSolutions.answerLabel, cls: 'res-sol' },
        { icon: '📝', title: 'Worksheets', type: 'list', items: resources.worksheet.questions, cls: 'res-worksheet' },
        { icon: '🔑', title: 'Worksheet Solutions', type: 'list', items: resources.worksheetSolutions.solutions, questions: resources.worksheet.questions, answerLabel: resources.worksheetSolutions.answerLabel, cls: 'res-wsol' },
        { icon: '🧠', title: 'Quiz', type: 'quiz', items: resources.quiz.questions, caption: resources.quiz.label, cls: 'res-quiz' },
        { icon: '📄', title: 'Test', type: 'text', content: resources.test.content, cls: 'res-test' },
        { icon: '🎯', title: 'Activity', type: 'activity', cls: 'res-activity' }
    ];

    // Get IXL-style skills for this topic from the skill map
    const skills = (typeof getSkillsForTopic === 'function') ? getSkillsForTopic(board, key, chapter.no, ti) : [];
    const skillsHTML = skills.length > 0 ? renderSkillSection(skills, board, key, chapter.no, ti) : '';

    return TopicWorkspace.render({key, chapter, ti, topic: topicStr, board, resources: resList, skillsHTML});
}

// ===== Render IXL-Style Skill Section =====
function renderSkillSection(skills, board, subjectKey, chNo, ti) {
    if (!skills || !skills.length) return '';
    let html = `<div class="skill-map-section">
        <h5 class="res-title">🎯 Skill Map (Adaptive Learning)</h5>
        <p class="skill-map-intro">Master each skill to unlock the next. Skills are linked to prerequisites for a personalized learning path.</p>`;

    skills.forEach(skill => {
        const prereqNames = (skill.prerequisites || []).map(pid => {
            const ps = (typeof getSkillById === 'function') ? getSkillById(pid) : null;
            return ps ? ps.name : pid;
        });
        const learningPath = (typeof getLearningPath === 'function') ? getLearningPath(skill.id) : [];
        const pathNames = learningPath.map(s => s.name);

        html += `<div class="skill-card" data-skill-id="${skill.id}">
            <div class="skill-header">
                <span class="skill-badge">${skill.id}</span>
                <span class="skill-name">${skill.name}</span>
            </div>
            <div class="skill-concepts">
                <strong>Concepts:</strong> ${skill.concepts.map(c => `<span class="skill-concept-tag">${c}</span>`).join(' ')}
            </div>
            ${prereqNames.length ? `<div class="skill-prereq"><strong>Prerequisites:</strong> ${prereqNames.join(' → ')}</div>` : '<div class="skill-prereq skill-prereq-none">✅ No prerequisites — start here!</div>'}
            ${pathNames.length > 1 ? `<div class="skill-path"><strong>Learning Path:</strong> ${pathNames.join(' → ')}</div>` : ''}
            <div class="skill-questions">
                <button class="skill-quiz-toggle" data-skill-id="${skill.id}">🧠 Practice Questions (${(skill.questions?.easy?.length||0)+(skill.questions?.medium?.length||0)+(skill.questions?.hard?.length||0)})</button>
                <div class="skill-quiz-body" id="skill-quiz-${skill.id}" style="display:none;">
                    ${renderSkillQuestions(skill)}
                </div>
            </div>
        </div>`;
    });

    html += `</div>`;
    return html;
}

// ===== Render Questions for a Skill (easy/medium/hard) =====
function renderSkillQuestions(skill) {
    const q = skill.questions || {};
    let html = '';
    ['easy', 'medium', 'hard'].forEach(level => {
        const items = q[level] || [];
        if (!items.length) return;
        const label = level === 'easy' ? '🟢 Easy' : level === 'medium' ? '🟡 Medium' : '🔴 Hard';
        html += `<div class="skill-level">
            <h6 class="skill-level-title">${label} (${items.length})</h6>
            <div class="skill-quiz-list">
                ${items.map((item, i) => `
                    <div class="skill-quiz-q" data-ans="${item.ans}">
                        <p class="skill-quiz-qtext"><strong>${level === 'easy' ? 'E' : level === 'medium' ? 'M' : 'H'}${i + 1}.</strong> ${item.q}</p>
                        <div class="skill-quiz-opts">
                            ${item.opts.map((o, oi) => `<button class="skill-quiz-opt" data-oi="${oi}">${String.fromCharCode(65 + oi)}. ${TopicWorkspace.inline(o)}</button>`).join('')}
                        </div>
                        <div class="skill-quiz-answer" style="display:none;">✓ Correct: ${String.fromCharCode(65 + item.ans)}. ${item.opts[item.ans]}</div>
                    </div>
                `).join('')}
            </div>
        </div>`;
    });
    return html || '<p>No practice questions available for this skill yet.</p>';
}

function renderResourceSection(r) {
    if(r.type==='olympiad')return OlympiadResources.render(r);
    if (r.cls === 'res-sol' || r.cls === 'res-wsol') {
        return `<div class="resource-section ${r.cls}"><div class="solution-cards">${r.items.map((answer,i) => `<article class="solution-card"><div class="solution-question"><span>QUESTION ${i+1}</span>${TopicWorkspace.inline(r.questions[i])}</div><div class="solution-answer"><span>${TopicWorkspace.inline(r.answerLabel || 'Answer and explanation')}</span>${TopicWorkspace.format(answer)}</div></article>`).join('')}</div></div>`;
    }

    if (r.type === 'activity') {
        return `<div class="resource-section res-activity">
            <h5 class="res-title">🎯 8. Activity</h5>
            <p class="topic-activity-intro">Practise this topic with a visual guide, examples, and progress tracking.</p>
            <button type="button" class="practice-submit topic-activity-toggle" aria-expanded="false">Start activity</button>
            <div class="topic-activity-player" hidden></div>
        </div>`;
    }

    if (r.type === 'text') {
        // For Textbook resource: show topic-wise content + PDF link (opens in internal viewer)
        if (r.cls === 'res-textbook') {
            const pdfBtn = PdfViewer.resourceButton(r);
            return `
                <div class="resource-section ${r.cls}">
                    <h5 class="res-title">${r.icon} ${r.title}</h5>
                    ${r.diagramHTML||''}<div class="res-content">${TopicWorkspace.format(r.content)}</div>
                    ${pdfBtn}
                </div>
            `;
        }
        // For other text resources (e.g., Test): show content + optional PDF
        const pdfBtn = r.pdfUrl
            ? `<a href="${r.pdfUrl}" target="_blank" rel="noopener noreferrer" class="pdf-download-btn">📖 Download/Open Textbook PDF</a>`
            : '';
        return `
            <div class="resource-section ${r.cls}">
                <h5 class="res-title">${r.icon} ${r.title}</h5>
                <div class="res-content">${TopicWorkspace.format(r.content)}</div>
                ${pdfBtn}
            </div>
        `;
    }
    if (r.type === 'list') {
        return `
            <div class="resource-section ${r.cls}">
                <h5 class="res-title">${r.icon} ${r.title}</h5>
                <ol class="res-list">
                    ${r.items.map((it, i) => `<li><span class="q-num">${i + 1}.</span> ${TopicWorkspace.inline(it)}</li>`).join('')}
                </ol>
            </div>
        `;
    }
    if (r.type === 'quiz') {
        return `
            <div class="resource-section ${r.cls}">
                <h5 class="res-title">${r.icon} ${r.title}</h5>
                ${r.caption ? `<p class="textbook-source-note">${TopicWorkspace.inline(r.caption)}</p>` : ""}<div class="quiz-list">
                    ${r.items.map((q, i) => `
                        <div class="quiz-q" data-ans="${q.ans}">
                            <p class="quiz-qtext"><strong>Q${i + 1}.</strong> ${TopicWorkspace.inline(q.q)}</p>
                            <div class="quiz-opts">
                                ${q.opts.map((o, oi) => `<button class="quiz-opt" data-oi="${oi}">${String.fromCharCode(65 + oi)}. ${o}</button>`).join('')}
                            </div>
                            <div class="quiz-answer" style="display:none;">✓ Correct answer: ${String.fromCharCode(65 + q.ans)}. ${q.opts[q.ans]}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
    return '';
}

// ===== Popular Courses =====
function initCourseTabs() {
    const container = document.getElementById('popularCourses');
    if (!container) return;

    function render(filter) {
        const filtered = filter === 'all' ? popularCourses : popularCourses.filter(c => c.type === filter);
        container.innerHTML = filtered.map(c => `
            <div class="popular-card">
                <div class="popular-thumb ${c.thumb}">${c.icon}</div>
                <div class="popular-body">
                    <h4>${c.title}</h4>
                    <p>${c.desc}</p>
                    <div class="popular-meta">
                        <span>📚 ${c.lessons} lessons</span>
                        <span class="popular-badge badge-${c.badge}">${c.badge === 'free' ? 'Free' : 'Premium'}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    render('all');

    document.querySelectorAll('.course-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.course-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            render(tab.getAttribute('data-filter'));
        });
    });
}

// ===== Search =====
function initSearch() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        ClassExplorer.setQuery(query);
        // Search exam tags
        document.querySelectorAll('.exam-tag').forEach(tag => {
            if (query === '' || tag.textContent.toLowerCase().includes(query)) {
                tag.style.display = 'inline-block';
            } else {
                tag.style.display = 'none';
            }
        });
    });
}

// ===== Modals =====
function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(id) {
    if (id === 'classModal') TopicActivity.stop();
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// ===== Textbook viewer =====
function openPdfViewer(url, title, alternatives) { PdfViewer.open(url, title, alternatives); }
function closePdfViewer() {
    if (document.getElementById('pdfViewerModal').classList.contains('reader-mode')) TextbookReader.close();
    else PdfViewer.close();
}

// Close modals on Escape (existing handler closes all .modal.active including pdfViewerModal)
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (document.getElementById('pdfViewerModal').classList.contains('active')) {
            closePdfViewer();
            return;
        }
        TopicActivity.stop();
        document.querySelectorAll('.modal.active').forEach(m => {
            m.classList.remove('active');
        });
        document.body.style.overflow = '';
    }
});

// ===== Mobile Menu =====
function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const menu = document.getElementById('mobileMenu');
    if (btn && menu) {
        btn.addEventListener('click', () => {
            menu.classList.toggle('active');
        });
        menu.querySelectorAll('a').forEach(a => {
            a.addEventListener('click', () => menu.classList.remove('active'));
        });
    }
}

// ===== Smooth Scroll =====
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#' || href.startsWith('#learn/')) return;
            e.preventDefault();
            if (ClassPage.isActive()) { ClassPage.navigateHome(href); return; }
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
                this.classList.add('active');
            }
        });
    });
}

// ===== Scroll Animation =====
function initScrollAnimation() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.05 });

    document.querySelectorAll('.section, .stat-card, .feature-card, .exam-category, .testimonial-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(el);
    });
}
