// Petit serveur local pour essayer l'appli : node serve.mjs, puis http://localhost:4173
import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';import {fileURLToPath} from 'node:url';import {dirname,join,normalize,sep} from 'node:path';
const dir=dirname(fileURLToPath(import.meta.url)),T={html:'text/html;charset=utf-8',css:'text/css;charset=utf-8',js:'text/javascript;charset=utf-8',webp:'image/webp'};
createServer(async(q,r)=>{try{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const f=normalize(join(dir,p));if(!f.startsWith(dir+sep))throw 0;
  const b=await readFile(f);r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream','cache-control':'no-store'});r.end(b)}catch{r.writeHead(404);r.end()}}).listen(4173,'127.0.0.1',()=>console.log('Sumimichi : http://localhost:4173'));
