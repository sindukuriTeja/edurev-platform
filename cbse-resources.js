/* Supplementary exercises use supplied, source-backed notes; they are not NCERT answer keys. */
(function(){
    'use strict';
    function build(topic,chapter,key,index){
        const course=fullSyllabus[key];
        if(window.PhysicalEducation?.matches(key))return PhysicalEducation.resources(topic,chapter,key);
        const facts=[`Book: ${chapter.bookTitle}.`,`Chapter: ${chapter.title}.`,`Selected lesson: ${topic}.`];
        const note=chapter.bookCode?`**${topic}**\n\nCBSE · Class ${course.grade} · ${course.academicYear}\n\n**${chapter.bookTitle}**\n${chapter.bookSection ? chapter.bookSection + " · " : ""}Chapter ${chapter.bookChapterNo}: ${chapter.title}\n\n${chapter.topicCoverage==='whole chapter'?'This book’s contents lists the chapter as one lesson. Open the original chapter to read its explanations and exercises.':'The topics below follow the section or reading titles in the official book contents.'}\n\n**Contents in this chapter**\n${chapter.topics.map(t=>'• '+t).join('\n')}\n\n${chapter.studyNote||''}\n\nThe practice below is supplementary. It is not an official NCERT exercise solution or a complete explanation of the lesson.` : `**${topic}**\n\nCBSE · Class ${course.grade} · ${course.academicYear}\n\n**Learning unit: ${chapter.title}**\n\n${course.coverageNote||chapter.studyNote}\n\n**Study approach**\nIdentify the main ideas in this unit. Explain them in your own words, then use an example, a diagram, a practical task or a worked calculation.\n\nCheck the official syllabus for the detailed subject content, practical work and assessment requirements. The practice and activities here are supplementary study tasks, not an official textbook or answer key.`;
        const resource={topic,textbook:{title:`Textbook: ${chapter.title}`,content:note,pdfUrl:chapter.pdfSource},practiceQuestions:{questions:[]},practiceSolutions:{solutions:null},worksheet:{questions:[]},worksheetSolutions:{solutions:null},quiz:{questions:[]},test:{content:''}};
        // The fallback is explicitly a supplied-note exercise, never fabricated textbook facts.
        InlineSolutions.complete(resource,topic,{...chapter,concepts:facts},key);
        resource.quiz.questions=[{q:`Which book contains the selected lesson “${topic}”?`,opts:[chapter.bookTitle,'A different book','No book is listed','Only an exam paper'],ans:0},{q:'Which chapter are you studying?',opts:[chapter.title,'A different chapter','No chapter is selected','Only the glossary'],ans:0}];
        resource.quiz.label='Reading orientation check · supplementary';
        resource.test.content=`**Independent study task — ${topic}**\n\nThis is a self-review task, not a CBSE sample paper.\n\n1. Study the selected unit using your class materials. Explain one central idea in your own words.\n2. Give an example, drawing, calculation, or short response that illustrates it.\n3. Explain how you checked your response.\n\n**Self-review guide**\nYour response should identify the idea clearly, support it with a relevant example, and explain the check. Responses will vary. This task is not automatically marked.`;
        return resource;
    }
    window.CbseResources={build};
})();
