const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const names=JSON.parse(fs.readFileSync(path.join(root,'pdf-allowlist.json'))),results=[];
let next=0;
async function worker(){while(next<names.length){const name=names[next++];let check={file:name};for(let attempt=0;attempt<2;attempt++){
    try{const r=await fetch('https://ncert.nic.in/textbook/pdf/'+name,{method:'HEAD',signal:AbortSignal.timeout(18000)});check={file:name,status:r.status,contentType:r.headers.get('content-type'),checkedOn:'2026-12-15'};if(r.status<500)break;}
    catch(e){check={file:name,error:e.message,checkedOn:'2026-12-15'};}
}results.push(check);if(results.length%50===0){fs.writeFileSync(path.join(root,'pdf-link-checks.json'),JSON.stringify(results,null,2));console.log('Checked '+results.length+'/'+names.length);}}}
(async()=>{await Promise.all(Array.from({length:8},worker));fs.writeFileSync(path.join(root,'pdf-link-checks.json'),JSON.stringify(results,null,2));const bad=results.filter(r=>r.status!==200||!r.contentType?.includes('application/pdf'));console.log(JSON.stringify({checked:results.length,bad},null,2));})();
