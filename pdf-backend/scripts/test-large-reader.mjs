import fs from 'node:fs';import assert from 'node:assert/strict';
const worker=(await import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync(new URL('../dist/server/index.js',import.meta.url),'utf8')).toString('base64'))).default;
const files=new Map(),size=119641471;let calls=0,broken=false;
const bucket={async put(key,body){files.set(key,new Uint8Array(await new Response(body).arrayBuffer()));},async get(key){const b=files.get(key);return b?{size:b.length,body:b,text:async()=>new TextDecoder().decode(b)}:null;}};
globalThis.fetch=async(url,options={})=>{
 calls++;if(options.method==='HEAD')return new Response(null,{headers:{'Content-Type':'application/pdf','Content-Length':String(size)}});
 const range=options.headers.Range.match(/bytes=(\d+)-(\d+)/),start=+range[1],end=+range[2];
 let length=end-start+1;if(broken&&start===100)length--;
 const body=new Uint8Array(length).fill(32);
 if(start===0)body.set(new TextEncoder().encode('%PDF-').subarray(0,length));
 if(end===size-1)body.set(new TextEncoder().encode('%%EOF'),body.length-5);
 return new Response(body,{status:206,headers:{'Content-Type':'application/pdf','Content-Range':`bytes ${start}-${end}/${size}`}});
};
const url='https://pdf.example/api/ncert-pdf?file=feky103.pdf&stream=1',env={PDFS:bucket};
let response=await worker.fetch(new Request(url,{method:'HEAD'}),env);assert.equal(response.status,200);assert.equal(response.headers.get('Content-Length'),String(size));assert.equal(calls,0);assert.equal(files.size,0);
response=await worker.fetch(new Request(url,{headers:{Range:'bytes=0-65535',Origin:'https://sindukuriteja.github.io'}}),env);assert.equal(response.status,206);const bytes=new Uint8Array(await response.arrayBuffer());assert.equal(bytes.length,65536);assert.equal(new TextDecoder().decode(bytes.subarray(0,5)),'%PDF-');assert.equal(response.headers.get('Content-Range'),`bytes 0-65535/${size}`);assert.equal(response.headers.get('Access-Control-Allow-Origin'),'https://sindukuriteja.github.io');assert.equal(calls,1);
response=await worker.fetch(new Request(url,{headers:{Range:'bytes=0-65535'}}),env);assert.equal(response.status,206);assert.equal(response.headers.get('X-PDF-Cache'),'RANGE-HIT');assert.equal(calls,1);
response=await worker.fetch(new Request(url,{headers:{Range:'bytes=999999999-'}}),env);assert.equal(response.status,416);
broken=true;response=await worker.fetch(new Request(url,{headers:{Range:'bytes=100-199'}}),env);assert.equal(response.status,502);assert.ok(!files.has('reader-v1/chunk/feky103.pdf/100-199'));
assert.ok([...files.values()].every(b=>b.byteLength<=65536));
console.log('PASS: 119 MB originals prepare using only boundary bytes; native-reader ranges, durable chunk cache, CORS, invalid ranges and interrupted chunk rejection; no whole-file buffering.');

// A native PDF initial request must stream with a known length and allow cancellation.
broken=false;globalThis.FixedLengthStream=class extends TransformStream{constructor(){super();}};response=await worker.fetch(new Request(url),env);assert.equal(response.status,200);assert.equal(response.headers.get('Content-Length'),String(size));const streamReader=response.body.getReader();const firstPart=await streamReader.read();assert.ok(firstPart.value.length<=2*1024*1024);assert.equal(new TextDecoder().decode(firstPart.value.subarray(0,5)),'%PDF-');await streamReader.cancel();assert.ok([...files.values()].every(b=>b.byteLength<=2*1024*1024));console.log('PASS: native initial request preserves full PDF length, streams bounded chunks, and supports cancellation.');
