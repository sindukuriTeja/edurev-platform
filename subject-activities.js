/* Guided subject activities built from the selected topic and syllabus concepts. */
(function () {
    'use strict';
    const profiles = {
        science: {name:'Science explorer', stages:['Observe and ask','Build an explanation','Apply your learning'], prompts:[
            'Write one observation and one question about “{topic}”. Keep what you observe separate from what you predict.',
            'Draw a labelled model in your notebook for “{topic}”. Describe two parts and how they connect. Use the scratchpad to explain your model.',
            'Suggest a safe paper model, data comparison, or classroom demonstration for “{topic}”. State what evidence would support your explanation.'
        ], review:['I distinguished an observation from a prediction.','I connected my explanation to a chapter concept.','I explained what evidence I would look for.']},
        social: {name:'Social studies investigator', stages:['Connect to context','Look for evidence','Consider another perspective'], prompts:[
            'For “{topic}”, identify the people, place, or period involved. Explain one connection to the chapter “{chapter}”.',
            'Choose a statement about “{topic}” from your textbook. What source or evidence supports it? Explain what that source can and cannot tell you.',
            'Explain how two people or groups might experience “{topic}” differently. Support your comparison with a chapter idea rather than a guess.'
        ], review:['I included relevant context.','I identified a source or supporting evidence.','I considered more than one perspective.']},
        computer: {name:'Digital problem solver', stages:['Define the task','Plan the process','Test and improve'], prompts:[
            'Describe a task involving “{topic}”. Identify what information goes in and what result should come out.',
            'Write numbered instructions or pseudocode for your “{topic}” task. Make each step specific enough for another student to follow.',
            'Choose a normal input and an unusual input for your plan. Predict the results, then explain one improvement you would make.'
        ], review:['I named the input and expected output.','My steps have a clear order.','I considered a test case and an improvement.']},
        finance: {name:'Business case workshop', stages:['Create a mini case','Explain your decision','Check the outcome'], prompts:[
            'Create a fictional shop or organisation where “{topic}” matters. State the problem and label any figures you invent as assumptions.',
            'Use a chapter idea to suggest a decision for your “{topic}” case. Show your reasoning and any calculation or accounting entry that applies.',
            'Change one assumption in your case. Explain how the result changes and identify one limitation of your decision.'
        ], review:['I separated assumptions from given facts.','I used a relevant concept or calculation.','I checked how a changed assumption affects the result.']},
        hindi: {name:'हिन्दी भाषा गतिविधि', stages:['शब्द खोज','वाक्य रचना','अपनी अभिव्यक्ति'], prompts:[
            '“{topic}” से जुड़े तीन शब्द लिखिए और हर शब्द का अर्थ बताइए।',
            '“{topic}” पर अपने शब्दों में दो पूरे वाक्य लिखिए। वर्तनी और विराम चिह्न जाँचिए।',
            '“{chapter}” से जुड़ा एक छोटा संवाद या अनुच्छेद लिखिए। उसमें “{topic}” का विचार स्पष्ट कीजिए।'
        ], review:['मैंने विषय से जुड़े शब्द चुने हैं।','मैंने पूरे वाक्य लिखे हैं।','मैंने वर्तनी और विराम चिह्न जाँचे हैं।']},
        arts: {name:'Creative studio', stages:['Explore an idea','Make a plan','Reflect on your choices'], prompts:[
            'Choose a mood, theme, or message for a piece about “{topic}”. Describe what you want your audience to notice.',
            'Plan a drawing, performance, composition, or design about “{topic}”. Describe the materials or techniques you would use and why.',
            'Describe your draft or sketch. Explain one creative choice and one change that would communicate your idea more clearly.'
        ], review:['I stated an intention.','I connected a technique to that intention.','I identified a specific improvement.']},
        wellbeing: {name:'Wellbeing and teamwork lab', stages:['Consider a situation','Make a plan','Reflect and adapt'], prompts:[
            'Invent a classroom or team situation connected to “{topic}”. Explain the needs of the people involved without using private details.',
            'Suggest an inclusive, practical response to your “{topic}” situation. Describe how people can participate and support each other.',
            'Explain how you would know whether your plan helped. Suggest one adjustment if a participant needed a different approach.'
        ], review:['I considered different needs.','I proposed an inclusive plan.','I included a way to reflect and adapt.']},
        english: {name:'Language workshop', stages:['Notice the language','Write and practise','Revise your work'], prompts:[
            'Find two words or expressions related to “{topic}”. Explain their meanings in the context of “{chapter}”.',
            'Write a short passage, dialogue, or set of example sentences using “{topic}”. Make the meaning clear to another reader.',
            'Revise your response. Explain one change you made to vocabulary, sentence structure, or punctuation and how it improves the writing.'
        ], review:['I used language in context.','I wrote complete, clear sentences.','I explained a revision.']},
        math: {name:'Maths reasoning lab', stages:['Represent the idea','Solve and explain','Check another case'], prompts:[
            'Create a small example of “{topic}”. State the information given and what you want to find.',
            'Solve your example using a chapter method. Show each step and explain why the method applies.',
            'Check your result using another method or a simple test case. Explain whether your approach works for a different example.'
        ], review:['I stated the given information.','I explained my steps.','I checked the result.']},
        research: {name:'Inquiry workshop', stages:['Ask a question','Build an argument','Reflect on limitations'], prompts:[
            'Write a focused question about “{topic}” that connects to “{chapter}”. Explain why it is worth investigating.',
            'Outline a possible answer and identify evidence you would need. Distinguish a supported claim from your own interpretation.',
            'Consider a counterargument or missing piece of evidence. Explain how it could change your conclusion.'
        ], review:['I asked a focused question.','I distinguished evidence from interpretation.','I considered a limitation or counterargument.']}
    };
    function category(key, title) {
        const s = `${key} ${title}`.toLowerCase();
        if (/hindi/.test(s)) return 'hindi';
        if (/account|economic|business|bizmgmt|entrepreneur/.test(s)) return 'finance';
        if (/computer|compapp|compsci|technology|design|informatics|artificial intelligence|_ai_|_it_|data science|web applications|\bico\d*/.test(s)) return 'computer';
        if (/pspe|physical|home science|health education|personal, social/.test(s)) return 'wellbeing';
        if (/political|legal studies|sociology/.test(s)) return 'social';
        if (/science|physics|chemistry|biology|\bevs\d*|environmental|world around us|\biso\d*/.test(s) && !/social science/.test(s)) return 'science';
        if (/social|histor|civic|geograph|societ|\bigko\d*/.test(s)) return 'social';
        if (/\bart\b|_art_|arts|music|drama/.test(s)) return 'arts';
        if (/english|englang|englit|language|sanskrit|\bieo\d*/.test(s)) return 'english';
        if (/math|\bimo\d*/.test(s)) return 'math';
        return 'research';
    }
    const stopwords = new Set('a an the and or is are of to in on for with from by as at be it its this that their our have has can do does not into us'.split(' '));
    function terms(sentence) {
        return [...new Set((sentence.match(/[\p{L}\p{M}][\p{L}\p{M}-]*/gu)||[]).filter(word=>word.length>=4 && !stopwords.has(word.toLowerCase())))];
    }
    function build({key, chapter, topic, topicIndex = 0}) {
        if(fullSyllabus[key]?.board==='ib')return IbResources.activity({key,chapter,topic,topicIndex});
        if(fullSyllabus[key]?.board && ['icse','igcse'].includes(fullSyllabus[key].board))return CisceResources.activity({key,chapter,topic,topicIndex});
        if(window.PhysicalEducation?.matches(key))return PhysicalEducation.activity({key,chapter,topic,topicIndex});
        const subject = typeof fullSyllabus !== 'undefined' ? fullSyllabus[key] : null;
        const type = category(key, subject && subject.title || '');
        const profile = profiles[type];
        const concepts = (chapter.concepts || []).filter(x=>typeof x==='string' && x.trim());
        const fill = text => {
            const filled = text.replace(/\{topic\}/g,()=>topic).replace(/\{chapter\}/g,()=>chapter.title);
            return filled.includes(topic) ? filled : `${topic} — ${filled}`;
        };
        const questions = [{q:fill(profile.prompts[0]),stage:profile.stages[0],review:profile.review}];
        // Retrieval checks use the existing syllabus wording, with answer keys derived
        // from that same sentence rather than invented factual alternatives.
        const pool = [...new Set(concepts.flatMap(terms))];
        const checks = [];
        for (const [i,concept] of concepts.entries()) {
            const words = terms(concept);
            if (!words.length || pool.length<3) continue;
            const answer = words[(topicIndex+i)%words.length];
            const alternatives = pool.filter(x=>x.toLowerCase()!==answer.toLowerCase()).slice(0,3);
            if (alternatives.length<2) continue;
            const options = [answer,...alternatives];
            const shift = (topicIndex+i+1)%options.length;
            options.push(...options.splice(0,shift));
            const blank = concept.replace(answer,'_____');
            checks.push({q:type==='hindi'?`पाठ के विचार को पूरा करने वाला शब्द चुनिए: ${blank}`:`Complete this chapter idea using the word bank: ${blank}`,prompt:type==='hindi'?'सही शब्द चुनिए':'Choose the missing word',stage:type==='hindi'?'शब्द जाँच':'Chapter recall',options,answer,explanation:concept});
            if(checks.length===2)break;
        }
        questions.push(...checks);
        questions.push({q:fill(profile.prompts[1]),stage:profile.stages[1],review:profile.review},{q:fill(profile.prompts[2]),stage:profile.stages[2],review:profile.review});
        return {type,lesson:{t:topic,c:chapter.title,co:concepts.join('. '),lang:type==='hindi'?'hi-IN':'en-IN',activityName:profile.name,
            e:[{q:type==='hindi'?'विचार और काम करने का तरीका':'Ideas and a way to work',steps:concepts.length?concepts:profile.review}],p:questions}};
    }
    window.SubjectActivities = {build, category};
})();
