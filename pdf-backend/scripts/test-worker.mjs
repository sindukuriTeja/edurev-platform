import assert from 'node:assert/strict';import fs from 'node:fs';
const code=fs.readFileSync(new URL('../dist/server/index.js',import.meta.url),'utf8');
const worker=(await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).default;
globalThis.FixedLengthStream=class extends TransformStream { constructor(){super();} };
const data=new Map();const bucket={
 async head(key){const d=data.get(key);return d?{size:d.length,etag:'test',httpEtag:'"test"'}:null;},
 async put(key,body){data.set(key,new Uint8Array(await new Response(body).arrayBuffer()));},
 async delete(key){data.delete(key);},
 async get(key,options){let bytes=data.get(key);if(!bytes)return null;const r=options?.range;if(r){const start=r.suffix?Math.max(0,bytes.length-r.suffix):r.offset||0;bytes=bytes.slice(start,r.suffix?undefined:start+r.length);}const response=new Response(bytes);return {body:response.body,text:()=>response.text()};}
};
const env={PDFS:bucket},base='https://pdf.test/api/ncert-pdf?file=';let requests=0,mode='pdf';
globalThis.fetch=async url=>{requests++;assert.ok(String(url).startsWith('https://ncert.nic.in/textbook/pdf/'));if(mode==='html')return new Response('<html>error</html>',{headers:{'Content-Type':'text/html'}});return new Response('%PDF-1.7\n'+'x'.repeat(5000)+(mode==='partial'?'':'\n%%EOF'),{headers:{'Content-Type':'application/pdf'}});};
let response=await worker.fetch(new Request(base+'aejm101.pdf',{headers:{Origin:'https://sindukuriteja.github.io'}}),env);assert.equal(response.status,200);assert.equal(response.headers.get('Access-Control-Allow-Origin'),'https://sindukuriteja.github.io');assert.ok((await response.text()).endsWith('%%EOF'));assert.equal(requests,1);
response=await worker.fetch(new Request(base+'aejm101.pdf',{headers:{Range:'bytes=0-4'}}),env);assert.equal(response.status,206);assert.equal(await response.text(),'%PDF-');assert.equal(requests,1);
response=await worker.fetch(new Request(base+'aejm101.pdf',{method:'HEAD'}),env);assert.equal(response.status,200);assert.equal(await response.text(),'');
assert.equal((await worker.fetch(new Request(base+'aejm101.pdf',{headers:{Range:'bytes=999999-'}}),env)).status,416);
assert.equal((await worker.fetch(new Request(base+'../../private.pdf'),env)).status,404);
assert.equal((await worker.fetch(new Request(base+'aejm101.pdf',{headers:{Origin:'https://unrelated.test'}}),env)).status,403);
assert.equal((await worker.fetch(new Request(base+'aejm101.pdf',{method:'OPTIONS',headers:{Origin:'https://sindukuriteja.github.io'}}),env)).status,204);
mode='html';assert.equal((await worker.fetch(new Request(base+'aejm102.pdf'),env)).status,502);assert.equal(data.has('aejm102.pdf'),false);
mode='partial';assert.equal((await worker.fetch(new Request(base+'aejm103.pdf'),env)).status,502);assert.equal(data.has('aejm103.pdf'),false);
assert.equal((await worker.fetch(new Request(base+'aejm101.pdf',{method:'POST'}),env)).status,405);
const complete=new TextEncoder().encode('%PDF-1.7\n'+'z'.repeat(10000)+'\n%%EOF');let interrupted=false,resumed=false;
bucket.createMultipartUpload=async key=>{const parts=[];return {async uploadPart(partNumber,value){parts[partNumber-1]=new Uint8Array(await new Response(value).arrayBuffer());return {partNumber,etag:'part'}},async complete(){const all=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let at=0;for(const p of parts){all.set(p,at);at+=p.length;}data.set(key,all);},async abort(){}};};
globalThis.fetch=async(url,options)=>{const range=options.headers.Range;if(!range)throw Error('Network connection lost');const [,a,b]=range.match(/bytes=(\d+)-(\d+)/),start=+a,end=Math.min(+b,complete.length-1);if(start===1000)resumed=true;let body=complete.slice(start,end+1);if(start===0&&end>0&&!interrupted){interrupted=true;let n=0;body=new ReadableStream({pull(controller){if(n++===0)controller.enqueue(complete.slice(0,1000));else controller.error(Error('Interrupted after receiving bytes'));}});}return new Response(body,{status:206,headers:{'Content-Type':'application/pdf','Content-Range':`bytes ${start}-${end}/${complete.length}`}});};
response=await worker.fetch(new Request(base+'aejm104.pdf'),env);assert.equal(response.status,200);assert.equal((await response.arrayBuffer()).byteLength,complete.length);assert.equal(resumed,true,'Recovery resumes from received bytes, instead of restarting the textbook');
console.log('PASS: PDF caching, signature/completeness validation, ranges, HEAD, CORS, allowlisting, rejection of HTML/partial documents, and read-only methods.');
console.log('PASS: interrupted source downloads recover by byte range and complete a validated multipart cache object.');
const admin='https://pdf.test/api/admin/ncert-pdf?file=aejm105.pdf';
assert.equal((await worker.fetch(new Request(admin,{method:'PUT'}),env)).status,401);
const upload=new Request(admin,{method:'PUT',headers:{Authorization:'Bearer fixture-only','Content-Type':'application/pdf','Content-Length':String(complete.length)},body:complete});
assert.equal((await worker.fetch(upload,{...env,PDF_UPLOAD_KEY:'fixture-only'})).status,200);
console.log('PASS: cache seeding requires a server-side upload secret and validates each permitted PDF.');
