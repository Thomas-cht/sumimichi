// Serveur de l'atelier : node atelier/serveur.mjs, puis http://localhost:4174
// Il sert l'application, sert ce dossier sous /outil/, et enregistre les images peintes dans img/ (ou img-essai/ avec &essai=1).
import {createServer} from 'node:http';import {readFile,writeFile,mkdir} from 'node:fs/promises';import {join,normalize,basename,dirname,sep} from 'node:path';import {fileURLToPath} from 'node:url';
const ici=dirname(fileURLToPath(import.meta.url)),dir=dirname(ici),T={html:'text/html;charset=utf-8',css:'text/css;charset=utf-8',js:'text/javascript;charset=utf-8',webp:'image/webp',png:'image/png'};
createServer(async(q,r)=>{try{const u=new URL(q.url,'http://x');let p=decodeURIComponent(u.pathname);
  if(q.method==='POST'&&p==='/img'){const n=basename(u.searchParams.get('n')||'');if(!/^[\w-]+\.webp$/.test(n))return r.writeHead(400).end();const b=[];for await(const c of q)b.push(c);const d=join(dir,u.searchParams.get('essai')?'img-essai':'img');await mkdir(d,{recursive:true});await writeFile(join(d,n),Buffer.concat(b));return r.writeHead(200).end('ok')}
  if(p.endsWith('/'))p+='index.html';const o=p.startsWith('/outil/'),racine=o?ici:dir,f=normalize(join(racine,o?p.slice(7):p));if(!f.startsWith(racine+sep))return r.writeHead(403).end();
  const b=await readFile(f);r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain','cache-control':'no-store'}).end(b)}catch{r.writeHead(404).end()}}).listen(4174,'127.0.0.1',()=>console.log('Atelier : http://localhost:4174'));
