// Vérifie le code avant une mise en ligne : syntaxe, noms déclarés deux fois, images manquantes. node atelier/verif.mjs
import {readFileSync as r,readdirSync,existsSync} from 'node:fs';import {execFileSync} from 'node:child_process';import {dirname,join} from 'node:path';import {fileURLToPath} from 'node:url';
const D=dirname(dirname(fileURLToPath(import.meta.url))),h=r(join(D,'index.html'),'utf8'),F=[...h.matchAll(/src="([^"]+\.js)"/g)].map(m=>m[1]),vus={};let faux=0;const non=m=>{faux++;console.log('PROBLÈME',m)};
for(const f of F){if(!existsSync(join(D,f))){non('absent '+f);continue}try{execFileSync(process.execPath,['--check',join(D,f)],{stdio:'pipe'})}catch(e){non(f+' : '+e.stderr.toString().split('\n').slice(0,5).join(' '))}
  const s=r(join(D,f),'utf8');for(const m of s.matchAll(/^(?:async )?(function|const|let)\s+(.*)$/gm)){let l=[];if(m[1]==='function')l=[m[2].match(/^[\w$]+/)[0]];else{let d=0,q='',c='',o=[];for(const x of m[2]){if(q){if(x===q)q='';continue}if('"\'`'.includes(x)){q=x;continue}if('([{'.includes(x))d++;if(')]}'.includes(x))d--;if(!d&&(x===','||x===';')){o.push(c);c='';if(x===';')break}else c+=x}o.push(c);l=o.map(x=>x.trim().match(/^[\w$]+/)?.[0]).filter(Boolean)}
    for(const n of l)(vus[n]||=[]).push(f)}}
for(const[n,l]of Object.entries(vus))if(l.length>1)non(`${n} déclaré dans ${l.join(', ')}`);
for(const m of h.matchAll(/href="([^":]+\.css)"/g))if(!existsSync(join(D,m[1])))non('absent '+m[1]);
console.log(`${F.length} scripts, ${Object.keys(vus).length} noms, ${readdirSync(join(D,'img')).length} images. ${faux?faux+' problème(s).':'Tout va bien.'}`);process.exit(faux?1:0);
