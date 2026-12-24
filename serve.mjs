// Petit serveur local pour essayer l'appli : node serve.mjs, puis http://localhost:4173
import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';import {fileURLToPath} from 'node:url';import {dirname,join,basename} from 'node:path';
const dir=dirname(fileURLToPath(import.meta.url)),T={html:'text/html',css:'text/css',js:'text/javascript'};
createServer(async(q,r)=>{const f=basename(new URL(q.url,'http://x').pathname)||'index.html';try{const b=await readFile(join(dir,f));r.writeHead(200,{'content-type':(T[f.split('.').pop()]||'text/plain')+';charset=utf-8','cache-control':'no-store'});r.end(b)}catch{r.writeHead(404);r.end()}}).listen(4173,'127.0.0.1');
