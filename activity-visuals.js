/* Local SVG learning aids. No image downloads or third-party asset URLs. */
(function () {
    'use strict';
    const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const text = (x, y, value, size = 18, fill = '#244b60') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${size}" fill="${fill}">${esc(value)}</text>`;
    const rect = (x, y, w, h, fill = '#bdeaf6', radius = 9) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="#479bb5" stroke-width="2"/>`;
    const line = (x, y, x2, y2, color = '#479bb5') => `<path d="M${x} ${y}L${x2} ${y2}" fill="none" stroke="${color}" stroke-width="3"/>`;
    const dot = (x, y, fill = '#ffb548', r = 11) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#cc8628" stroke-width="1.5"/>`;
    function frame(label, content, caption, kind) {
        return {kind, label, html:`<figure class="activity-illustration"><svg viewBox="0 0 600 245" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg"><rect width="600" height="245" rx="16" fill="#f3fbfd"/>${content}</svg><figcaption>${esc(caption)}</figcaption></figure>`};
    }
    function baseTen(value) {
        const hundreds = Math.floor(value / 100), tens = Math.floor(value / 10) % 10, ones = value % 10;
        let content = '';
        [hundreds, tens, ones].forEach((n, col) => {
            const x = 20 + col * 195;
            content += rect(x, 16, 180, 210, '#ffffff');
            content += text(x + 90, 45, ['Hundreds', 'Tens', 'Ones'][col], 17);
            for (let i = 0; i < n; i++) {
                const px = x + 22 + (i % 3) * 49, py = 66 + Math.floor(i / 3) * 46;
                if (col === 0) {
                    content += rect(px, py, 33, 33, '#bee8a4', 1);
                    for (let j = 1; j < 5; j++) content += line(px + j * 6.6, py, px + j * 6.6, py + 33, '#78b567') + line(px, py + j * 6.6, px + 33, py + j * 6.6, '#78b567');
                } else if (col === 1) {
                    content += rect(px + 9, py, 12, 34, '#8edbf1', 1);
                    for (let j = 1; j < 10; j++) content += line(px + 9, py + j * 3.4, px + 21, py + j * 3.4, '#479bb5');
                } else content += rect(px + 6, py + 8, 20, 20, '#ffd28b', 2);
            }
        });
        return frame('Base-ten blocks. Each green square represents one hundred, each blue rod ten, and each orange cube one.', content, 'Count the blocks: a green square = 100, a blue rod = 10, an orange cube = 1.', 'base-ten');
    }
    function guide(lesson, subjectType) {
        const pe=subjectType==='wellbeing'&&window.PhysicalEducation?.visual(lesson);if(pe)return pe;
        const title = lesson.t || 'Learning activity';
        const key = `${title} ${lesson.c || ''}`.toLowerCase();
        let s = '';
        const workflow = (labels,caption,kind) => {
            let content = '';
            labels.forEach((label,i)=>{
                const x=25+i*195;
                content+=rect(x,74,160,85,['#c1e7f1','#d4eab8','#ffe0ad'][i])+text(x+80,124,label,18);
                if(i<2)content+=line(x+166,116,x+187,116)+`<path d="M${x+180} 109l7 7-7 7" fill="none" stroke="#479bb5" stroke-width="3"/>`;
            });
            return frame(labels.join(' → '),content,caption,kind);
        };
        if (subjectType === 'science') {
            if (/plant|photosynth|leaf|nutrition in plants/.test(key)) {
                s='<path d="M300 204v-95" fill="none" stroke="#69a34f" stroke-width="8"/><path d="M300 143Q170 132 195 62q100 4 105 81M300 166q110-8 112-82-94 1-112 82" fill="#b2df91" stroke="#69a34f" stroke-width="3"/><circle cx="100" cy="55" r="24" fill="#ffcf6c"/>'+text(100,102,'Sunlight',16)+text(475,66,'Leaves',18)+line(440,76,390,106)+text(105,205,'Water',18)+line(150,199,273,199);
                return frame('A plant with leaves, sunlight, and water labelled.',s,'Reference plant: connect each labelled part or resource to a chapter idea.','science-plant');
            }
            if (/electric|circuit|current|voltage/.test(key)) {
                s='<path d="M120 120V55h360v140H120v-55" fill="none" stroke="#4a9bb5" stroke-width="4"/><path d="M91 120h58m-45 20h32" stroke="#395d70" stroke-width="5"/><circle cx="300" cy="55" r="28" fill="#ffe5a2" stroke="#ca9c43" stroke-width="3"/><path d="M282 37l36 36m0-36-36 36" stroke="#ca9c43" stroke-width="3"/>'+text(300,115,'Lamp',18)+text(83,172,'Cell',18)+text(300,229,'Closed circuit',20);
                return frame('A cell connected to a lamp in a closed circuit.',s,'Reference circuit: trace the complete path from one cell terminal to the other.','science-circuit');
            }
            return workflow(['Observation','Evidence','Explanation'],'Investigation guide: distinguish what you notice from what you can explain.','science-inquiry');
        }
        if (subjectType === 'computer') return workflow(['Input','Process','Output'],'Problem-solving guide: identify the input, the processing steps, and the expected result.','computer-flow');
        if (subjectType === 'social') return workflow(['Source','Context','Interpretation'],'Evidence guide: ask who created a source, when and where, and what it can tell you.','social-evidence');
        if (subjectType === 'research') return workflow(['Question','Evidence','Reflection'],'Inquiry guide: ask a focused question, examine evidence, and reflect on your conclusion.','inquiry');
        if (subjectType === 'wellbeing') return workflow(['Listen','Include','Support'],'Teamwork guide: listen to different needs and plan how everyone can participate.','wellbeing');
        if (subjectType === 'hindi') return workflow(['शब्द','वाक्य','अभिव्यक्ति'],'भाषा अभ्यास: शब्द चुनिए, पूरा वाक्य बनाइए और अपना विचार व्यक्त कीजिए।','hindi-language');
        if (subjectType === 'finance') {
            s=rect(75,25,450,190,'#ffffff');
            [['Illustrative cash record','Amount'],['Cash received','₹100'],['Cash paid','₹40'],['Cash remaining','₹60']].forEach(([label,value],i)=>{
                s+=text(250,61+i*43,label,17)+text(463,61+i*43,value,18);
                if(i<3)s+=line(90,75+i*43,510,75+i*43,'#c5e2e9');
            });
            return frame('Illustrative cash record: 100 rupees received, 40 paid, 60 remaining.',s,'Reference example with fictional figures: track changes and check the closing amount.','finance-ledger');
        }
        if (subjectType === 'arts') {
            s='<ellipse cx="300" cy="120" rx="170" ry="92" fill="#fff0d4" stroke="#d8b17b" stroke-width="3"/><ellipse cx="380" cy="150" rx="32" ry="23" fill="#f3fbfd"/>';
            [['#f37a74',190,100],['#ffcf65',265,65],['#a3ce7a',345,65],['#74c8e3',405,105],['#bd9ce3',245,165]].forEach(([color,x,y])=>s+=dot(x,y,color,22));
            return frame('An artist’s palette with five different colours.',s,'Creative guide: choose colours, materials, or techniques that support your intended message.','arts-palette');
        }
        if (subjectType === 'math') {
            if (/3d|solids|sphere|cube|cylinder|cone|faces, edges|surface area|volume/.test(key)) {
                s = `<circle cx="105" cy="103" r="48" fill="#a8e3f5" stroke="#439bb8" stroke-width="3"/><ellipse cx="105" cy="103" rx="48" ry="15" fill="none" stroke="#439bb8" stroke-dasharray="5 4"/>${text(105,190,'Sphere')}`;
                s += '<path d="M220 68l40-24 65 27v76l-40 26-65-28z" fill="#ffce81" stroke="#cc9140" stroke-width="3"/><path d="M220 68l65 26 40-23M285 94v79" fill="none" stroke="#cc9140" stroke-width="3"/>' + text(273,207,'Cube');
                s += '<path d="M403 73v79c0 28 100 28 100 0V73" fill="#c2e5ac" stroke="#76aa59" stroke-width="3"/><ellipse cx="453" cy="73" rx="50" ry="17" fill="#e1f4d4" stroke="#76aa59" stroke-width="3"/>' + text(453,207,'Cylinder');
                return frame('A sphere, cube, and cylinder with their names.',s,'Reference shapes: look at their curved surfaces, flat faces, edges, and vertices.','solids');
            }
            if (/shape|circle|triangle|sides|corners|geometry|congruen|similarity|symmetry|perimeter|area/.test(key) && !/curve|integr/.test(key)) {
                s = `<circle cx="85" cy="100" r="43" fill="#b8e4f8" stroke="#389dcb" stroke-width="3"/>${rect(190,57,87,87,'#bde7a6')}`;
                s += '<path d="M345 144l52-88 52 88z" fill="#ffd397" stroke="#d69b43" stroke-width="3"/>' + rect(490,69,88,65,'#e5caf6');
                ['Circle','Square','Triangle','Rectangle'].forEach((v,i)=>s+=text([85,234,397,534][i],190,v,16));
                return frame('A circle, square, triangle and rectangle, labelled.',s,'Reference shapes: compare their sides and corners.','shapes');
            }
            if (/fraction|decimal|rational/.test(key)) {
                for (let i=0;i<4;i++) s += rect(65+i*115,65,110,75,i<3?'#80d5ed':'#ffffff',2);
                s += text(295,185,'3 of 4 equal parts = ¾ = 0.75',24);
                return frame('Four equal parts, three shaded. Three quarters equals 0.75.',s,'Reference example: the whole is divided into four equal parts.','fractions');
            }
            if (/clock|time|duration|o'clock/.test(key)) {
                s = '<circle cx="185" cy="120" r="93" fill="#fff" stroke="#47a6c5" stroke-width="5"/>';
                for(let i=1;i<=12;i++) { const a=(i*30-90)*Math.PI/180; s+=text(185+Math.cos(a)*75,127+Math.sin(a)*75,i,17); }
                s += line(185,120,185,60,'#365d72')+line(185,120,235,120,'#f38a3a')+dot(185,120,'#365d72',5)+text(425,113,'3:00',38)+text(425,151,'Three o’clock',20);
                return frame('Clock showing three o’clock: minute hand on 12, hour hand on 3.',s,'Reference example: the long hand shows minutes; the short hand shows hours.','clock');
            }
            if (/calendar|days|months|weeks|seasons/.test(key)) {
                const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
                days.forEach((d,i)=>s+=text(65+i*78,45,d,17));
                for(let i=0;i<21;i++) s+=rect(35+(i%7)*78,63+Math.floor(i/7)*50,60,40,i===9?'#ffd18d':'#ffffff',5)+text(65+(i%7)*78,90+Math.floor(i/7)*50,i+1,17);
                return frame('Sample calendar with seven days in each week.',s,'Reference calendar: move across the row for the next day and down a row for the next week.','calendar');
            }
            if (/graph|data|chart|pictograph|tally|mean|median|mode|statistics|range/.test(key)) {
                s = line(90,190,525,190)+line(90,190,90,35);
                [3,5,2,4].forEach((v,i)=>s+=rect(125+i*95,190-v*27,52,v*27,['#92d7ef','#b4e399','#ffc77f','#d9bcf2'][i],2)+text(151+i*95,180-v*27,v,18)+text(151+i*95,218,['A','B','C','D'][i],18));
                return frame('Bar chart with categories A, B, C, D and values 3, 5, 2, 4.',s,'Reference data: compare the heights of the bars and their values.','chart');
            }
            if (/angle|trigono|height and distance|pythagoras/.test(key)) {
                s = '<path d="M110 185h310L420 45z" fill="#dff3fa" stroke="#459ebd" stroke-width="4"/><path d="M397 185v-23h23" fill="none" stroke="#459ebd" stroke-width="3"/><path d="M165 185a55 55 0 0 0-5-23" fill="none" stroke="#ec963e" stroke-width="4"/>' + text(270,216,'Adjacent',18)+text(484,120,'Opposite',18)+text(244,92,'Hypotenuse',18)+text(187,171,'θ',21);
                return frame('Right triangle labelled adjacent, opposite, hypotenuse and angle theta.',s,'Reference triangle: identify each side relative to the marked angle.','angles');
            }
            if (/probability|chance|random|bayes|binomial|permutation|combination/.test(key)) {
                s = rect(65,50,135,135,'#ffffff',18);
                [[98,85],[166,85],[132,118],[98,151],[166,151]].forEach(([x,y])=>s+=dot(x,y,'#49a8cb',8));
                s+=text(385,95,'Possible outcomes',22)+text(385,140,'1, 2, 3, 4, 5, 6',25)+text(385,180,'P(rolling a 5) = 1/6',20);
                return frame('A fair die showing five. Six equally likely outcomes; probability of five is one sixth.',s,'Reference example: one favourable outcome out of six equally likely outcomes.','probability');
            }
            if (/money|coin|shopping|bill|budget|interest|profit|loss|tax|percent|ratio|proportion/.test(key)) {
                for(let i=0;i<3;i++) s+=`<circle cx="${125+i*170}" cy="103" r="48" fill="#ffe0a0" stroke="#d4a442" stroke-width="3"/>`+text(125+i*170,113,['₹1','₹2','₹5'][i],27);
                s+=text(295,204,'₹1 + ₹2 + ₹5 = ₹8',25);
                return frame('One-rupee, two-rupee and five-rupee coin illustrations total eight rupees.',s,'Reference example: add the values to find the total amount.','money');
            }
            if (/place value|tens|ones|hundred|expanded form|large numbers/.test(key)) return baseTen(234);
            if (/length|measure|long|short|capacity|weight|heavy|light|tall|small|conversion/.test(key)) {
                s=rect(50,110,500,65,'#ffe3ab',3);
                for(let i=0;i<=10;i++)s+=line(65+i*47,110,65+i*47,i%5===0?140:129,'#a37c39')+text(65+i*47,160,i,16);
                s+=rect(65,52,235,25,'#9cdeef',3)+text(180,40,'5 cm',20);
                return frame('Ruler from zero to ten centimetres with a bar measuring five centimetres.',s,'Reference example: measure from the zero mark, then read the endpoint.','measurement');
            }
            if (/matrix|matrices|determinant/.test(key)) {
                s='<path d="M160 45h-20v140h20m280-140h20v140h-20" fill="none" stroke="#459ebd" stroke-width="4"/>';
                [[220,90,'a'],[375,90,'b'],[220,155,'c'],[375,155,'d']].forEach(([x,y,v])=>s+=text(x,y,v,33));
                s+=text(300,224,'2 rows × 2 columns',21);
                return frame('A two by two matrix with entries a, b, c, d.',s,'Reference matrix: identify each entry by its row and column.','matrix');
            }
            if (/function|curve|integr|different|derivative|continuity|coordinate|graphical|polynomial|quadratic|linear|vector|line and plane/.test(key)) {
                s=line(70,190,535,190)+line(300,220,300,25)+text(545,196,'x')+text(300,20,'y');
                s+='<path d="M130 45Q300 335 470 45" fill="none" stroke="#43aac6" stroke-width="4"/>'+text(470,95,'y = x²',21);
                return frame('Coordinate axes with the upward-opening parabola y equals x squared. The vertex is at the origin.',s,'Reference graph: the shape of y = x².','graph');
            }
            if (/multipli|tables|product|division|dividing/.test(key)) {
                for(let r=0;r<3;r++) for(let c=0;c<4;c++)s+=dot(205+c*58,58+r*52,'#ffbe63',16);
                s+=text(295,222,'3 rows × 4 objects = 12',24);
                return frame('Twelve counters arranged in three rows of four.',s,'Reference array: use equal rows for multiplication and division.','array');
            }
            if (/add|subtract|taking away|integer|number|count|before|after|order|compar|pattern|sequence|progression|exponent|power|logarithm/.test(key)) {
                s=line(55,125,550,125);
                for(let i=0;i<=10;i++)s+=line(65+i*47,115,65+i*47,136)+text(65+i*47,165,i,18);
                s+='<path d="M159 104Q230 15 300 104" fill="none" stroke="#eb9439" stroke-width="4"/><path d="M287 98l13 6-2-14" fill="none" stroke="#eb9439" stroke-width="4"/>'+text(230,56,'+3',23)+text(295,220,'2 + 3 = 5',24);
                return frame('Number line from zero to ten with a jump from two to five labelled plus three.',s,'Reference example: move right to add and left to subtract.','number-line');
            }
        }
        // English guides use the topic first and chapter context for broad titles.
        if (subjectType === 'english') {
            if (/animal|bird|farm|nest|ants|fable/.test(key)) {
                s='<ellipse cx="300" cy="130" rx="90" ry="57" fill="#9bd9ee"/><circle cx="354" cy="82" r="38" fill="#9bd9ee"/><circle cx="364" cy="73" r="5" fill="#315a70"/><path d="M389 84l30 12-30 10" fill="#ffbe61"/><path d="M233 124q47-50 88 15-50 26-88-15" fill="#63b4d4"/><path d="M215 121l-54-28 20 60z" fill="#63b4d4"/>'+line(290,180,280,211)+line(327,180,337,211)+text(100,65,'bird',25)+text(495,170,'wing',22)+line(450,162,327,136);
                return frame('A labelled bird with its wing indicated.',s,'Picture vocabulary: describe the bird and its features using your own words.','bird');
            }
            if (/body|family|relationship|character|biograph|speaking|my country|birthday/.test(key)) {
                [160,300,440].forEach((x,i)=>{s+=`<circle cx="${x}" cy="72" r="28" fill="#ffd7b2"/>`+rect(x-33,108,66,69,['#85cfe9','#c8dfa5','#e1b9ec'][i],18)+line(x-16,178,x-20,213)+line(x+16,178,x+20,213);});
                s+=text(300,29,'People and their stories',22);
                return frame('Three illustrated people for describing characters, family members, or speakers.',s,'Picture prompt: describe a person, their actions, or their relationships.','people');
            }
            if (/fruit|vegetable|food|healthy|table manners/.test(key)) {
                s='<path d="M145 75c-65-30-75 83-16 104 18 8 23-4 36 0 57 6 76-132 5-103z" fill="#ee756c"/><path d="M155 77q0-35 25-44" fill="none" stroke="#698d42" stroke-width="8"/><ellipse cx="192" cy="45" rx="24" ry="12" fill="#98c867"/><path d="M350 86q30-20 60 0l-36 117z" fill="#ffae4c"/><path d="M378 89l-19-48m20 48 18-51m-17 51 2-58" fill="none" stroke="#72b969" stroke-width="9"/>'+text(155,224,'apple',21)+text(378,224,'carrot',21);
                return frame('An apple and carrot, each labelled.',s,'Picture vocabulary: name and describe the food in complete sentences.','food');
            }
            if (/transport|vehicle|traffic|school|technology/.test(key)) {
                s=rect(120,67,330,110,'#ffda7d',15);
                for(let i=0;i<4;i++)s+=rect(146+i*70,87,50,40,'#c6edfa',4);
                s+='<circle cx="195" cy="180" r="26" fill="#496675"/><circle cx="382" cy="180" r="26" fill="#496675"/>'+text(300,225,'school bus',23);
                return frame('Illustration of a school bus with windows and wheels.',s,'Picture prompt: describe a journey, a vehicle, or a day at school.','transport');
            }
            if (/sea|beach|water|environment|nature|space|science|earth/.test(key)) {
                s='<circle cx="470" cy="58" r="28" fill="#ffd16f"/><path d="M0 160q60-35 120 0t120 0 120 0 120 0 120 0v85H0z" fill="#9adbe9"/><path d="M0 187q60-35 120 0t120 0 120 0 120 0 120 0" fill="none" stroke="#4bacca" stroke-width="4"/><path d="M200 140l-50-75-50 75z" fill="#b6dea5"/>'+text(300,60,'Observe • Describe • Explain',21);
                return frame('A nature scene with sunshine, water and a green hillside.',s,'Picture prompt: observe the scene and describe what you notice.','nature');
            }
            if (/poem|poetry|rhyme|singing/.test(key)) {
                s=rect(100,40,400,165,'#ffffff');
                ['The sun is bright,','The sky is light.','We read and play,','Throughout the day.'].forEach((v,i)=>s+=text(300,77+i*34,v,23));
                return frame('Four short rhyming lines: bright and light, play and day.',s,'Reference verse: listen for the rhyming sounds at the ends of the lines.','poem');
            }
            if (/grammar|noun|verb|adjective|sentence|tense|pronoun|adverb|preposition/.test(key)) {
                [['The cat', 'Who?', '#fbe0a6'],['is sleeping', 'What happens?', '#b7e3ee'],['on the mat.', 'Where?', '#d4eab9']].forEach(([v,label,color],i)=>s+=rect(20+i*195,65,178,80,color)+text(109+i*195,112,v,20)+text(109+i*195,183,label,17));
                return frame('The sentence The cat is sleeping on the mat, divided into who, what happens, and where.',s,'Reference sentence: connect a subject, an action, and supporting details.','sentence');
            }
            s='<path d="M300 65Q190 20 85 67v130q115-43 215 0 100-43 215 0V67Q410 20 300 65Z" fill="#fff" stroke="#5aa9c1" stroke-width="4"/>'+line(300,65,300,197);
            for(let i=0;i<4;i++)s+=line(115,89+i*24,260,84+i*24,'#b0d5e1')+line(340,84+i*24,485,89+i*24,'#b0d5e1');
            return frame(`An open book for ${title}.`,s,'Reading guide: look for key words, characters, events, and supporting details.','reading');
        }
        // Keep specialised topics visible without inventing an unrelated example.
        const words = title.split(/[,;]|\s+-\s+/).map(v=>v.trim()).filter(Boolean).slice(0,3);
        s=text(300,38,'Explore the key ideas',23);
        words.forEach((word,i)=>{
            const x=25+i*190;
            s+=rect(x,75,170,100,['#bee8f4','#d7ebba','#ffe0af'][i]);
            const chunks=word.match(/.{1,18}(?:\s|$)|.{1,18}/g)||[word];
            chunks.slice(0,4).forEach((v,j)=>s+=text(x+85,100+j*20,v.trim(),15));
        });
        s+=text(300,218,'Connect an idea → explain it → give an example',18);
        return frame(`Concept map for ${title}.`,s,'Visual study guide: connect each idea to an explanation and an example.','concept-map');
    }
    window.ActivityVisuals = {guide, baseTen};
})();
