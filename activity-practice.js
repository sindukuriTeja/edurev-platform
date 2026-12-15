/* Focused practice player for the existing Activity curriculum. */
(function () {
    'use strict';
    let timer = null;
    let activeContainer = null;
    let activeOptions = null;
    const escape = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const speaker = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3zm13-3a8 8 0 0 1 0 12m3-15a12 12 0 0 1 0 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    function stop() {
        clearInterval(timer);
        timer = null;
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        if (activeContainer) activeContainer.innerHTML = '';
        const cleanup = activeOptions && activeOptions.onStop;
        activeContainer = null;
        activeOptions = null;
        if (cleanup) cleanup();
    }
    function makeQuestions(lesson, subjectType) {
        // Generate marked visual practice only for explicitly named counting skills.
        if (subjectType === 'math' && /^(skip[- ]?counting|counting\s+\d)/i.test(lesson.t)) {
            const skip = /^skip/i.test(lesson.t);
            const namedStep = lesson.t.match(/(?:by|in)\s+(10|[1-9])s?\b/i);
            const step = skip ? (namedStep ? Number(namedStep[1]) : 5) : 1;
            const bound = lesson.t.match(/(\d+)\s*(?:to|-)\s*(\d+)/i);
            const min = bound ? Number(bound[1]) : 1;
            const max = Math.min(bound ? Number(bound[2]) : 20, 999);
            return Array.from({length:10}, (_, i) => {
                const groups = skip ? 2 + i % 4 : min + (i + 4) % Math.max(1, max - min + 1);
                const answer = groups * step;
                const blocks = !skip && answer > 30;
                return {q: blocks ? 'Count the number represented by the base-ten blocks.' : skip ? `Count the carrots by ${step}s.` : 'Count the carrots.', prompt: blocks ? 'What number do the blocks represent?' : 'How many carrots are there?', answer, groups, step, blocks,
                    explanation: blocks ? `${Math.floor(answer / 100)} hundreds, ${Math.floor(answer / 10) % 10} tens, and ${answer % 10} ones make ${answer}.` : skip ? `${Array.from({length:groups}, (_, j) => (j + 1) * step).join(', ')}. There are ${groups} groups of ${step}, so there are ${answer} carrots.` : `Count each carrot once. There are ${answer} carrots.`};
            });
        }
        return (lesson.p && lesson.p.length ? lesson.p : [{q:`Explain what you learned about ${lesson.t}.`}]).map(p => ({q:p.q, answer: p.answer != null ? p.answer : p.a, explanation:p.explanation || '', options:p.options,stage:p.stage,review:p.review}));
    }
    function carrot() {
        return '<svg class="practice-carrot" viewBox="0 0 64 100" aria-hidden="true"><path d="M31 30C14 9 20 2 27 12l7 17C33 2 44 0 41 16l-4 15C51 8 60 18 43 33" fill="#49b842" stroke="#238d36" stroke-width="2.5"/><path d="M19 34Q31 25 45 36Q51 48 23 94Q15 99 14 87L13 48Q13 39 19 34Z" fill="#ff962e" stroke="#e57020" stroke-width="2.5"/><path d="m17 48 12 5m-12 11 9 3m-8 12 6 2m8-43 10 4" stroke="#e57020" stroke-width="2.5" stroke-linecap="round"/></svg>';
    }
    function mount(container, lesson, subjectType, options = {}) {
        stop();
        activeContainer = container;
        activeOptions = options;
        if (options.onStart) options.onStart();
        const questions = makeQuestions(lesson, subjectType);
        let index = 0, answered = 0, correct = 0, graded = 0, submitted = false, completed = false;
        const responses = [];
        const started = Date.now();
        container.innerHTML = `<div class="practice-shell"><div class="practice-main">
            <div class="practice-tools"><button type="button" class="practice-example-toggle" aria-expanded="false" aria-controls="practiceExample">☼ Learn with an example</button></div>
            <div id="practiceExample" class="practice-example" hidden></div>
            <form id="practiceForm" novalidate><p class="practice-stage" id="practiceStage"></p><div class="practice-question-line"><button class="practice-audio" type="button" aria-label="Read question aloud">${speaker}</button><h4 id="practiceQuestion"></h4></div>
            <div id="practiceVisual" class="practice-visual"></div>
            <div id="practicePromptLine" class="practice-question-line"><button class="practice-audio" type="button" aria-label="Read answer prompt aloud">${speaker}</button><label id="practicePrompt" for="practiceAnswer"></label></div>
            <div class="practice-response" id="practiceResponse"></div>
            <p id="practiceFeedback" class="practice-feedback" role="status" aria-live="polite"></p>
            <button class="practice-submit" type="submit">Submit</button></form>
            <details class="practice-work" id="practiceWork" hidden><summary>Your earlier work</summary><ol id="practiceResponses"></ol></details>
            <div class="practice-scratch"><button type="button" class="practice-scratch-toggle" aria-expanded="false" aria-controls="practiceScratch">✎ <span>Scratchpad</span></button><div id="practiceScratch" hidden><label for="practiceNotes">Work it out here</label><textarea id="practiceNotes" rows="3" placeholder="Your working notes…"></textarea></div></div>
            </div><aside class="practice-stats" aria-label="Practice progress"><div class="practice-stat"><h4>Questions<br>answered</h4><p id="practiceAnswered">0</p></div><div class="practice-stat practice-time"><h4>Time<br>elapsed</h4><div id="practiceTimer" role="timer" aria-label="Time elapsed">00:00:00</div><small>HR &nbsp; MIN &nbsp; SEC</small></div><div class="practice-stat practice-score"><h4>Practice score<small>out of 100</small></h4><p id="practiceScore">—</p></div></aside></div>`;
        const find = selector => container.querySelector(selector);
        const form = find('#practiceForm');
        const feedback = find('#practiceFeedback');
        const submit = find('.practice-submit');
        const example = find('#practiceExample');
        function clock() {
            const seconds = Math.floor((Date.now() - started) / 1000);
            find('#practiceTimer').textContent = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
        }
        timer = setInterval(clock, 1000);
        function render() {
            const q = questions[index];
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
            submitted = false;
            find('#practiceQuestion').textContent = q.q;
            find('#practiceStage').textContent = q.stage ? `${lesson.activityName || 'Activity'} · ${q.stage} · ${index + 1} / ${questions.length}` : '';
            find('#practicePrompt').textContent = q.prompt || 'Your answer';
            const visual = find('#practiceVisual');
            visual.hidden = false;
            const illustration = q.blocks ? ActivityVisuals.baseTen(q.answer) : !q.groups ? ActivityVisuals.guide(lesson, subjectType) : null;
            visual.innerHTML = illustration ? illustration.html : `<div class="practice-counting-picture" role="img" aria-label="${escape(`${q.groups} groups of ${q.step} carrots`)}">${Array.from({length:q.groups}, () => `<div class="practice-carrot-group">${Array.from({length:q.step}, carrot).join('')}</div>`).join('')}</div>`;
            visual.dataset.visualKind = illustration ? illustration.kind : 'carrots';
            const isNumber = typeof q.answer === 'number';
            find('#practiceResponse').innerHTML = q.options ? `<select id="practiceAnswer" aria-describedby="practiceFeedback"><option value="">${lesson.lang==='hi-IN'?'शब्द चुनिए…':'Choose an answer…'}</option>${q.options.map(option=>`<option value="${escape(option)}">${escape(option)}</option>`).join('')}</select>` : isNumber ? '<input id="practiceAnswer" class="practice-number" type="text" inputmode="decimal" autocomplete="off" aria-describedby="practiceFeedback">' : '<textarea id="practiceAnswer" rows="4" placeholder="Type your answer here…" aria-describedby="practiceFeedback"></textarea>';
            feedback.textContent = '';
            feedback.className = 'practice-feedback';
            submit.textContent = 'Submit';
            find('#practiceNotes').value = '';
            example.hidden = true;
            find('.practice-example-toggle').setAttribute('aria-expanded', 'false');
            // A different counting example keeps the current answer hidden.
            example.innerHTML = q.blocks ? '<strong>Try an example</strong><p>2 hundreds, 3 tens, and 4 ones represent 200 + 30 + 4 = 234.</p>' : q.groups ? `<strong>Try an example</strong><p>${q.step === 1 ? 'If you see 3 carrots, count 1, 2, 3. There are 3 carrots.' : `For 3 groups of ${q.step} carrots, count ${q.step}, ${q.step * 2}, ${q.step * 3}. There are ${q.step * 3} carrots.`}</p>` : `<strong>Learn with an example</strong><p>${escape(lesson.co)}</p>${(lesson.e || []).map(ex => `<p>${escape(ex.q)}</p><ol>${(ex.steps || []).map(s => `<li>${escape(s)}</li>`).join('')}</ol>${ex.a ? `<p>${escape(ex.a)}</p>` : ''}`).join('')}`;
        }
        find('.practice-example-toggle').addEventListener('click', function () { example.hidden = !example.hidden; this.setAttribute('aria-expanded', String(!example.hidden)); });
        find('.practice-scratch-toggle').addEventListener('click', function () { const notes = find('#practiceScratch'); notes.hidden = !notes.hidden; this.setAttribute('aria-expanded', String(!notes.hidden)); if (!notes.hidden) find('#practiceNotes').focus(); });
        findAllAudio();
        function findAllAudio() {
            container.querySelectorAll('.practice-audio').forEach(button => {
                button.addEventListener('click', () => {
                    if (!('speechSynthesis' in window)) { feedback.textContent = 'Read-aloud is not supported by this browser.'; return; }
                    window.speechSynthesis.cancel();
                    const q = questions[index];
                    const utterance = new SpeechSynthesisUtterance(button.getAttribute('aria-label').includes('prompt') ? (q.prompt || 'Your answer') : q.q);
                    utterance.lang = lesson.lang || 'en-IN';
                    window.speechSynthesis.speak(utterance);
                });
            });
        }
        form.addEventListener('submit', event => {
            event.preventDefault();
            if (completed) return;
            if (submitted) {
                if (index + 1 === questions.length) {
                    clearInterval(timer);
                    completed = true;
                    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                    form.innerHTML = `<div class="practice-complete"><span>✓</span><h4>Practice complete!</h4><p>You answered ${answered} question${answered === 1 ? '' : 's'}.</p><p>${graded ? `${correct} of ${graded} checked answers were correct.` : 'Your written responses were not automatically graded.'}</p><button class="practice-submit" type="button" id="practiceRestart">Practise again</button></div>`;
                    find('#practiceRestart').addEventListener('click', () => mount(container, lesson, subjectType, options));
                    return;
                }
                index++;
                render();
                find('#practiceAnswer').focus();
                return;
            }
            const input = find('#practiceAnswer');
            const value = input.value.trim();
            if (!value || (typeof questions[index].answer === 'number' && (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) || !Number.isFinite(Number(value))))) {
                feedback.textContent = value ? 'Please enter a valid number.' : 'Enter an answer before submitting.';
                input.focus();
                return;
            }
            const q = questions[index];
            answered++;
            if (q.answer != null) {
                graded++;
                const right = typeof q.answer === 'number' ? Number(value) === q.answer : value.toLowerCase() === String(q.answer).trim().toLowerCase();
                if (right) correct++;
                feedback.classList.add(right ? 'is-correct' : 'is-incorrect');
                feedback.textContent = right ? '✓ Correct! Well done.' : `Let’s learn from this. The answer is ${q.answer}. ${q.explanation}`;
            } else {
                feedback.textContent = q.review ? `Response submitted. Self-review: ${q.review.join(' • ')} Written work is not automatically graded.` : 'Response submitted for this session. Compare your work with the example; this written answer is not automatically graded.';
            }
            input.readOnly = true;
            if (q.options) input.disabled = true;
            responses.push({q:q.q,value});
            find('#practiceWork').hidden = false;
            find('#practiceResponses').innerHTML = responses.map(response=>`<li><strong>${escape(response.q)}</strong><p>${escape(response.value)}</p></li>`).join('');
            submitted = true;
            find('#practiceAnswered').textContent = answered;
            find('#practiceScore').textContent = graded ? Math.round(correct / graded * 100) : '—';
            submit.textContent = index + 1 < questions.length ? 'Next question →' : 'Finish practice';
        });
        render();
    }
    window.ActivityPractice = {mount, stop};
})();
