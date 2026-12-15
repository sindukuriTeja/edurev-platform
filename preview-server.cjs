/* Local preview and on-demand NCERT reader. No arbitrary remote URLs are accepted. */
const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const root=__dirname,port=Number(process.env.EDULEARN_PORT||8091),cache=path.join(root,'textbooks','cache');
const allowed=new Set(['pdf-allowlist.json','additional-pdf-allowlist.json'].flatMap(name=>JSON.parse(fs.readFileSync(path.join(root,'curriculum-audit',name)))));
const inFlight=new Map();fs.mkdirSync(cache,{recursive:true});
function valid(file){try{const fd=fs.openSync(file,'r');try{const size=fs.fstatSync(fd).size;if(size<100||size>512*1024*1024)return false;const head=Buffer.alloc(5),tail=Buffer.alloc(Math.min(size,2048));fs.readSync(fd,head,0,5,0);fs.readSync(fd,tail,0,tail.length,size-tail.length);return head.toString()==='%PDF-'&&tail.includes(Buffer.from('%%EOF'));}finally{fs.closeSync(fd);}}catch{return false;}}
function curl(file,name){return new Promise(resolve=>{const child=spawn('curl.exe',['--fail','--location','--max-redirs','2','--proto','=https','--connect-timeout','12','--max-time','35','--continue-at','-','--silent','--show-error','--output',file,'https://ncert.nic.in/textbook/pdf/'+name],{windowsHide:true,stdio:'ignore'});child.on('error',()=>resolve(false));child.on('close',code=>resolve(code===0));});}
async function download(name){
    const file=path.join(cache,name);if(valid(file))return file;
    if(inFlight.has(name))return inFlight.get(name);
    const job=(async()=>{const partial=file+'.part';for(let attempt=0;attempt<7;attempt++){
        await curl(partial,name);
        if(valid(partial)){fs.renameSync(partial,file);return file;}
        if(fs.existsSync(partial)&&fs.statSync(partial).size>512*1024*1024){fs.unlinkSync(partial);break;}
    }throw Error('The official chapter is temporarily unavailable. Select Original PDF to retry.');})();
    inFlight.set(name,job);try{return await job;}finally{inFlight.delete(name);}
}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.pdf':'application/pdf','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.md':'text/plain; charset=utf-8'};
function sendFile(req,res,file){
    const size=fs.statSync(file).size,mime=types[path.extname(file)]||'application/octet-stream';
    const headers={'Content-Type':mime,'Accept-Ranges':'bytes','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'};
    const range=req.headers.range;let start=0,end=size-1,status=200;
    if(range){const m=/^bytes=(\d*)-(\d*)$/.exec(range);if(!m){res.writeHead(416,{'Content-Range':`bytes */${size}`});return res.end();}
        if(!m[1])start=Math.max(0,size-Number(m[2]));else start=Number(m[1]);if(m[1]&&m[2])end=Math.min(end,Number(m[2]));
        if(start>end||start>=size){res.writeHead(416,{'Content-Range':`bytes */${size}`});return res.end();}status=206;headers['Content-Range']=`bytes ${start}-${end}/${size}`;
    }
    headers['Content-Length']=end-start+1;res.writeHead(status,headers);if(req.method==='HEAD')return res.end();fs.createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res);
}
const server=http.createServer(async(req,res)=>{
    try{
        if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
        const url=new URL(req.url,'http://127.0.0.1');
        if(url.pathname==='/api/health'){res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify({app:'edulearn',academicYear:'2026–27'}));}
        if(url.pathname==='/api/ncert-pdf'){
            const name=url.searchParams.get('file');if(!allowed.has(name)){res.writeHead(404);return res.end('Chapter not in the curriculum catalogue.');}
            return sendFile(req,res,await download(name));
        }
        let requested=decodeURIComponent(url.pathname);if(requested==='/')requested='/index.html';
        if(requested.split(/[\\/]/).some(s=>s==='..'||s.startsWith('.'))){res.writeHead(403);return res.end();}
        const file=path.resolve(root,'.'+requested);
        if(!file.startsWith(root+path.sep)||!types[path.extname(file)]||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end('Not found');}
        sendFile(req,res,file);
    }catch(error){if(!res.headersSent){res.writeHead(502,{'Content-Type':'text/plain; charset=utf-8'});res.end(error.message);}else res.destroy();}
});
if(require.main===module)server.listen(port,'127.0.0.1',()=>console.log(`EduLearn preview: http://127.0.0.1:${port}/`));
module.exports={server,valid,allowed};
