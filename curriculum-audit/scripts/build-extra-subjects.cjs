/* Extend the core catalogue without changing other boards or core book mappings. */
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../..'),dir=path.join(root,'curriculum-audit');
const read=f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'));
const books=read('reviewed-books.json'),by=Object.fromEntries(books.map(b=>[b.code,b]));
const official=read('extra-official-links.json');
const list=s=>s.split('|').map(x=>x.trim());
const overrides={
cebu1:list('Objects in Art|Plants in Art|Animals in Art|People Around Us|Festivals, Occasions, and Celebrations|Our National Anthem|Feel the Rhythm — ta ka ta ki Ta|Travel Around|Musical Instruments|Celebratory Notes|Let us Dance|Dance for Joy|I Play and Dance|Dance with Nature|Explore|Imagine|Let’s Create|Look Around|Activities|Integrating All Art Forms'),
debu1:list('Arrangements of Objects|Textures in Nature|Aqua World|People in Action|Explore!|Imagine|Let’s Create|Look Around|Sing and Play|Making Music|Songs and Stories|Think, Feel, Create|Sounds and Instruments|My Body in Dance|My Dance Tells Stories|Creating My Dance|Emotion and Expression in Dance|Dances Around Me'),
eebu1:list('Objects on the Move|Peeping Out of the Window|Picturing Stories|Imaginary Beings|Spreading the Message|Create a Scene|Stitch it for a Story|Time, Team, Technique|View and Review|Sing and Play|Music Around Me|Sounds and Instruments|Building Blocks|Ideas and Inspiration|My Everyday Activities in Modes of Dance|Dancing with Rhythm and Tempos|Dances of My Nation|My Dance Expresses Emotions and Narrates Stories|My Dance and Your Dance'),
deky1:list('Basic Motor Movements|Our Games|Yoga'),eeky1:list('Basic Motor Movements|Our Games|Yoga'),
feky1:list('Importance of Physical Education and Well-being|Motor Fitness|Fundamental Skills of Kho-Kho|Fundamental Skills of Handball|Yoga'),
geky1:list('Foundational Basis of Physical Education and Well-being|Physical and Motor Fitness|Fundamental Skills of Sports — Badminton|Fundamental Skills of Sports — Football|Fundamental Skills of Sports — Kabaddi|Yoga'),
heky1:list('Foundations of Physical Education and Well-being|Physical and Motor Fitness|Fundamental Skills of Sports — Athletics|Fundamental Skills of Sports — Table Tennis|Fundamental Skills of Sports — Volleyball|Yoga'),
iehp1:list('Evolution of Physical Education and Well-being|Science and Sports|Olympism|Sports for All|Sports|Yoga for Holistic Health and Personal Excellence'),
fekb1:list('School Kitchen Garden|Biodiversity Register|Maker Skills|Animation and Games|School Museum|Cooking without Fire'),
gekb1:list('Plant Nursery|School Habitat Garden|Tie and Dye|AI Assistant|Storytime with Puppets|Family Health Handbook|Planning for Kaushal Mela'),
hekb1:list('Hydroponics: Growing Plants without Soil|Feeding and Caring for Farm Animals|Working with Wood and Bamboo|Home Automation|Water Audit for Water Management|Creating Advertisements|Planning for Kaushal Mela'),
iekv1:list('Work with Life Forms|Rooftop Gardening|Precision Farming|Additional Vocations — Life Forms|Work with Machines and Materials|Construction|Apparel|Additional Vocations — Machines and Materials|Work in Human Services|Healthcare|Tourism|Additional Vocations — Human Services'),
jehp1:list('Physical Education: Relation with Other Subjects|Effects of Physical Activities on Human Body|Growth and Development during Adolescence|Individual Games and Sports I|Individual Games and Sports II|Team Games and Sports I|Team Games and Sports II|Yoga for Healthy Living|Dietary Considerations and Food Quality|Safety Measures for Healthy Living|Healthy Community Living|Social Health|Agencies and Awards Promoting Health, Sports and Yoga'),
kehs1:list('Writing and City Life|An Empire Across Three Continents|Nomadic Empires|The Three Orders|Changing Cultural Traditions|Displacing Indigenous Peoples|Paths to Modernisation'),
lehs1:list('Bricks, Beads and Bones|Kings, Farmers and Towns|Kinship, Caste and Class|Thinkers, Beliefs and Buildings'),
lehs2:list('Through the Eyes of Travellers|Bhakti-Sufi Traditions|An Imperial Capital: Vijayanagara|Peasants, Zamindars and the State'),
lehs3:list('Colonialism and the Countryside|Rebels and the Raj|Mahatma Gandhi and the Nationalist Movement|Framing the Constitution'),
kegy3:list('Introduction to Maps|Map Scale|Latitude, Longitude and Time|Map Projections|Topographical Maps|Introduction to Remote Sensing'),
legy1:list('Human Geography: Nature and Scope|The World Population: Distribution, Density and Growth|Human Development|Primary Activities|Secondary Activities|Tertiary and Quaternary Activities|Transport and Communication|International Trade'),
legy2:list('Population: Distribution, Density, Growth and Composition|Human Settlements|Land Resources and Agriculture|Water Resources|Mineral and Energy Resources|Planning and Sustainable Development in Indian Context|Transport and Communication|International Trade|Geographical Perspective on Selected Issues and Problems'),
legy3:list('Data — Its Source and Compilation|Data Processing|Graphical Representation of Data|Spatial Information Technology'),
keps1:list('Political Theory: An Introduction|Freedom|Equality|Social Justice|Rights|Citizenship|Nationalism|Secularism'),
keps2:list('Constitution: Why and How?|Rights in the Indian Constitution|Election and Representation|Executive|Legislature|Judiciary|Federalism|Local Governments|Constitution as a Living Document|The Philosophy of the Constitution'),
kesy2:list('Social Structure, Stratification and Social Processes in Society|Social Change and Social Order in Rural and Urban Society|Environment and Society|Introducing Western Sociologists|Indian Sociologists'),
lesy1:list('Introducing Indian Society|The Demographic Structure of the Indian Society|Social Institutions: Continuity and Change|The Market as a Social Institution|Patterns of Social Inequality and Exclusion|The Challenges of Cultural Diversity|Suggestions for Project Work'),
lesy2:list('Structural Change|Cultural Change|The Constitution and Social Change|Change and Development in Rural Society|Change and Development in Industrial Society|Globalisation and Social Change|Mass Media and Communications|Social Movements'),
keip1:list('Computer System|Emerging Trends|Brief Overview of Python|Working with Lists and Dictionaries|Understanding Data|Introduction to NumPy|Database Concepts|Introduction to Structured Query Language (SQL)'),
kehe1:list('Introduction — HEFS: Evolution of the Discipline and its Relevance to Quality of Life|Understanding the Self|Food, Nutrition, Health and Fitness|Management of Resources|Fabrics Around Us|Media and Communication Technology|Concerns and Needs in Diverse Contexts'),
// Part II is catalogued as four PDFs; verify its actual contents before offering original files.
lehe1:list('Work, Livelihood and Career|Clinical Nutrition and Dietetics|Public Nutrition and Health|Food Processing and Technology|Food Quality and Food Safety|Early Childhood Care and Education|Management of Support Services, Institutions and Programmes for Children, Youth and Elderly'),
lehe2:list('Design for Fabric and Apparel|Fashion Design and Merchandising|Care and Maintenance of Fabrics in Institutions|Hospitality Management|Consumer Education and Protection|Development Communication and Journalism|Corporate Communication and Public Relations')
};
const courses=[];
function syllabus(name,grade){return official.find(x=>x.title===name&&(grade>=11?x.url.includes('SecPart2'):grade===9?x.url.includes('IX_'):!x.url.includes('IX_')&&x.url.includes('SecPart1')))?.url||'https://cbseacademic.nic.in/curriculum_2027.html';}
function add(grade,name,slug,icon,groups,codes=[],units=[],note='',source){
 const c={grade,name,title:name,slug,key:`cbse_${slug}_${grade}`,icon,groups,academicYear:'2026–27',curriculumEdition:codes.length?'NCERT reference book contents':'CBSE curriculum and school learning units',codes,syllabusUrl:source||syllabus(name,grade),textbook:codes.map(code=>by[code].title.trim()).join(' · '),coverage:codes.length?'book':'units',coverageNote:note,syllabusAreas:[],chapters:[]};
 for(const code of codes){const b=by[code];let entries=overrides[code]?.map((title,i)=>({title,sourceNo:i+1,topics:[]}))||b.chapters; if(entries.length!==b.count)throw Error(code+': contents count '+entries.length+' != '+b.count);for(const [i,ch] of entries.entries()){const title=ch.title.replace(/[.'’]{3,}/g,'').replace(/[\x00-\x1F]/g,'').replace(/\s+/g,' ').trim();if(!title||/^Self-Assessment$/.test(title))throw Error('Unreviewed '+code);c.chapters.push({no:c.chapters.length+1,title,bookTitle:b.title.trim(),bookCode:code,bookChapterNo:ch.sourceNo||i+1,pdfIndex:i+1,pdfSource:`https://ncert.nic.in/textbook/pdf/${code}${String(i+1).padStart(2,'0')}.pdf`,contentsSource:b.pdfSource,topics:[title],topicCoverage:'whole chapter',concepts:[],studyNote:/^(gekb1|hekb1)$/.test(code)&&i===6?'Planning section for the Kaushal Mela. Schools select projects using the official guidance.':undefined});}}
 for(const title of units)c.chapters.push({no:c.chapters.length+1,title,bookTitle:codes.length?c.textbook:'Learning units',bookChapterNo:c.chapters.length+1,topics:[title],topicCoverage:'curriculum unit',concepts:[],studyNote:note||'Curriculum learning unit. The official syllabus defines assessed content and practical requirements; this is not an NCERT textbook chapter.'});
 courses.push(c);return c;
}
for(let g=1;g<=5;g++){
 add(g,'Art','art','🎨',['arts'],g>=3?[['cebu1'],['debu1'],['eebu1']][g-3]:[],g<3?list('Drawing and Colours|Shapes and Patterns in Art|Music and Rhythm|Movement and Dance|Stories and Role Play'):[],'For Classes 1–2 these are school learning activities, not a prescribed standalone NCERT textbook.');
 add(g,'Physical Education','pe','🏃',['wellbeing'],g>=3?[['ceky1'],['deky1'],['eeky1']][g-3]:[],g<3?list('Body Awareness and Movement|Balance and Coordination|Playing Together|Healthy Habits|Simple Yoga and Breathing'):[],'Primary movement and well-being activities are adapted by the school to the children’s age.');
}
for(let g=6;g<=8;g++){
 const p=['f','g','h'][g-6];
 add(g,'Art','art','🎨',['arts'],[p+'ekr1']);
 add(g,'Physical Education','pe','🏃',['wellbeing'],[p+'eky1']);
 add(g,'Vocational Education','vocational','🛠️',['skills'],[p+'ekb1'],[],'Kaushal Bodh projects are illustrative. Follow your school’s project selection.','https://cbseacademic.nic.in/skill-education-curriculum.html');
 add(g,'Computer Education','computer','💻',['skills'],[],g===6?list('Computer Systems and Devices|Working with Files|Digital Documents|Computational Thinking|Online Safety'):g===7?list('Spreadsheets and Data|Presentations and Multimedia|Algorithms and Programming|Networks and the Internet|Responsible Digital Citizenship'):list('Programming and Problem Solving|Data and Visualisation|Web Page Creation|Artificial Intelligence Awareness|Cybersecurity and Digital Ethics'),'School enrichment sequence. CBSE does not prescribe one common Computer Education textbook or chapter order for all schools in Classes 6–8.','https://ncert.nic.in/pdf/NCFSE-2023-August_2023.pdf');
}
for(const g of [9,10]){
 add(g,'Physical Education','pe','🏃',['wellbeing'],[g===9?'iehp1':'jehp1'],[],g===10?'Health and Physical Education is internally assessed. Follow your school’s activity programme.':'');
 if(g===9){add(g,'Art','art','🎨',['arts'],['iemr1']);add(g,'Vocational Education','vocational','🛠️',['skills'],['iekv1'],[],'Kaushal Vikas reference contents. Follow the official project and assessment guidance.');}
}
for(const g of [11,12]){
 const p=g===11?'k':'l';
 for(const [name,slug,icon,codes]of [
 ['History','history','🏛️',g===11?['kehs1']:['lehs1','lehs2','lehs3']],
 ['Geography','geography','🌏',[p+'egy2',p+'egy1',p+'egy3']],
 ['Political Science','political','⚖️',[p+'eps1',p+'eps2']],
 ['Psychology','psychology','🧠',[p+'epy1']],
 ['Sociology','sociology','👥',[p+'esy1',p+'esy2']],
 ['Informatics Practices','informatics','💻',[p+'eip1']]
 ])add(g,name,slug,icon,slug==='informatics'?['science','skills']:['humanities'],codes,[],'NCERT reference book contents; consult the official syllabus for assessed units.',syllabus(name==='Informatics Practices'?'Infomatics Practices':name,g));
 add(g,'Home Science','home','🏡',['additional'],g===12?['lehe1','lehe2']:['kehe1','kehe2'],[],'Reference contents and learning areas; practical and project requirements follow the official syllabus.');
 add(g,'Applied Mathematics','appliedmath','📐',['commerce'],[],list(g===11?'Numbers, Quantification and Numerical Applications|Algebra|Calculus|Permutations and Combinations & Probability|Descriptive Statistics|Financial Mathematics|Coordinate Geometry':'Numbers, Quantification and Numerical Applications|Algebra|Calculus|Probability Distributions|Inferential Statistics|Time-based Data|Financial Mathematics|Linear Programming'));
 add(g,'Entrepreneurship','entrepreneurship','🚀',['commerce'],[],list(g===11?'Entrepreneurship: Concept and Functions|An Entrepreneur|Entrepreneurial Journey|Entrepreneurship as Innovation and Problem Solving|Understanding the Market|Business Finance and Arithmetic|Resource Mobilization':'Entrepreneurial Opportunity|Entrepreneurial Planning|Enterprise Marketing|Enterprise Growth Strategies|Business Arithmetic|Resource Mobilization'));
 add(g,'Legal Studies','legal','⚖️',['humanities'],[],list(g===11?'Introduction to Political Institutions|Basic Features of the Constitution of India|Jurisprudence, Nature and Sources of Law|Judiciary: Constitutional, Civil and Criminal Courts and Processes|Family Justice System':'Judiciary|Alternative Dispute Resolution in India|Topics in Law I — Business Laws|Topics in Law II — General Laws|Concept of Human Rights|International Law|Legal Profession in India|Legal Services'));
 add(g,'Physical Education','pe','🏃',['additional'],[],list(g===11?'Changing Trends and Careers in Physical Education|Olympic Value Education|Yoga|Physical Education and Sports for Children with Special Needs|Physical Fitness, Wellness and Lifestyle|Test, Measurement and Evaluation|Fundamentals of Anatomy and Physiology in Sports|Fundamentals of Kinesiology and Biomechanics in Sports|Psychology and Sports|Training and Doping in Sports':'Management of Sporting Events|Children and Women in Sports|Yoga as Preventive Measure for Lifestyle Disease|Physical Education and Sports for Children with Special Needs|Sports and Nutrition|Test and Measurement in Sports|Physiology and Injuries in Sports|Biomechanics and Sports|Psychology and Sports|Training in Sports'));
 add(g,'Fine Arts','finearts','🎨',['additional'],[],list(g===11?'Prehistoric Rock Paintings and Indus Valley Art|Buddhist, Jain and Hindu Art|Temple Sculpture, Bronzes and Indo-Islamic Architecture|Drawing, Painting and Composition|Sculpture, Graphics and Applied Art':'Rajasthani and Pahari Schools of Miniature Painting|Mughal and Deccan Schools of Miniature Painting|Bengal School and Modern Trends in Indian Art|Painting, Graphics, Sculpture and Applied Art|Portfolio and Practical Work'),'Fine Arts includes alternative specialisations (Painting, Graphics, Sculpture and Applied Art). Select the specialisation offered by your school; these are grouped study areas.');
}
// Sanskrit is offered as the third-language choice in middle school and as a language elective later.
for(let g=6;g<=12;g++)add(g,g>=11?'Sanskrit Core':'Sanskrit / Third Language','sanskrit','📜',g>=11?['additional']:['languages'],[],list('Reading Comprehension|Creative Writing|Applied Grammar|Literature and Textual Study'),'Sanskrit is the third-language option shown here. Schools may offer a different third or second language. Text selection and assessed portions follow the school’s language level.',g<9?'https://ncert.nic.in/textbook.php':syllabus(g>=11?'Sanskrit Core':'Sanskrit',g));
const skills=read('skill-source-index.json');
function skillName(s){return s.replace(/^\d{3}\s*-\s*/,'').toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()).replace('Information Techology','Information Technology').replace('Multi-Media','Multimedia').replace('Healthcare','Health Care');}
for(const g of [9,10,11,12])for(const row of skills[g>=11?11:g]){
 const target=g===12?'XII':g===11?'XI':g===10?'X':'IX';
 const source=row.links.find(l=>l.label===target)||row.links.find(l=>l.label.includes('&'))||row.links[0];if(!source)continue;
 const slug=row.code==='417'||row.code==='843'?'ai':row.code==='402'||row.code==='802'?'it':'skill'+row.code;
 const units=row.code==='402'?list(g===9?'Introduction to IT–ITeS Industry|Data Entry and Keyboarding Skills|Digital Documentation|Electronic Spreadsheet|Digital Presentation':'Digital Documentation (Advanced)|Electronic Spreadsheet (Advanced)|Database Management System|Maintain Healthy, Safe and Secure Working Environment'):list('Employability Skills|Subject-specific Skills|Practical Work|Project and Portfolio');
 const c=add(g,skillName(row.name),slug,row.code==='417'||row.code==='843'?'🤖':'🛠️',['skills'],[],units,'Skill elective '+row.code+'. Choose the subject offered by your school. These are assessment components; the official subject syllabus gives the detailed units and practical requirements.',source.url);c.subjectCode=row.code;c.unitLabel=row.code==='402'?'Learning units':'Course requirements';
}
for(const course of courses)for(const ch of course.chapters){
 const offset={lehs2:4,lehs3:8,lehe2:7}[ch.bookCode];if(offset)ch.bookChapterNo=ch.pdfIndex+offset;
 if(['jehp106.pdf','jehp108.pdf','jehp113.pdf'].some(f=>ch.pdfSource?.endsWith('/'+f))){ch.pdfUnavailable=true;ch.studyNote='NCERT currently returns a webpage instead of this chapter PDF. The chapter remains in the published contents; you can attach a licensed copy in the reader.';}
}
const extra={academicYear:'2026–27',reviewedOn:'2026-12-15',source:'https://cbseacademic.nic.in/curriculum_2027.html',courses};
fs.writeFileSync(path.join(dir,'additional-subjects-2026.json'),JSON.stringify(extra,null,2));
const runtime=`/* Additional CBSE subjects: reviewed NCERT contents, official curriculum units and labelled school enrichment. */\n(function(){'use strict';const extra=${JSON.stringify(extra)};\nfor(const course of extra.courses){if(fullSyllabus[course.key])throw Error('Duplicate subject '+course.key);CBSE_CURRICULUM.courses.push(course);fullSyllabus[course.key]=course;}\nconst groups={math:['science','commerce'],english:['science','commerce','humanities'],hindi:['additional'],physics:['science'],chemistry:['science'],biology:['science'],computer:['science'],business:['commerce'],accountancy:['commerce'],economics:['commerce','humanities']};\nfor(const c of CBSE_CURRICULUM.courses){if(!c.groups)c.groups=c.grade>=11?groups[c.slug]||['additional']:['academic'];}\nclassData.cbse=Array.from({length:12},(_,i)=>({class:i+1,name:'Class '+(i+1),academicYear:CBSE_CURRICULUM.academicYear,subjects:CBSE_CURRICULUM.courses.filter(c=>c.grade===i+1).map(c=>({key:c.key,name:c.name,slug:c.slug,icon:c.icon,groups:c.groups}))}));\nCBSE_CURRICULUM.scope='Core subjects, stream electives and skill choices. School offerings and subject combinations vary; consult the official syllabus.';\nwindow.CBSE_ADDITIONAL_SUBJECTS=extra;})();\n`;
fs.writeFileSync(path.join(root,'cbse-subjects-2026.js'),runtime);
const files=courses.flatMap(c=>c.chapters.filter(ch=>ch.bookCode&&!ch.pdfUnavailable).map(ch=>ch.bookCode+String(ch.pdfIndex).padStart(2,'0')+'.pdf'));
fs.writeFileSync(path.join(dir,'additional-pdf-allowlist.json'),JSON.stringify([...new Set(files)]));
console.log(JSON.stringify({addedCourses:courses.length,additionalChapterPdfs:new Set(files).size,byGrade:Array.from({length:12},(_,i)=>({grade:i+1,added:courses.filter(c=>c.grade===i+1).length}))}));
