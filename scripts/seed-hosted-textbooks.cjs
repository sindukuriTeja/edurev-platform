const fs=require('fs'),path=require('path'),readline=require('readline');
const root=path.resolve(__dirname,'..'),report=path.join(root,'curriculum-audit/hosted-pdf-checks.json');
const rows=JSON.parse(fs.readFileSync(report)).results.filter(x=>x.status!==200),results=[];let next=0;
if(process.stdin.isTTY)process.stdin.setRawMode(true);
console.log('Ready for private cache seed JSON on stdin (input hidden).');
const input=readline.createInterface({input:process.stdin,terminal:false});
input.once('line',line=>{if(process.stdin.isTTY)process.stdin.setRawMode(false);input.close();process.stdin.pause();const config=JSON.parse(line);run(config).catch(e=>{console.error(e.message);process.exitCode=1;});});
function valid(bytes){return bytes.length>=100&&bytes.subarray(0,5).toString()==='%PDF-'&&bytes.subarray(-2048).includes(Buffer.from('%%EOF'));}
async function run(config){
    if(!config.key||!config.baseUrl?.startsWith('https://'))throw Error('Missing private upload configuration');
    if(config.baseUrl!==JSON.parse(fs.readFileSync(path.join(root,'pdf-backend/deployment.json'))).url)throw Error('Upload host does not match the deployed textbook service');
    if(Array.isArray(config.files)){const selected=new Set(config.files);rows.splice(0,rows.length,...rows.filter(x=>selected.has(x.file)));}
    async function worker(){while(next<rows.length){const {file}=rows[next++];let outcome={file};
        try{
            const local=await fetch('http://127.0.0.1:8091/api/ncert-pdf?file='+file,{signal:AbortSignal.timeout(300000)});if(!local.ok)throw Error('Local source '+local.status);
            const bytes=Buffer.from(await local.arrayBuffer());if(!valid(bytes))throw Error('Local source is not a complete PDF');
            const upload=await fetch(config.baseUrl+'/api/admin/ncert-pdf?file='+file,{method:'PUT',headers:{Authorization:'Bearer '+config.key,'Content-Type':'application/pdf','Content-Length':String(bytes.length)},body:bytes,signal:AbortSignal.timeout(240000)});
            if(!upload.ok)throw Error('Cache upload '+upload.status);const r=await upload.json();
            const check=await fetch(config.baseUrl+'/api/ncert-pdf?file='+file,{method:'HEAD',headers:{Origin:'https://sindukuriteja.github.io'},signal:AbortSignal.timeout(30000)});if(check.status!==200)throw Error('Public PDF check '+check.status);
            outcome={file,status:check.status,bytes:r.bytes};console.log('Seeded '+file+' ('+results.length+'/'+rows.length+')');
        }catch(e){outcome={file,error:e.message};console.log('Needs retry '+file+': '+e.message);}
        results.push(outcome);const saved=path.join(root,'curriculum-audit/hosted-pdf-seed-checks.json');const merged=new Map(fs.existsSync(saved)?JSON.parse(fs.readFileSync(saved)).map(x=>[x.file,x]):[]);for(const row of results)merged.set(row.file,row);fs.writeFileSync(saved,JSON.stringify([...merged.values()],null,2));
    }}
    await Promise.all(Array.from({length:3},worker));console.log(JSON.stringify({total:rows.length,ready:results.filter(x=>x.status===200).length,failed:results.filter(x=>x.status!==200)}));
}
