// The owner confirmed permission to publicly serve these NCERT originals.
const FILES = []; // CATALOGUE_HERE
const allowed=new Set(FILES);
const VERIFIED_READER_SIZES={"ceky105.pdf":68463765,"ceky102.pdf":26377455,"ceky101.pdf":25485902,"ceky106.pdf":3355190,"deky101.pdf":10902216,"ceky107.pdf":61515761,"ceky104.pdf":42706212,"deky103.pdf":9194694,"ceky103.pdf":27363169,"eeky101.pdf":14790252,"feky102.pdf":136145376,"eeky102.pdf":8761255,"eeky103.pdf":50232906,"feky101.pdf":67574124,"feky104.pdf":252881118,"feky105.pdf":26155405,"feky103.pdf":119641471,"deky102.pdf":4676712,"geky101.pdf":51421097,"geky104.pdf":92614571,"geky105.pdf":77449815,"geky103.pdf":92794958,"geky106.pdf":14341279,"geky102.pdf":79542075,"heky101.pdf":182255486,"heky104.pdf":178286744,"heky102.pdf":150697186,"heky106.pdf":13868360,"heky103.pdf":83901720,"heky105.pdf":224459870,"iehp103.pdf":3891012,"iehp101.pdf":11114223,"iehp102.pdf":10022190,"iehp105.pdf":3314851,"iehp104.pdf":6828378,"iehp106.pdf":9826486,"jehp104.pdf":6689724,"jehp101.pdf":2025466,"jehp102.pdf":2539181,"jehp107.pdf":3769466,"jehp103.pdf":2232858,"jehp105.pdf":10285590,"jehp109.pdf":2696885,"jehp111.pdf":3428354,"jehp110.pdf":2919978,"jehp112.pdf":2146397};
const SITE_ORIGIN='https://sindukuriteja.github.io',MAX_BYTES=512*1024*1024;
async function recover(bucket,name){
    let upload;
    try{
        const probe=await fetch('https://ncert.nic.in/textbook/pdf/'+name+'?edulearn_part=size',{headers:{Range:'bytes=0-0',Accept:'application/pdf','Accept-Encoding':'identity','Cache-Control':'no-cache'},redirect:'manual',signal:AbortSignal.timeout(60000)});
        const total=Number(probe.headers.get('content-range')?.match(/\/(\d+)$/)?.[1]);probe.body?.cancel().catch(()=>{});
        if(probe.status!==206||!total||total>MAX_BYTES)throw Error('The textbook source does not support download recovery');
        upload=await bucket.createMultipartUpload(name,{httpMetadata:{contentType:'application/pdf'},customMetadata:{source:'NCERT',academicYear:'2026-27'}});
        const parts=[];let offset=0;
        while(offset<total){
            const length=Math.min(5*1024*1024,total-offset),buffer=new Uint8Array(length);let got=0,attempt=0,lastFailure='',idleFailures=0;
            while(got<length&&attempt++<64&&idleFailures<4){
                const before=got;
                let reader;
                try{
                    const start=offset+got,end=Math.min(offset+length-1,start+1024*1024-1);
                    const r=await fetch('https://ncert.nic.in/textbook/pdf/'+name+`?edulearn_part=${start}-${end}`,{headers:{Range:`bytes=${start}-${end}`,Accept:'application/pdf','Accept-Encoding':'identity','Cache-Control':'no-cache'},redirect:'manual',signal:AbortSignal.timeout(30000)});
                    if(r.status!==206||!r.headers.get('content-range')?.startsWith(`bytes ${start}-`)){r.body?.cancel().catch(()=>{});throw Error('Invalid recovery range: '+r.status+' '+r.headers.get('content-range'));}
                    let received=0;reader=r.body.getReader();while(got<length&&received<end-start+1){const item=await reader.read();if(item.done)break;const n=Math.min(item.value.length,length-got,end-start+1-received);buffer.set(item.value.subarray(0,n),got);got+=n;received+=n;}
                }catch(e){lastFailure=e.message;}finally{reader?.cancel().catch(()=>{});}
                idleFailures=got===before?idleFailures+1:0;
            }
            if(got!==length)throw Error('Textbook recovery was interrupted: '+lastFailure);
            parts.push(await upload.uploadPart(parts.length+1,buffer));offset+=length;
        }
        await upload.complete(parts);return await validate(bucket,name);
    }catch(e){if(upload)await upload.abort().catch(()=>{});throw e;}
}
function headers(extra={}){return {'Access-Control-Allow-Origin':SITE_ORIGIN,'Access-Control-Allow-Methods':'GET, HEAD, OPTIONS','Access-Control-Allow-Headers':'Range','Access-Control-Expose-Headers':'Content-Length, Content-Range, Accept-Ranges, ETag, X-PDF-Cache','Vary':'Origin','X-Content-Type-Options':'nosniff',...extra};}
function error(message,status){return new Response(JSON.stringify({error:message}),{status,headers:headers({'Content-Type':'application/json','Cache-Control':'no-store'})});}
async function validate(bucket,name){
    const info=await bucket.head(name);if(!info||info.size<100||info.size>MAX_BYTES)throw Error('Invalid PDF size');
    const first=await bucket.get(name,{range:{offset:0,length:5}}),last=await bucket.get(name,{range:{suffix:Math.min(info.size,2048)}});
    if(!first||!last||await first.text()!=='%PDF-'||!(await last.text()).includes('%%EOF'))throw Error('The textbook download was incomplete');
    return info;
}
async function fill(bucket,name){
    const work=(async()=>{
        let lastError;
        for(let attempt=0;attempt<1;attempt++){
            try{
                const upstream=await fetch('https://ncert.nic.in/textbook/pdf/'+name,{headers:{Accept:'application/pdf','Accept-Encoding':'identity'},redirect:'manual',signal:AbortSignal.timeout(60000)});
                if(!upstream.ok||!upstream.headers.get('content-type')?.toLowerCase().includes('application/pdf')){upstream.body?.cancel().catch(()=>{});throw Error('NCERT did not return a PDF: '+upstream.status+' '+upstream.headers.get('content-type'));}
                const size=Number(upstream.headers.get('content-length'));if(size>MAX_BYTES){upstream.body?.cancel().catch(()=>{});throw Error('Textbook exceeds the supported size');}
                await bucket.put(name,upstream.body,{httpMetadata:{contentType:'application/pdf'},customMetadata:{source:'NCERT',academicYear:'2026-27'}});
                try{return await validate(bucket,name);}catch(e){await bucket.delete(name);throw e;}
            }catch(e){lastError=e;}
        }
        if(bucket.createMultipartUpload)return await recover(bucket,name);
        throw lastError||Error('The original textbook could not be downloaded');
    })();return await work;
}
function rangeFor(value,size){
    if(!value)return null;const m=/^bytes=(\d*)-(\d*)$/.exec(value);if(!m||(!m[1]&&!m[2]))return false;
    let start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2])),end=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>end||start>=size)return false;
    return {offset:start,length:end-start+1,end};
}
async function rangedOriginal(request,bucket,name){
    const metaKey='reader-v1/meta/'+name;
    let saved=await bucket.get(metaKey),meta=saved?JSON.parse(await saved.text()):VERIFIED_READER_SIZES[name]?{size:VERIFIED_READER_SIZES[name]}:null;
    if(!meta||!Number.isSafeInteger(meta.size)||meta.size<100||meta.size>MAX_BYTES){
        const probe=await fetch('https://ncert.nic.in/textbook/pdf/'+name+'?reader_probe=1',{headers:{Range:'bytes=0-4','Accept-Encoding':'identity'},redirect:'manual',signal:AbortSignal.timeout(20000)});
        const size=Number(probe.headers.get('content-range')?.split('/')[1]);
        if(probe.status!==206||!probe.headers.get('content-type')?.includes('application/pdf')||!Number.isSafeInteger(size)||size<100||size>MAX_BYTES){probe.body?.cancel().catch(()=>{});throw Error('Invalid original PDF metadata');}
        const first=await probe.text();if(first!=='%PDF-')throw Error('Original is not a PDF');
        async function boundary(start,end){const r=await fetch('https://ncert.nic.in/textbook/pdf/'+name+'?reader_boundary='+start,{headers:{Range:`bytes=${start}-${end}`,'Accept-Encoding':'identity'},redirect:'manual',signal:AbortSignal.timeout(20000)});if(r.status!==206||r.headers.get('content-range')!==`bytes ${start}-${end}/${size}`)throw Error('Invalid PDF boundary range');const b=await r.arrayBuffer();if(b.byteLength!==end-start+1)throw Error('Incomplete PDF boundary');return new TextDecoder().decode(b);}
        const last=await boundary(Math.max(0,size-2048),size-1);
        if(first!=='%PDF-'||!last.includes('%%EOF'))throw Error('Original is not a complete PDF');
        meta={size};await bucket.put(metaKey,JSON.stringify(meta),{httpMetadata:{contentType:'application/json'}});
    }
    const range=rangeFor(request.headers.get('Range'),meta.size);
    if(range===false)return new Response(null,{status:416,headers:headers({'Content-Range':`bytes */${meta.size}`})});
    const h=headers({'Content-Type':'application/pdf','Content-Disposition':`inline; filename="${name}"`,'Accept-Ranges':'bytes','Content-Length':String(range?range.length:meta.size),'Cache-Control':'public, max-age=86400','Cross-Origin-Resource-Policy':'cross-origin','Content-Security-Policy':`frame-ancestors 'self' ${SITE_ORIGIN}`,'X-PDF-Cache':'RANGE-READER'});
    if(range)h['Content-Range']=`bytes ${range.offset}-${range.end}/${meta.size}`;
    if(request.method==='HEAD')return new Response(null,{status:range?206:200,headers:h});
    if(range&&range.length<=2*1024*1024){
        const chunkKey=`reader-v1/chunk/${name}/${range.offset}-${range.end}`;
        const cached=await bucket.get(chunkKey);if(cached&&cached.size===range.length)return new Response(cached.body,{status:206,headers:{...h,'X-PDF-Cache':'RANGE-HIT'}});
        let lastError;
        for(let attempt=0;attempt<3;attempt++)try{
            const sourceHost=attempt===1?'www.ncert.nic.in':'ncert.nic.in';
            const r=await fetch('https://'+sourceHost+'/textbook/pdf/'+name+`?reader_chunk=${range.offset}-${range.end}`,{headers:{Range:`bytes=${range.offset}-${range.end}`,'Accept-Encoding':'identity'},redirect:'manual',signal:AbortSignal.timeout(20000)});
            if(r.status!==206||!r.headers.get('content-type')?.includes('application/pdf')||r.headers.get('content-range')!==h['Content-Range']){r.body?.cancel().catch(()=>{});throw Error('Invalid original PDF range');}
            const bytes=await r.arrayBuffer();if(bytes.byteLength!==range.length)throw Error('Incomplete original PDF range');
            await bucket.put(chunkKey,bytes,{httpMetadata:{contentType:'application/pdf'}});return new Response(bytes,{status:206,headers:h});
        }catch(e){lastError=e;}
        throw lastError;
    }
    let cursor=range?range.offset:0;const last=range?range.end:meta.size-1;let cancelled=false;
    const stream=new ReadableStream({
        async pull(controller){
            if(cancelled)return;
            if(cursor>last){controller.close();return;}
            try{
                const end=Math.min(last,cursor+2*1024*1024-1);
                const part=await rangedOriginal(new Request(request.url,{headers:{Range:'bytes='+cursor+'-'+end}}),bucket,name);
                if(part.status!==206)throw Error('Original PDF chunk unavailable');
                const bytes=new Uint8Array(await part.arrayBuffer());
                if(bytes.length!==end-cursor+1)throw Error('Incomplete original PDF range');
                if(cancelled)return;controller.enqueue(bytes);cursor=end+1;
                if(cursor>last)controller.close();
            }catch(e){if(!cancelled)controller.error(e);}
        },cancel(){cancelled=true;}
    });
    let body=stream;if(typeof FixedLengthStream==='function'){const fixed=new FixedLengthStream(range?range.length:meta.size);stream.pipeTo(fixed.writable).catch(()=>{});body=fixed.readable;}
    return new Response(body,{status:range?206:200,headers:h});
}

