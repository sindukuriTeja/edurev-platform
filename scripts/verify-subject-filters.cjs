const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const root=process.env.EDULEARN_ROOT||path.resolve(__dirname,'..');let chips=[];const nodes={};
function node(id){return nodes[id]||=( {value:id==='subjectGroup'?'all':'',textContent:'',events:{},setAttribute(){},addEventListener(k,f){this.events[k]=f},querySelectorAll(){return chips},set innerHTML(html){this.html=html;if(id==='classModalContent')chips=[...html.matchAll(/<button type="button" class="subject-chip" data-subject-key="([^"]+)" data-groups="([^"]*)">([\s\S]*?)<\/button>/g)].map(m=>({dataset:{subjectKey:m[1],groups:m[2]},textContent:m[3].replace(/<[^>]+>/g,''),hidden:false,events:{},addEventListener(k,f){this.events[k]=f}}))},get innerHTML(){return this.html||''}});}
const context={console,document:{addEventListener(){},getElementById:node},TopicActivity:{stop(){}},ClassExplorer:{stats(g){return {subjects:g.subjects.length,chapters:1}}},ClassPage:{selectSubject(key){context.selected=key}}};context.window=context;vm.createContext(context);
for(const f of ['syllabus.js','syllabus-full.js','cbse-curriculum-2026.js','cbse-subjects-2026.js','script.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),context);
vm.runInContext('renderClassPage(classData.cbse[10],"cbse")',context);
assert.equal(chips.length,65);assert.match(node('classModalContent').innerHTML,/Explore a stream/);
const visible=()=>chips.filter(c=>!c.hidden);
node('subjectGroup').value='humanities';node('subjectGroup').events.change();
assert.ok(visible().some(c=>c.dataset.subjectKey==='cbse_legal_11'));assert.ok(!visible().some(c=>c.dataset.subjectKey==='cbse_physics_11'));
node('subjectSearch').value='   LEGAL   ';node('subjectSearch').events.input();assert.equal(visible().length,1);visible()[0].events.click();assert.equal(context.selected,'cbse_legal_11');
node('subjectGroup').value='science';node('subjectGroup').events.change();assert.equal(visible().length,0);assert.match(node('subjectFilterStatus').textContent,/No matching subjects/);
node('subjectSearch').value='';node('subjectGroup').value='skills';node('subjectGroup').events.change();assert.ok(visible().some(c=>c.dataset.subjectKey==='cbse_ai_11'));assert.ok(!visible().some(c=>c.dataset.subjectKey==='cbse_history_11'));
node('subjectGroup').value='all';node('subjectGroup').events.change();assert.equal(visible().length,65);
console.log('PASS: subject search, combined stream filters, no-results feedback, clearing filters, elective links and keyboard-native controls.');
