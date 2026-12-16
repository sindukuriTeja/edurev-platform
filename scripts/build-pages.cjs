/* Export only public website assets, leaving research files and server code out. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..'),out=path.join(root,'dist-pages');
if(fs.existsSync(out)&&!fs.existsSync(path.join(out,'.nojekyll')))throw Error('Refusing to overwrite an unrelated output directory.');
fs.mkdirSync(out,{recursive:true});
const files=new Set(['index.html']);
function add(relative){
    const name=relative.split(/[?#]/)[0];if(!name||/^(?:https?:|data:|about:|mailto:)/.test(name))return;
    const full=path.resolve(root,name);if(!full.startsWith(root+path.sep)||!fs.statSync(full).isFile())throw Error('Invalid public asset: '+name);files.add(name);
}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const m of html.matchAll(/<(?:script|img|iframe)\b[^>]*\bsrc="([^"]+)"/g))add(m[1]);
for(const m of html.matchAll(/<link\b[^>]*\bhref="([^"]+)"/g))add(m[1]);
for(const file of files)if(file.endsWith('.css'))for(const m of fs.readFileSync(path.join(root,file),'utf8').matchAll(/url\(\s*['"]?([^)'"\s]+)['"]?\s*\)/g))if(!/^(?:https?:|data:)/.test(m[1]))add(path.join(path.dirname(file),m[1]));
const c={window:{}};vm.createContext(c);for(const name of ['syllabus.js','syllabus-full.js','cisce-curriculum.js','textbook-library.js','cisce-textbook-manifest.js','cisce-textbook-loader.js'])vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),c,{filename:name});
vm.runInContext(fs.readFileSync(path.join(root,'igcse-textbook-pdfs.js'),'utf8'),c);
for(const book of c.window.IGCSE_TEXTBOOK_PDFS.books)if(book.kind==='full-text'){
    const raw=fs.readFileSync(path.join(root,book.file));
    if(require('crypto').createHash('sha256').update(raw).digest('hex')!==book.sha256)throw Error('IGCSE textbook hash mismatch');
    add(book.file);
}
for(const book of Object.values(c.window.TEXTBOOK_LIBRARY))for(const chapter of Object.values(book.chapters))add(chapter.file);
for(const book of c.window.CISCE_TEXTBOOK_MANIFEST.books){const file=fs.readFileSync(path.join(root,book.file));if(file.subarray(0,5).toString()!=='%PDF-'||!file.subarray(-2048).includes(Buffer.from('%%EOF'))||require('crypto').createHash('sha256').update(file).digest('hex')!==book.sha256)throw Error('Published textbook failed PDF/hash verification: '+book.file);}
let bytes=0;
for(const file of files){const target=path.join(out,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(path.join(root,file),target);bytes+=fs.statSync(target).size;}
const workflow=path.join(out,'.github/workflows/pages.yml');fs.mkdirSync(path.dirname(workflow),{recursive:true});fs.copyFileSync(path.join(root,'deployment/github-pages.yml'),workflow);
fs.writeFileSync(path.join(out,'.nojekyll'),'');
fs.writeFileSync(path.join(out,'README.md'),'# EduLearn website\n\nPublic static deployment assets. The full source project is maintained separately.\n');
if(/(?:src|href)="\/(?!\/)/.test(html))throw Error('Root-relative links would break the GitHub Pages project path.');
console.log(JSON.stringify({output:out,files:files.size+2,megabytes:Math.round(bytes/1024/1024*100)/100}));
