/* Eighth learning resource: practise the selected topic in its syllabus modal. */
(function () {
    'use strict';
    let activeHost = null;
    const normalise = value => String(value || '').trim().toLowerCase();
    function stop() {
        if (activeHost) ActivityPractice.stop();
    }
    function resolveLesson({key, chapter, topic, topicIndex, board}) {
        const subject = typeof ACTIVITY !== 'undefined' ? (ACTIVITY[board] || {})[key] : null;
        const matching = subject && subject.tp.find(lesson => normalise(lesson.t) === normalise(topic) && normalise(lesson.c) === normalise(chapter.title));
        if (matching) return {lesson:matching, type:subject.ty};
        return SubjectActivities.build({key, chapter, topic, topicIndex, board});
    }
    function attach(container, topicContext) {
        const button = container.querySelector('.topic-activity-toggle');
        const host = container.querySelector('.topic-activity-player');
        if (!button || !host) return;
        host.id = `topic-activity-${topicContext.key}-${topicContext.chapter.no}-${topicContext.topicIndex}`;
        button.setAttribute('aria-controls', host.id);
        button.addEventListener('click', () => {
            if (!host.hidden) { stop(); return; }
            const {lesson,type} = resolveLesson(topicContext);
            ActivityPractice.mount(host,lesson,type,{
                onStart() {
                    activeHost = host;
                    host.hidden = false;
                    button.textContent = 'Close activity';
                    button.setAttribute('aria-expanded','true');
                },
                onStop() {
                    activeHost = null;
                    host.hidden = true;
                    button.textContent = 'Start activity';
                    button.setAttribute('aria-expanded','false');
                }
            });
            host.scrollIntoView({behavior:'smooth',block:'start'});
        });
    }
    window.TopicActivity = {attach, stop, resolveLesson};
})();
