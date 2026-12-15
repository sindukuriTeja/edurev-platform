const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../..'),dir=path.join(root,'curriculum-audit');
const books=JSON.parse(fs.readFileSync(path.join(dir,'parsed-books.json'),'utf8'));
const byCode=Object.fromEntries(books.map(b=>[b.code,b]));
const list=s=>s.split('|').map(s=>s.trim());
const overrides={
gees1:list('Geographical Diversity of India|Understanding the Weather|Climates of India|New Beginnings: Cities and States|The Rise of Empires|The Age of Reorganisation|The Gupta Era: An Age of Tireless Creativity|How the Land Becomes Sacred|From the Rulers to the Ruled: Types of Governments|The Constitution of India — An Introduction|From Barter to Money|Understanding Markets'),
hees1:list('Natural Resources and Their Use|Reshaping India’s Political Map|The Rise of the Marathas|The Colonial Era in India|Universal Franchise and India’s Electoral System|The Parliamentary System: Legislature and Executive|Factors of Production'),
jess3:list('The Rise of Nationalism in Europe|Nationalism in India|The Making of a Global World|The Age of Industrialisation|Print Culture and the Modern World'),
keec1:list('Indian Economy on the Eve of Independence|Indian Economy 1950–1990|Liberalisation, Privatisation and Globalisation: An Appraisal|Human Capital Formation in India|Rural Development|Employment: Growth, Informalisation and Other Issues|Environment and Sustainable Development|Comparative Development Experiences of India and its Neighbours'),
ahsr1:list('मीना का परिवार|दादा-दादी|रीना का दिन|रानी भी|मिठाई|तीन साथी|वाह, मेरे घोड़े!|खतरे में साँप|आलू की सड़क|झूलम-झूली|भुट्टे|फूली रोटी|मेला|बरखा और मेघा|होली|जन्मदिवस पर पेड़ लगाओ|हवा|कितनी प्यारी है ये दुनिया|चाँद का बच्चा'),
bhsr1:list('नीमा की दादी|घर|माला की चाँदी की पायल|माँ|थाथू और मैं|चींटा|टिल्लू जी|तीन दोस्त|दुनिया रंग-बिरंगी|कौन|बैंगनी जोजो|तोसिया का सपना|तालाब|बीज|किसान|मूली|बरसात और मेंढक|शेर और चूहे की दोस्ती|आउट|छुपन-छुपाई|हाथी साइकिल चला रहा था|चार दिशाएँ|चंदा मामा|गिरे ताल में चंदा मामा|सबसे बड़ा छाता|बादल'),
chve1:list('सीखो|चींटी|कितने पैर?|बया हमारी चिड़िया रानी!|आम का पेड़|बीरबल की खिचड़ी|मित्र को पत्र|चतुर गीदड़|प्रकृति पर्व — फूलदेई|रस्साकशी|एक जादुई पिटारा|अपना-अपना काम|पेड़ों की अम्मा ‘तिमक्का’|किसान की होशियारी|भारत|चंद्रयान (संवाद)|बोलने वाली माँद|हम अनेक किंतु एक'),
dhve1:list('चिड़िया का गीत|बगीचे का घोंघा|नीम|हमारा आहार|आसमान गिरा|जयपुर से पत्र|नकली हीरे|ओणम के रंग|मिठाइयों का सम्मेलन|कैमरा|कविता का कमाल|शतरंज में मात|हमारा आदित्य'),
ehve1:list('किरन|न्याय की कुर्सी|चाँद का कुरता|साङ्केन|सुंदरिया|चतुर चित्रकार|मेरा बचपन|काजीरंगा राष्ट्रीय उद्यान की यात्रा|न्याय|तीन मछलियाँ|तारे थे कलमंदिर|गंगा की कहानी'),
fhml1:list('मातृभूमि|गोल|पहली बूँद|हार की जीत|रहीम के दोहे|मेरी माँ|जलाते चलो|सत्रिया और बिहू नृत्य|मैया मैं नहिं माखन खायो|परीक्षा|चेतक की वीरता|हिंद महासागर में छोटा-सा हिंदुस्तान|पेड़ की बात'),
ghml1:list('माँ, कह एक कहानी|तीन बुद्धिमान|फूल और काँटा|पानी रे पानी|नहीं होना बीमार|गिरिधर कविराय की कुंडलियाँ|वर्षा-बहार|बिरजू महाराज से साक्षात्कार|चिड़िया|मीरा के पद'),
hhml1:list('स्वदेश|दो गौरैया|एक आशीर्वाद|हरिद्वार|कबीर के दोहे|एक टोकरी भर मिट्टी|मत बाँधो|नए मेहमान|आदमी का अनुपात|तरुण के स्वप्न'),
ihga1:list('दो बैलों की कथा|क्या लिखूँ?|संवादहीन|ऐसी भी बातें होती हैं|आखिरी चट्टान तक|रीढ़ की हड्डी|मैं और मेरा देश|पद|राम-लक्ष्मण-परशुराम संवाद|भारति, जय, विजय करे!|झाँसी की रानी|घर की याद'),
jhks1:list('सूरदास — पद|तुलसीदास — राम-लक्ष्मण-परशुराम संवाद|जयशंकर प्रसाद — आत्मकथ्य|सूर्यकांत त्रिपाठी ‘निराला’ — उत्साह; अट नहीं रही है|नागार्जुन — यह दंतुरित मुसकान; फसल|मंगलेश डबराल — संगतकार|नेताजी का चश्मा|बालगोबिन भगत|लखनवी अंदाज़|एक कहानी यह भी|नौबतखाने में इबादत|संस्कृति'),
jhkr1:list('माता का अँचल|साना-साना हाथ जोड़ि|मैं क्यों लिखता हूँ?'),
jhsp1:list('कबीर — साखी|मीरा — पद|मनुष्यता|पर्वत प्रदेश में पावस|तोप|कर चले हम फ़िदा|आत्मत्राण|बड़े भाई साहब|डायरी का एक पन्ना|तताँरा-वामीरो कथा|तीसरी कसम के शिल्पकार शैलेंद्र|अब कहाँ दूसरे के दुख से दुखी होने वाले|पतझर में टूटी पत्तियाँ|कारतूस'),
jhsy1:list('हरिहर काका|सपनों के-से दिन|टोपी शुक्ला'),
khar1:list('नमक का दारोगा|मियाँ नसीरुद्दीन|अपू के साथ ढाई साल|विदाई-संभाषण|गलता लोहा|रजनी|जामुन का पेड़|भारत माता|कबीर — हम तौ एक एक करि जांनां|मीरा — मेरे तो गिरधर गोपाल, दूसरो न कोई|घर की याद|चंपा काले काले अच्छर नहीं चीन्हती|ग़ज़ल|अक्कमहादेवी — हे भूख! मत मचल; हे मेरे जूही के फूल जैसे ईश्वर!|सबसे खतरनाक|आओ, मिलकर बचाएँ'),
khvt1:list('भारतीय गायिकाओं में बेजोड़: लता मंगेशकर|राजस्थान की रजत बूँदें|आलो-आँधारि|भारतीय कलाएँ'),
lhar1:list('आत्मपरिचय; एक गीत|पतंग|कविता के बहाने; बात सीधी थी पर|कैमरे में बंद अपाहिज|उषा|बादल राग|कवितावली; लक्ष्मण-मूर्च्छा और राम का विलाप|रुबाइयाँ|छोटा मेरा खेत; बगुलों के पंख|भक्तिन|बाज़ार दर्शन|काले मेघा पानी दे|पहलवान की ढोलक|शिरीष के फूल|श्रम विभाजन और जाति-प्रथा; मेरी कल्पना का आदर्श समाज'),
lhvt1:list('सिल्वर वैडिंग|जूझ|अतीत में दबे पाँव'),
keph1:list('Units and Measurements|Motion in a Straight Line|Motion in a Plane|Laws of Motion|Work, Energy and Power|System of Particles and Rotational Motion|Gravitation'),
keph2:list('Mechanical Properties of Solids|Mechanical Properties of Fluids|Thermal Properties of Matter|Thermodynamics|Kinetic Theory|Oscillations|Waves'),
leph1:list('Electric Charges and Fields|Electrostatic Potential and Capacitance|Current Electricity|Moving Charges and Magnetism|Magnetism and Matter|Electromagnetic Induction|Alternating Current|Electromagnetic Waves'),
leph2:list('Ray Optics and Optical Instruments|Wave Optics|Dual Nature of Radiation and Matter|Atoms|Nuclei|Semiconductor Electronics: Materials, Devices and Simple Circuits'),
kehb1:list('The Portrait of a Lady|We’re Not Afraid to Die… if We Can All Be Together|Discovering Tut: the Saga Continues|The Ailing Planet: the Green Movement’s Role|The Adventure|Silk Road'),
kesp1:list('The Summer of the Beautiful White Horse|The Address|Mother’s Day|Birth|The Tale of Melon City'),
lefl1:list('The Last Lesson|Lost Spring|Deep Water|The Rattrap|Indigo|Poets and Pancakes|The Interview|Going Places|My Mother at Sixty-six|Keeping Quiet|A Thing of Beauty|A Roadside Stand|Aunt Jennifer’s Tigers'),
levt1:list('The Third Level|The Tiger King|Journey to the End of the Earth|The Enemy|On the Face of It|Memories of Childhood'),
kech1:list('Some Basic Concepts of Chemistry|Structure of Atom|Classification of Elements and Periodicity in Properties|Chemical Bonding and Molecular Structure|Thermodynamics|Equilibrium'),
kech2:list('Redox Reactions|Organic Chemistry — Some Basic Principles and Techniques|Hydrocarbons'),
lech1:list('Solutions|Electrochemistry|Chemical Kinetics|The d- and f-Block Elements|Coordination Compounds'),
lech2:list('Haloalkanes and Haloarenes|Alcohols, Phenols and Ethers|Aldehydes, Ketones and Carboxylic Acids|Amines|Biomolecules'),
kebs1:list('Business, Trade and Commerce|Forms of Business Organisation|Private, Public and Global Enterprises|Business Services|Emerging Modes of Business|Social Responsibilities of Business and Business Ethics|Formation of a Company|Sources of Business Finance|MSME and Business Entrepreneurship|Internal Trade|International Business'),
lebs2:list('Financial Management|Marketing|Consumer Protection'),
leac1:list('Accounting for Partnership: Basic Concepts|Reconstitution of a Partnership Firm — Admission of a Partner|Reconstitution of a Partnership Firm — Retirement/Death of a Partner|Dissolution of Partnership Firm')
};
const courses=[];
function course(grade,name,slug,codes,icon){courses.push({grade,name,slug,codes:codes.split(' '),icon});}
const primary=[['aejm1','aemr1','ahsr1'],['bejm1','bemr1','bhsr1'],['cemm1','cesa1','chve1','ceev1'],['demm1','desa1','dhve1','deev1'],['eemm1','eesa1','ehve1','eeev1']];
primary.forEach((codes,i)=>{course(i+1,'Mathematics','math',codes[0],'🔢');course(i+1,'English','english',codes[1],'🔤');course(i+1,'Hindi','hindi',codes[2],'📖');if(codes[3])course(i+1,'The World Around Us','evs',codes[3],'🌱');});
for(const [grade,math,english,hindi,science,social]of [[6,'fegp1','fepr1','fhml1','fecu1','fees1'],[7,'gegp1 gegp2','gepr1','ghml1','gecu1','gees1 gees2'],[8,'hegp1 hegp2','hepr1','hhml1','hecu1','hees1 hees2'],[9,'iemh1 iemh2','iebe1','ihga1','iesc1','iest1 iest2']]){
    course(grade,'Mathematics','math',math,'🔢');course(grade,'English','english',english,'🔤');course(grade,'Hindi','hindi',hindi,'📖');course(grade,'Science','science',science,'🔬');course(grade,'Social Science','social',social,'🌍');
}
for(const [name,slug,codes,icon]of [['Mathematics','math','jemh1','🔢'],['English — Language and Literature','english','jeff1 jefp1','🔤'],['Hindi Course A','hindiA','jhks1 jhkr1','📖'],['Hindi Course B','hindiB','jhsp1 jhsy1','📖'],['Science','science','jesc1','🔬'],['Social Science','social','jess3 jess1 jess4 jess2','🌍']])course(10,name,slug,codes,icon);
for(const grade of [11,12]){
    const p=grade===11?'k':'l';
    for(const [name,slug,codes,icon]of [['Mathematics','math',grade===11?'kemh1':'lemh1 lemh2','🔢'],['Physics','physics',`${p}eph1 ${p}eph2`,'🔬'],['Chemistry','chemistry',`${p}ech1 ${p}ech2`,'🧪'],['Biology','biology',`${p}ebo1`,'🌿'],['English Core','english',grade===11?'kehb1 kesp1':'lefl1 levt1','🔤'],['Hindi Core','hindi',`${p}har1 ${p}hvt1`,'📖'],['Business Studies','business',grade===11?'kebs1':'lebs1 lebs2','💼'],['Accountancy','accountancy',`${p}eac1 ${p}eac2`,'📊'],['Economics','economics',grade===11?'kest1 leec2':'leec1 keec1','📈'],['Computer Science','computer',`${p}ecs1`,'💻']])course(grade,name,slug,codes,icon);
}
function normal(s){return s.replace(/[\x00-\x1F]/g,'').replace(/[.'’]{3,}/g,'').replace(/\s+/g,' ').trim();}
const issues=[];
for(const c of courses)for(const code of c.codes){
    const b=byCode[code];if(!b){issues.push(code+': missing official source');continue;}
    if(overrides[code]){
        b.chapters=overrides[code].map((title,i)=>({sourceNo:i+1,title,page:b.chapters[i]?.page||1,topics:b.chapters.find(ch=>normal(ch.title).toLowerCase()===title.toLowerCase())?.topics||[]}));
        b.reviewMethod='visually checked / corrected against official contents';
    }else{
        b.chapters=b.chapters.filter(ch=>!/^(?:Self[- ]Assessment|©)/i.test(ch.title)&&!(code==='cesa1'&&/^Picture Reading/i.test(ch.title)));
        b.chapters.forEach(ch=>{ch.title=normal(ch.title);ch.topics=ch.topics.map(normal).filter(t=>t&&!/Self.Assess|About|Foreword|Reprint/.test(t));});
    }
    if(code==='aemr1')b.chapters.find(ch=>ch.title==='The Cap-seller').title='The Cap-seller and the Monkeys';
    if(code==='aejm1')b.chapters.splice(4,0,{sourceNo:5,title:'How Many? (Addition and Subtraction of Single Digit Numbers)',page:48,topics:[]});
    if(code==='jesc1'&&b.chapters.length===12)b.chapters.splice(8,0,{sourceNo:9,title:'Light — Reflection and Refraction',page:134,topics:[]});
    if(code==='iest1'&&b.chapters.length===8)b.chapters.splice(7,0,{sourceNo:8,title:'Building Blocks in Economics: The Problem of Choice',page:183,topics:[]});
    if(!overrides[code]&&b.chapters.length!==b.count)issues.push(`${code}: ${b.chapters.length}/${b.count}`);
}
fs.writeFileSync(path.join(dir,'course-plan.json'),JSON.stringify(courses,null,2));
fs.writeFileSync(path.join(dir,'reviewed-books.json'),JSON.stringify(books,null,2));
console.log('Planned',courses.length,'core CBSE courses. Remaining structural checks:',JSON.stringify(issues));
