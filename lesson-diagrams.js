/* Accessible, local SVG models. No remote images, publisher figures or downloads. */
(function(){
 'use strict';
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const label=(x,y,s,size=18)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="#193956" font-family="Arial,sans-serif">${esc(s)}</text>`;
 const line=(x,y,a,b,colour='#566d88',dash='')=>`<path d="M${x} ${y}L${a} ${b}" stroke="${colour}" stroke-width="3" fill="none"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
 const box=(x,y,w,h,fill='#e7e5ff')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${fill}" stroke="#8c8ab7" stroke-width="1.5"/>`;
 const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#66758c" stroke-width="1.5"/>`;
 const arrow=(x,y,a,b)=>line(x,y,a,b)+`<path d="M${a-8} ${b-6}L${a} ${b}L${a-8} ${b+6}" stroke="#566d88" stroke-width="2" fill="none"/>`;
 function profile(n){
  if(n.diagram)return n.diagram;
  const t=n.title.toLowerCase();
  return /fractions/.test(t)?'fractions':/cell.*structure/.test(t)?'cell':/atomic/.test(t)?'atom':/water changes/.test(t)?'water':/circuit/.test(t)?'circuit':/perimeter/.test(t)?'rectangle':/digit.*position/.test(t)?'placevalue':/equal groups/.test(t)?'groups':/light energy and the making/.test(t)?'photosynthesis':/organisms interact/.test(t)?'foodchain':/probab/.test(t)?'probability':'concept';
 }
 const custom={};
 function model(n){
  const kind=profile(n);if(custom[kind])return {kind,...custom[kind](n)};let body='',caption='',explain='';
  if(kind==='fractions'){
   ['1/2 = 2/4','1/4','3/4'].forEach((s,i)=>{const y=35+i*65;for(let j=0;j<4;j++)body+=box(170+j*65,y,63,43,j<[2,1,3][i]?'#bdb4ff':'#fff');body+=label(90,y+28,s);});
   caption='The same-sized whole is divided into four equal parts: 2/4 + 1/4 = 3/4.';explain='Each shaded section is one fourth of the same whole. The denominator stays four because the size of each part stays the same.';
  }else if(kind==='triangle'){
   body=line(140,205,380,205)+line(140,205,140,25)+line(140,25,380,205)+`<path d="M140 180h25v25" stroke="#6d28d9" fill="none" stroke-width="2"/>`+label(100,118,'3 cm')+label(265,235,'4 cm')+label(298,95,'5 cm');caption='A right triangle with side lengths 3, 4 and 5 cm. The hypotenuse is opposite the right angle.';explain='The small square marks the 90° angle. Here 3² + 4² = 5². A sloping line is not automatically the hypotenuse; identify the side opposite the right angle.';
  }else if(kind==='angles'){
   body=line(100,190,500,190)+line(300,190,351,81)+`<path d="M345 190A45 45 0 0 0 319 149" stroke="#6d28d9" stroke-width="3" fill="none"/>`+label(365,168,'65°')+label(252,133,'115°')+label(300,230,'65° + 115° = 180°');caption='Adjacent angles on a straight line add to 180°.';explain='The common ray divides one straight angle into two parts. Subtracting 65° from 180° gives 115°. The relationship, rather than visual estimation, determines the answer.';
  }else if(kind==='rectangle'){
   body=box(160,45,280,145,'#d9eff7')+label(300,225,'6 cm')+label(105,125,'4 cm')+label(300,125,'24 cm²');caption='A 6 cm by 4 cm rectangle has area 24 cm² and perimeter 20 cm. Schematic, not a scale drawing.';explain='Area counts the square units covering the inside. Perimeter adds the lengths of the four boundary sides. They use different units because they measure different properties.';
  }else if(kind==='venn'){
   body=`<circle cx="235" cy="125" r="90" fill="#d9d1ff" fill-opacity=".7" stroke="#8c79c9"/><circle cx="365" cy="125" r="90" fill="#c2e9de" fill-opacity=".7" stroke="#65a38d"/>`+label(180,33,'A')+label(420,33,'B')+label(210,132,'1, 2')+label(300,132,'3')+label(390,132,'4');caption='For A = {1, 2, 3} and B = {3, 4}, the overlap contains only 3.';explain='The union contains every element appearing in either circle, once. The intersection is the shared overlap. Position within a region is illustrative and does not imply an order.';
  }else if(kind==='reflection'){
   body=line(80,190,520,190)+line(300,30,300,190,'#8c8ab7','6 5')+line(235,77,300,190,'#ec9748')+line(300,190,365,77,'#6d28d9')+label(195,65,'Incident ray')+label(409,65,'Reflected ray')+label(300,20,'Normal')+label(266,158,'30°',15)+label(334,158,'30°',15)+label(300,225,'Plane mirror');caption='Both angles are measured from the normal, which is perpendicular to the mirror.';explain='In this example the incident and reflected angles are both 30° to the normal. Their angles to the mirror surface are 60°. The drawn rays represent propagation directions in the model.';
  }else if(kind==='wave'){
   let d='';for(let x=60;x<=540;x+=3){const y=130-45*Math.sin((x-60)/120*Math.PI*2);d+=(x===60?'M':'L')+x+' '+y;}
   body=line(50,210,550,210)+line(50,40,50,210)+`<path d="${d}" stroke="#6d28d9" stroke-width="3" fill="none"/>`+label(300,240,'Time →')+label(160,30,'Displacement at one point');caption='A displacement–time sketch at one point: repeated cycles show frequency. Axes have no numerical scale.';explain='One cycle is one complete repeat. This graph does not show air particles travelling along a wavy path from source to listener. Changing amplitude changes the vertical size, not the number of cycles per second.';
  }else if(kind==='circuit'){
   body=line(100,60,260,60)+line(340,60,500,60)+line(500,60,500,200)+line(500,200,100,200)+line(100,60,100,108)+line(100,148,100,200)+line(75,108,125,108)+line(85,148,115,148)+box(260,40,80,40,'#ffdca9')+label(300,32,'3 Ω')+label(65,137,'6 V',16)+label(300,170,'I = 6/3 = 2 A');caption='A simple idealized closed circuit with a 6 V source and 3 Ω resistor; connecting-wire resistance is neglected.';explain='The component has 6 V across it, so I = V/R = 2 A for the stated resistance. Opening the conducting path breaks this simple circuit. This is a study diagram, not a construction task.';
  }else if(kind==='atom'){
   body=`<circle cx="300" cy="125" r="48" fill="none" stroke="#b0b6ca"/><circle cx="300" cy="125" r="95" fill="none" stroke="#b0b6ca"/>`+dot(300,125,30,'#fbd7b6')+label(300,122,'6 p',14)+label(300,140,'6 n',14);
   for(const [x,y]of [[252,125],[348,125],[205,125],[395,125],[300,30],[300,220]])body+=dot(x,y,7,'#9c8be8');
   caption='Simplified shell model of a neutral carbon atom with 6 protons, 6 neutrons and 6 electrons. Not to scale.';explain='The nucleus contains protons and neutrons. Electron markers show a simple shell allocation, not fixed circular paths in a modern quantum description. An extra electron would change the net charge, not the proton number.';
  }else if(kind==='cell'){
   body=`<ellipse cx="300" cy="125" rx="185" ry="85" fill="#e4f3ef" stroke="#69a18c" stroke-width="4"/>`+dot(270,125,35,'#c6b8f3')+line(305,105,410,45)+label(445,35,'Nucleus')+line(410,170,465,210)+label(470,238,'Membrane')+label(370,140,'Cytoplasm');caption='A simplified eukaryotic animal-cell model highlighting three features. It omits many structures and is not to scale.';explain='The membrane defines a boundary and regulates exchanges. The nucleus contains genetic material, and the cytoplasm is the internal material outside the nucleus in this model. This is not a plant-cell diagram or a claim that all cells are identical.';
  }else if(kind==='particles'){
   body=label(300,30,'2H₂ + O₂ → 2H₂O');
   for(const [x,y]of [[65,95],[65,155]])body+=dot(x,y,14,'#fff')+dot(x+27,y,14,'#fff');
   body+=dot(175,125,18,'#ed9993')+dot(210,125,18,'#ed9993')+arrow(265,125,325,125);
   for(const [x,y]of [[405,95],[495,155]])body+=dot(x,y,18,'#ed9993')+dot(x-24,y+20,13,'#fff')+dot(x+24,y+20,13,'#fff');
   caption='White circles represent hydrogen atoms; red circles oxygen atoms. Four H atoms and two O atoms occur on each side.';explain='Particles are shown schematically, without a scale or precise molecular geometry. The coefficients count whole molecules. The atoms are rearranged; their numbers by element are conserved.';
  }else if(kind==='groups'){
   for(let r=0;r<3;r++)for(let col=0;col<4;col++)body+=dot(215+col*55,65+r*55,15,['#b7d9f2','#d7c7ef','#d6e7b3'][r]);
   body+=label(300,237,'3 groups × 4 objects = 12 objects');caption='Supporting counting model: three equal groups of four objects.';explain='Count each row as one equal group. Repeated addition gives 4 + 4 + 4 = 12. The same objects can also be described as four columns of three.';
  }else if(kind==='table'||kind==='loop'){
   const rows=kind==='loop'?[['Stage','n','total'],['Start','—','0'],['First','1','1'],['Second','2','3'],['Third','3','6']]:[['Student ID','Name','Class'],['201','Sara','6'],['202','Sara','6']];
   rows.forEach((r,i)=>r.forEach((v,j)=>{body+=box(55+j*165,12+i*45,160,40,i?'#fff':'#ddd7fb')+label(135+j*165,39+i*45,v,17);}));caption=kind==='loop'?'Trace total = 0, then add n for n = 1, 2, 3. Each row shows the state after that step.':'Synthetic records: names can repeat while student IDs uniquely identify records.';explain=kind==='loop'?'The total is updated rather than replaced by n. Write a row after each execution of the loop body; the final accumulated value is 6.':'These example records contain invented names and identifiers. The name alone cannot distinguish the two rows; the ID is unique in this small example.';
  }else if(kind==='branches'||kind==='inheritance'){
   if(kind==='branches')body=box(205,15,190,65)+label(300,54,'score ≥ 50?')+line(300,80,300,108)+line(160,108,440,108)+line(160,108,160,150)+line(440,108,440,150)+label(130,135,'True',15)+label(470,135,'False',15)+box(75,150,170,65,'#d9eee5')+box(355,150,170,65,'#ffe7c2')+label(160,189,'Pass')+label(440,189,'Review');
   else body=box(60,25,190,65)+label(155,64,'Parent: Aa')+box(350,25,190,65)+label(445,64,'Parent: aa')+line(155,90,155,120)+line(445,90,445,120)+line(155,120,445,120)+line(300,120,300,155)+box(155,155,290,65,'#d9eee5')+label(300,194,'Aa: 1/2    |    aa: 1/2');
   caption=kind==='branches'?'Only one branch is chosen after testing the condition. A score of exactly 50 follows the True branch.':'Possible offspring genotypes under a simple single-gene inheritance model for Aa × aa.';
   explain=kind==='branches'?'The two branches are alternatives, not a sequence. Testing scores 49 and 50 checks the boundary between them.':'The Aa parent contributes A or a; the aa parent contributes a. Each stated genotype has probability one half under the model. This does not guarantee one of each in a family of two.';
  }else if(kind==='balance'){
   body=box(30,85,160,85,'#d7ece4')+box(220,85,160,85,'#ede3fb')+box(410,85,160,85,'#ffe7c2')+label(110,115,'Assets')+label(110,148,'8,000')+label(300,115,'Liabilities')+label(300,148,'3,000')+label(490,115,'Equity')+label(490,148,'5,000')+label(205,140,'=',24)+label(395,140,'+',24);caption='The accounting equation: 8,000 = 3,000 + 5,000, in consistent currency units.';explain='The equation classifies financial position; the boxes are not a physical balance or a complete set of financial statements. Balance alone does not prove every record is correct.';
  }else if(kind==='contrast'){
   body=box(50,45,220,160,'#ddd')+box(330,45,220,160,'#eee')+dot(160,125,35,'#aaa')+dot(440,125,35,'#4f388c')+label(160,235,'Lower light–dark contrast')+label(440,235,'Higher light–dark contrast');caption='The same-sized focal shape is shown with different light–dark contrast against its background.';explain='The darker shape stands out more strongly here. This illustrates one compositional choice; colour context, other elements and the intended effect still matter.';
  }else{
   const themes={water:['Evaporation','Condensation','Precipitation'],photosynthesis:['Light + water','Carbon dioxide','Sugar + oxygen'],foodchain:['Grass','Rabbit','Fox'],energy:['Source / store','Transfer pathway','Other stores'],filter:['Mixture','Suitable filter','Filtrate + residue'],network:['Sender','Network connection','Receiver'],branches:['Test condition','True branch','False branch'],comparison:['Thing described','Shared qualities','Comparison'],placevalue:['Hundreds','Tens','Ones']};
   const terms=n.vocabulary.slice(0,3).map(t=>t.split(':')[0]);const labels=themes[kind]||terms;
   while(labels.length<3)labels.push('Explain the link');
   labels.slice(0,3).forEach((s,i)=>{const x=20+i*195;body+=box(x,75,170,90,['#ddd7fb','#d9eee5','#ffe7c2'][i]);const words=String(s).split(' ');let lines=[''];for(const w of words){if((lines.at(-1)+' '+w).length>16)lines.push(w);else lines[lines.length-1]+=(lines.at(-1)?' ':'')+w;}lines.slice(0,3).forEach((v,j)=>body+=label(x+85,109+j*21,v,17));if(i<2)body+=line(x+172,120,x+191,120);});
   const captions={water:'Three processes in the water cycle; precipitation returns water from the atmosphere toward the surface. This is not the complete cycle.',photosynthesis:'Photosynthesis uses light energy, water and carbon dioxide to form sugars; oxygen is released in the overall process. This is a relationship map, not a balanced equation.',foodchain:'A simple food-chain relationship: grass is eaten by a rabbit, which may be eaten by a fox.',energy:'An energy account identifies a source or store, a transfer pathway and destination stores. No efficiency values are implied.',filter:'Choose a filter for a suitable insoluble solid–liquid mixture; dissolved substances can pass through ordinary filter paper.',network:'Communication connects sender and receiver through a network. This simplified view omits many devices and protocol layers.',branches:'The condition selects one branch; the two outcome boxes are alternatives, not consecutive actions.',placevalue:'Place-value columns represent different powers of ten; this is a column organizer, not a particular number.'};
   caption=captions[kind]||`Key-idea map for ${n.title}. Connections organize vocabulary; they do not claim a causal sequence.`;
   explain=n.matched?'Read each term with its definition in the lesson. Explain the links in your own words, using the worked example to check your interpretation.':'This map organizes the supporting subject foundations. It is not a text-specific diagram of the selected set text or a complete model of the selected advanced topic.';
  }
  return {kind,body,caption,explain};
 }
 function render(n,topic){
  const m=model(n);return `<figure class="lesson-diagram" data-diagram-kind="${esc(m.kind)}"><div class="lesson-diagram-heading"><span>VISUAL EXPLANATION</span><strong>${esc(n.title)}</strong></div><div class="lesson-diagram-canvas" tabindex="0" role="region" aria-label="Scrollable lesson diagram"><svg viewBox="0 0 600 260" role="img" aria-label="${esc(m.caption)}" xmlns="http://www.w3.org/2000/svg"><title>${esc(n.title)}</title><desc>${esc(m.caption)}</desc><rect width="600" height="260" rx="16" fill="#f8faff"/>${m.body}</svg></div><figcaption>${esc(m.caption)}</figcaption><details class="lesson-model-explanation"><summary>How to read this model</summary><p>${esc(m.explain)}</p><p>Selected topic: ${esc(topic)}. Models simplify information; use the lesson’s definitions and stated assumptions.</p></details></figure>${n.sources?.length?`<aside class="lesson-source-links"><strong>Lesson references</strong><ul>${n.sources.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></li>`).join('')}</ul></aside>`:''}`;
 }
 window.LessonDiagrams={render,model,profile,custom};
})();
