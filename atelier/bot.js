// Robot de test : joue une séance entière. err = part d'erreurs, jit = tremblement du doigt
(()=>{const ST=window.__st||=window.setTimeout.bind(window),sl=ms=>new Promise(r=>ST(r,ms));window.__sl=sl;window.__speed=25;
window.setTimeout=(f,ms=0,...a)=>ST(f,ms/window.__speed,...a);
const AN=Element.prototype.animate;Element.prototype.animate=function(k,o){if(typeof o==='object'&&window.__speed>1)o={...o,duration:(o.duration||0)/window.__speed};return AN.call(this,k,o)};
const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];const log=window.__log={err:[],types:{}};
addEventListener('error',e=>log.err.push(e.message+' '+(e.filename||'').split('/').pop()+':'+e.lineno));addEventListener('unhandledrejection',e=>log.err.push('promesse '+(e.reason?.stack||e.reason).toString().slice(0,240)));
function draw(ch,jit=0){const s=q('#tb svg.box');if(!s||s.__d)return false;s.__d=1;const r=s.getBoundingClientRect(),k=r.width/109;const g=()=>(Math.random()+Math.random()+Math.random()-1.5)*jit;let t=0;const dx=g(),dy=g();
  for(const d of STROKES[ch]){const P=refPts(d);let ox=dx+g()*.5,oy=dy+g()*.5;const ev=p=>({clientX:r.left+(p[0]+ox+g()*.35)*k,clientY:r.top+(p[1]+oy+g()*.35)*k,timeStamp:t+=12,button:0,isPrimary:true,pointerId:1,preventDefault(){}});
    for(let a=0;a<14&&s.isConnected;a++){if(a===(jit>20?3:6)){jit=Math.min(jit,1);ox=dx*.3;oy=dy*.3}const n=qa('#tb svg.box g')[1].childElementCount;s.onpointerdown(ev(P[0]));P.forEach(p=>s.onpointermove(ev(p)));s.onpointerup(ev(P.at(-1)));if(qa('#tb svg.box g')[1]?.childElementCount>n||!qa('#tb svg.box g')[1])break}}
  return true}
window.__draw=draw;
const son=()=>[q('.call .rom')?.innerText,q('.call [data-say]')?.dataset.say],est=k=>{const[c,s]=son();return s?k===s:c&&rom(k)===c};
window.play=async(o={})=>{const err=o.err||0,jit=o.jit??1.2,bad=()=>Math.random()<err;let n=0,stuck=0,last='',types=[];const T0=performance.now();
  while(RUN&&n++<90000){const e=RUN.q[RUN.i];if(!e)break;if(q('#suite')&&o.etape)break;
    const id=RUN.i+'/'+RUN.q.length+q('.bx')?.innerHTML.length+(q('.ft')?.innerText||'')+qa('.gone,.ok,.pris,.mien,.vu,.fixe').length;
    if(id===last){if(++stuck>(o.max||1500)){log.err.push('BLOQUÉ '+RUN.id+' '+e.t+' '+(e.how||'')+' '+(e.k||''));return{stuck:e.t,types}}}else{stuck=0;last=id}
    if(types.at(-1)!==e.t)types.push(e.t);log.types[e.t]=(log.types[e.t]||0)+1;const ok=q('#ok'),go=q('.regle button');
    if(go){go.click();await sl(4);continue}
    if(ok&&(q('.fb')||e.t!=='build'&&!(e.t==='vivid'&&e.how==='build'))&&!ok.disabled){ok.click();await sl(3);continue}
    if(e.t==='choose'){const B=qa('.opts .op');if(!B[0]?.disabled)B[bad()?(e.a+1)%B.length:e.a]?.click()}
    else if(e.t==='intro'){if(q('#tb svg.box'))draw(e.k,jit)}
    else if(e.t==='trace'){draw(e.k,bad()?30:jit)}
    else if(e.t==='feu'){const r=q('.call .rom')?.innerText,k=e.ks.find(x=>rom(x)===r);if(k)draw(k,bad()?30:jit)}
    else if(e.t==='write'||e.t==='vivid'&&e.how==='write'){const j=qa('.cells span').findIndex(x=>x.classList.contains('cur'));if(j>=0)draw([...e.k][j],bad()?30:jit)}
    else if(e.t==='vivid'&&e.how==='read'){const B=qa('.opts .op');if(!B[0]?.disabled)B[bad()?(e.a+1)%B.length:e.a]?.click()}
    else if(e.t==='build'||e.t==='vivid'){const ans=e.ans||[...e.k],used=new Set();for(const x of ans){const i=e.tiles.findIndex((t,j)=>t===x&&!used.has(j));used.add(i);q(`[data-s="${i}"]`)?.click()}q('#ok')?.click()}
    else if(e.t==='pairs'){const a=q('[data-a]:not(.gone)');if(a){a.click();const w=bad()&&qa('[data-b]:not(.gone)').find(b=>b.dataset.b!==a.dataset.a);(w||q(`[data-b="${a.dataset.a}"]`)).click()}}
    else if(e.t==='sprint'){const k=q('.huge span')?.innerText,c=e.items.find(x=>x.k===k&&x.opts.join()===qa('.opts .op').map(b=>b.innerText).join());if(c&&!q('.op.yes'))qa('.opts .op')[bad()?(c.a+1)%c.opts.length:c.a].click()}
    else if(e.t==='fish'){const F=qa('.fi:not(.got)'),is=b=>est(b.querySelector('.ja').innerText);const g=F.find(is),w=F.find(b=>!is(b));if(son().some(Boolean)&&g)(bad()&&w?w:g).click()}
    else if(e.t==='karuta'){const g=qa('.kc').find(b=>est(b.dataset.k2));if(g&&!bad())g.click()}
    else if(e.t==='lantern'){const k=q('.air .la:not(.eteinte) text')?.textContent,c=e.items.find(x=>x.k===k&&x.opts.join()===qa('.lo .op').map(b=>b.innerText).join());if(c&&!q('.lo .yes'))qa('.lo .op')[bad()?(c.a+1)%c.opts.length:c.a].click()}
    else if(e.t==='memory'){const a=q('.mc:not(.ok):not(.vu)');if(a){a.click();const m=qa(`.mc[data-p="${a.dataset.p}"]`).find(b=>b!==a),w=qa('.mc:not(.ok)').find(b=>b!==a&&b!==m);(bad()&&w||m).click()}}
    else if(e.t==='case'){const k=q('.indice b')?.innerText,B=qa('.ob:not(.vu)');if(k){(bad()&&B.find(b=>b.dataset.o!==k)||B.find(b=>b.dataset.o===k))?.click()}}
    else if(e.t==='signs'){const h=q('.hud .call b')?.innerText||'',B=qa('.sh:not(.vu)'),g=B.find(b=>phon(b.dataset.o)===h);(bad()?B[0]:g)?.click()}
    else if(e.t==='fusees'){const F=qa('.fus:not(.tombe)'),g=F.find(b=>est(b.dataset.f)),w=F.find(b=>b!==g);if(g)(bad()&&w?w:g).click()}
    else if(e.t==='saut'){const F=qa('.ici .pierre:not(.coule)'),g=F.find(b=>est(b.dataset.p)),w=F.find(b=>b!==g);if(g)(bad()&&w?w:g).click()}
    else if(e.t==='taiko'){const k=q('.notet:not(.don):not(.rate)')?.innerText,B=qa('.cote');if(k){const g=B.find(b=>b.innerText===rom(k));(bad()?B.find(b=>b!==g):g)?.click()}}
    else if(e.t==='masque'){const B=qa('.mq:not(.vu)'),g=B.find(b=>b.dataset.i==='1');if(!q('.gagne'))(bad()?B.find(b=>b!==g):g)?.click()}
    else if(e.t==='sushi'){const r=q('.cases .ici i')?.innerText,B=qa('.pla:not(.pris)'),is=b=>moraRom(b.innerText)===r||(r==='—'&&b.innerText==='ー');const g=B.find(is),w=B.find(b=>!is(b));(bad()&&w?w:g)?.click()}
    else if(e.t==='wagons'){const p=q('.hud .call b')?.innerText,k=e.mots.find(x=>phon(x)===p);if(k){const U=unites(k),j=qa('.voie .wag:not(.vide)').length,B=qa('.depot .wag:not(.parti)'),g=B.find(b=>b.innerText===U[j]);(bad()?B[0]:g)?.click()}}
    else if(e.t==='colis'){const k=q('.livre > .ja')?.innerText,B=qa('.mz'),g=B.find(b=>b.dataset.o===k);if(k&&!q('.ouverte'))(bad()?B.find(b=>b!==g):g)?.click()}
    else if(e.t==='dialog'){const T=TRAVEL[e.i],ask=q('.ask')?.innerText,l=T[4].find(x=>x[0]==='moi'&&x[1]===ask),B=qa('.opts .op:not(:disabled)');if(l&&B.length)(bad()?B[0]:B.find(b=>+b.dataset.x===l[2]))?.click()}
    await sl(4)}
  await sl(30);return{ms:Math.round(performance.now()-T0),n,types}};
// avance l'état : niveaux réussis jusqu'à un point donné
window.__etat=(h=99,k=99,m=99)=>{for(const[l,n]of[['h',h],['k',k],['m',m]])inLine(l).slice(0,n).forEach(v=>S.levels[v.id]={s:2,v:0});S.pace.m||={m:20,t:1}.m;S.pace.t=1;refresh();save()};
window.__jeu=async(t,ms=900)=>{RUN=null;route();document.querySelector('dialog')?.close();run(newRun('g-'+t,festGame(t)));await sl(300);q('.regle button')?.click();await sl(ms)};
})();
