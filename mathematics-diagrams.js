/* Original mathematical models with explicit numerical examples. */
(function(){
 const text=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial" font-size="16" fill="#273c57">${s}</text>`;
 const line=(a,b,c,d,dash=false)=>`<path d="M${a} ${b}L${c} ${d}" fill="none" stroke="#73819a" stroke-width="2"${dash?' stroke-dasharray="5 5"':''}/>`;
 const point=(x,y)=>`<circle cx="${x}" cy="${y}" r="5" fill="#7649bc"/>`;
 const plot=pts=>`<path d="${pts.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ')}" fill="none" stroke="#7649bc" stroke-width="3"/>`;
 const model=(body,caption,explain)=>({body,caption,explain});
 LessonDiagrams.custom.parabola=()=>{
  const pts=[];for(let y=-6;y<=6;y+=.15)pts.push([160+60*y*y/8,130-15*y]);
  return model(line(15,130,540,130)+line(160,20,160,245)+line(40,30,40,230,true)+plot(pts)+point(280,130)+text(285,113,'Focus (2,0)')+text(74,25,'x = −2')+text(410,242,'y² = 8x'),'A schematic of y²=8x with focus (2,0) and directrix x=−2. Horizontal and vertical drawing scales differ.','The focus lies inside the opening; the directrix is on the opposite side of the vertex. Coordinates determine the distances; do not measure unequal screen scales.');
 };
 LessonDiagrams.custom.ellipse=()=>model(line(50,130,550,130)+line(300,12,300,248)+'<ellipse cx="300" cy="130" rx="175" ry="105" fill="none" stroke="#7649bc" stroke-width="3"/>'+point(160,130)+point(440,130)+text(160,155,'(−4,0)')+text(440,155,'(4,0)')+text(300,23,'x²/25 + y²/9 = 1'),'Ellipse with semi-axes 5 and 3 and foci at (−4,0) and (4,0); both axes use the same scale.','Every ellipse point has distance sum 10 to the foci. The full horizontal axis is 10 units, not 5.');
 LessonDiagrams.custom.hyperbola=()=>{
  let body=line(100,130,500,130)+line(300,15,300,245)+line(225,230,375,30,true)+line(225,30,375,230,true);
  for(const sign of [-1,1]){const pts=[];for(let y=-5;y<=5;y+=.1)pts.push([300+20*sign*3*Math.sqrt(1+y*y/16),130-20*y]);body+=plot(pts);}
  body+=point(200,130)+point(400,130)+text(300,20,'x²/9 − y²/16 = 1');return model(body,'Hyperbola x²/9−y²/16=1. Markers show foci (−5,0) and (5,0); dashed lines show asymptotes.','The branches open left and right. The dashed asymptotes are not parts of the hyperbola. Both axes use the same drawing scale.');
 };
 LessonDiagrams.custom.limit=()=>model(line(65,215,450,215)+line(150,20,150,240)+line(90,215,270,35)+'<circle cx="210" cy="95" r="7" fill="white" stroke="#7649bc" stroke-width="3"/>'+text(278,90,'Hole at (1,2)')+text(210,238,'x = 1')+text(390,185,'Nearby rule: y = x + 1'),'For (x²−1)/(x−1), the nearby graph follows y=x+1 but omits x=1.','The open circle distinguishes the limit value from an assigned function value. The two-sided limit is 2 even though the quotient is not defined at x=1.');
 LessonDiagrams.custom.inclusion=()=>model('<rect x="45" y="20" width="510" height="220" rx="12" fill="#fff" stroke="#bdc3d3"/><circle cx="235" cy="125" r="85" fill="#ded2f7" fill-opacity=".8" stroke="#997fbb"/><circle cx="365" cy="125" r="85" fill="#cbe7db" fill-opacity=".8" stroke="#6e9d87"/>'+text(200,130,'7')+text(300,130,'5')+text(400,130,'4')+text(100,215,'4')+text(190,43,'Art')+text(410,43,'Music'),'Of 20 learners, 7 study Art only, 5 both, 4 Music only and 4 neither. Counts sum to 20.','Art total is 7+5=12; Music total is 5+4=9. The union is 16. Circle areas are schematic and do not encode exact proportions.');
 LessonDiagrams.custom.symmetry=()=>model('<rect x="210" y="40" width="180" height="180" fill="#eee7ff" stroke="#8466b3" stroke-width="3"/>'+line(300,22,300,238,true)+line(190,130,410,130,true)+line(210,40,390,220,true)+line(390,40,210,220,true)+text(300,254,'Four reflection lines for an unmarked square'),'The two midpoint axes and two diagonals are reflection symmetry lines of this unmarked square.','Each line maps the entire square onto itself under reflection. An added asymmetric marking could change the symmetry of the marked object.');
 const types={'Add an arithmetic series by pairing terms':'concept','A limit describes nearby behaviour':'limit','An ellipse fixes a sum of distances':'ellipse','A hyperbola fixes a difference of distances':'hyperbola','A parabola has a focus–directrix description':'parabola','Correct a union count for overlap':'inclusion','A symmetry preserves a shape under a transformation':'symmetry'};
 for(const entry of FocusedMathematicsLessons.entries)if(types[entry.title])entry.diagram=types[entry.title];
})();