export default {
    async fetch(request,env){
        const url=new URL(request.url),origin=request.headers.get('Origin');
        if(origin&&origin!==SITE_ORIGIN&&origin!==url.origin)return error('This PDF service is connected to the EduLearn website.',403);
        if(url.pathname==='/api/admin/ncert-pdf'){
            if(!env.PDF_UPLOAD_KEY||request.headers.get('Authorization')!=='Bearer '+env.PDF_UPLOAD_KEY)return error('Not authorized',401);
            if(request.method!=='PUT')return error('Method not supported',405);
            const name=url.searchParams.get('file'),size=Number(request.headers.get('Content-Length'));
            if(!allowed.has(name)||size<100||size>MAX_BYTES||request.headers.get('Content-Type')!=='application/pdf')return error('Invalid textbook upload',400);
            if(!env.PDFS)return error('Textbook storage is not ready',503);
            try{await env.PDFS.put(name,request.body,{httpMetadata:{contentType:'application/pdf'},customMetadata:{source:'NCERT',academicYear:'2026-27'}});const info=await validate(env.PDFS,name);return Response.json({file:name,bytes:info.size,status:'ready'},{headers:headers({'Cache-Control':'no-store'})});}catch{await env.PDFS.delete(name);return error('The textbook upload was incomplete',422);}
        }
        if(!['GET','HEAD','OPTIONS'].includes(request.method))return error('Method not supported',405);
        if(request.method==='OPTIONS')return new Response(null,{status:204,headers:headers({'Access-Control-Max-Age':'86400'})});
        if(url.pathname==='/api/health')return Response.json({service:'edulearn-textbooks',status:'ok',academicYear:'2026-27',chapterFiles:FILES.length,rangeReader:true,maxOriginalBytes:MAX_BYTES,verifiedRangeOriginals:Object.keys(VERIFIED_READER_SIZES).length,storage:env.PDFS?'ready':'unavailable'},{headers:headers({'Cache-Control':'no-store'})});
        if(url.pathname==='/')return new Response('<!doctype html><meta name="viewport" content="width=device-width"><title>EduLearn PDF service</title><main style="font:18px system-ui;max-width:42rem;margin:12vh auto;padding:24px"><h1>EduLearn textbook PDF service</h1><p>Original PDFs are supplied to the in-page reader.</p><a href="https://sindukuriteja.github.io/edurev-platform-site/">Open EduLearn</a></main>',{headers:{'Content-Type':'text/html; charset=utf-8'}});
        if(url.pathname!=='/api/ncert-pdf')return error('Not found',404);
        const name=url.searchParams.get('file');if(!allowed.has(name))return error('This chapter is not in the verified textbook catalogue.',404);
        if(!env.PDFS)return error('Textbook storage is not ready.',503);
        try{
            if(url.searchParams.get('stream')==='1')return await rangedOriginal(request,env.PDFS,name);
            let info=await env.PDFS.head(name),cache='HIT';
            if(!info){cache='MISS';info=await fill(env.PDFS,name);}else try{info=await validate(env.PDFS,name);}catch{await env.PDFS.delete(name);cache='MISS';info=await fill(env.PDFS,name);}
            const range=rangeFor(request.headers.get('Range'),info.size);
            if(range===false)return new Response(null,{status:416,headers:headers({'Content-Range':`bytes */${info.size}`})});
            const h=headers({'Content-Type':'application/pdf','Content-Disposition':`inline; filename="${name}"`,'Accept-Ranges':'bytes','Content-Length':String(range?range.length:info.size),'Cache-Control':'public, max-age=86400','ETag':info.httpEtag||'"'+info.etag+'"','X-PDF-Cache':cache,'Cross-Origin-Resource-Policy':'cross-origin','Content-Security-Policy':`frame-ancestors 'self' ${SITE_ORIGIN}`});
            if(range)h['Content-Range']=`bytes ${range.offset}-${range.end}/${info.size}`;
            const object=request.method==='HEAD'?null:await env.PDFS.get(name,range?{range:{offset:range.offset,length:range.length}}:undefined);
            if(request.method!=='HEAD'&&!object)return error('The textbook cache was refreshed. Retry the PDF.',503);
            return new Response(object?object.body:null,{status:range?206:200,headers:h});
        }catch(e){console.error('PDF service failure',name,e.message);return error('The original textbook is temporarily unavailable. Retry the PDF. '+(['Invalid original PDF metadata','Invalid PDF boundary range','Incomplete PDF boundary','Original is not a complete PDF','Original is not a PDF','Invalid original PDF range','Incomplete original PDF range','Original did not provide the requested PDF range'].includes(e.message)?e.message:'Source download interruption: '+String(e.message).replace(/https?:\/\/[^ ]+/g,'source').slice(0,100)),502);}
    }
};
