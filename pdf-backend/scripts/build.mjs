import fs from 'node:fs';import path from 'node:path';import {fileURLToPath}from'node:url';
const root=fileURLToPath(new URL('..',import.meta.url)),out=path.join(root,'dist');
const files=JSON.parse(fs.readFileSync(path.join(root,'catalogue.json'),'utf8'));
if(files.some(x=>!/^\w+\.pdf$/.test(x)))throw Error('Invalid chapter filename');
const source=fs.readFileSync(path.join(root,'worker/pdf-service.js'),'utf8').replace('const FILES = []; // CATALOGUE_HERE','const FILES = '+JSON.stringify(files)+';');
fs.mkdirSync(path.join(out,'server'),{recursive:true});fs.mkdirSync(path.join(out,'.openai'),{recursive:true});
fs.writeFileSync(path.join(out,'server/index.js'),source);fs.copyFileSync(path.join(root,'.openai/hosting.json'),path.join(out,'.openai/hosting.json'));
console.log('Built textbook Worker for '+files.length+' original chapter files.');
