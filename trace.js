// Zone de tracé : l'encre de l'élève reste sur la feuille ; chaque trait est comparé au trait de référence
// (longueur, début, fin, forme, direction, place, ordre). s = exigence, de 0 (souple) à 1 (stricte).
const NS='http://www.w3.org/2000/svg', N=32, LAB=document.getElementById('lab'), CACHE={};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const plen=p=>{let s=0;for(let i=1;i<p.length;i++)s+=dist(p[i-1],p[i]);return s};
function resample(p,n=N){
  const L=plen(p);if(L<.01)return Array(n).fill(p[0]);
  const out=[p[0]];let acc=0,want=L/(n-1);
  for(let i=1;i<p.length;i++){const d=dist(p[i-1],p[i]);
    while(d>0&&acc+d>=want-1e-9&&out.length<n){const t=(want-acc)/d;out.push([p[i-1][0]+(p[i][0]-p[i-1][0])*t,p[i-1][1]+(p[i][1]-p[i-1][1])*t]);want+=L/(n-1)}
    acc+=d}
  while(out.length<n)out.push(p[p.length-1]);return out}
function refPts(d){
  if(CACHE[d])return CACHE[d];
  const e=document.createElementNS(NS,'path');e.setAttribute('d',d);LAB.append(e);
  const L=e.getTotalLength(),p=[];for(let i=0;i<N;i++){const q=e.getPointAtLength(L*i/(N-1));p.push([q.x,q.y])}
  e.remove();return CACHE[d]=p}
const mean=(a,b)=>a.reduce((s,p,i)=>s+dist(p,b[i]),0)/a.length;
const mid=p=>[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length];
const shift=(p,v)=>p.map(q=>[q[0]-v[0],q[1]-v[1]]), center=p=>shift(p,mid(p));
// lisse le tremblement de la main avant de mesurer
function smooth(user){let u=resample(user);for(let z=0;z<3;z++)u=u.map((p,i)=>i&&i<N-1?[(u[i-1][0]+2*p[0]+u[i+1][0])/4,(u[i-1][1]+2*p[1]+u[i+1][1])/4]:p);return u}
// le modèle est lissé de la même façon, sinon les zigzags (そ, る, ね) paraissent trop courts
const SOFT={}, softRef=d=>SOFT[d]||=smooth(refPts(d));
// Encre gardée : le tremblement est lissé, la place du trait ne change pas
function tidy(u){let p=u;for(let z=0;z<(u.length>12?3:u.length>5?1:0);z++)p=p.map((q,i)=>i&&i<p.length-1?[(p[i-1][0]+2*q[0]+p[i+1][0])/4,(p[i-1][1]+2*q[1]+p[i+1][1])/4,q[2]]:q);return p}
// écart moyen de direction, en degrés
function turn(u,r){let s=0,n=0;for(let i=4;i<N;i+=3){const a=Math.atan2(u[i][1]-u[i-4][1],u[i][0]-u[i-4][0]),b=Math.atan2(r[i][1]-r[i-4][1],r[i][0]-r[i-4][0]);let d=Math.abs(a-b);if(d>Math.PI)d=2*Math.PI-d;s+=d;n++}return s/n*180/Math.PI}
// Le trait suit-il bien le modèle, mais en s'arrêtant avant la fin ? Renvoie la part du modèle parcourue.
function reach(u,r){const at=q=>{const x=q*(N-1),i=Math.min(N-2,Math.floor(x)),t=x-i;return[r[i][0]+(r[i+1][0]-r[i][0])*t,r[i][1]+(r[i+1][1]-r[i][1])*t]};
  const u0=shift(u,u[0]),r0=r[0];let best=1,low=1e9,full=0;
  for(let p=.3;p<=1.001;p+=.05){let s=0;for(let i=0;i<N;i++){const q=at(p*i/(N-1));s+=Math.hypot(u0[i][0]-q[0]+r0[0],u0[i][1]-q[1]+r0[1])}s/=N;if(s<low){low=s;best=p}full=s}
  return low<full*.62?best:1}
// Résultat : {ok, why, D} ; why = court | long | sens | forme | place
function judge(user,d,{mode='mem',s=.4,off=null}={}){
  const r=softRef(d),Lr=plen(r),g=mode!=='mem',small=Lr<24;
  let u=smooth(user);const Lu=plen(u),raw=u;if(off&&!g)u=shift(u,off);
  const D=mean(u,r);if(Lu<2)return{ok:false,why:'court',D:99};
  const closed=dist(r[0],r[N-1])<Lr*.25,uc=center(u),rc=center(r),C=mean(uc,rc),R=mean([...uc].reverse(),rc),ratio=Lu/Lr;
  const tolC=Math.min(g?10:12.5,5.5+.08*Lr)-s*(2.2+.03*Lr);
  if(!closed&&R<C*.7&&R<tolC*1.4)return{ok:false,why:'sens',D};
  if(ratio<(small?.5:.74)+.08*s||(!small&&reach(raw,r)<.84))return{ok:false,why:C<tolC*1.8||ratio<.5?'court':'forme',D};
  if(ratio>(small?2.6:1.65)-.3*s)return{ok:false,why:C<tolC*1.5?'long':'forme',D};
  if(C>tolC||turn(u,r)>(small?62:47)-17*s)return{ok:false,why:'forme',D};
  const tolD=g?12-4*s:(off?19:25)-8*s,ends=g?16-6*s:(off?23:29)-10*s;
  return D>tolD||dist(u[0],r[0])>ends||dist(u[N-1],r[N-1])>ends+1?{ok:false,why:'place',D}:{ok:true,D}}
function check(user,ds,i,o){
  const a=judge(user,ds[i],o);
  for(let j=i+1;j<ds.length;j++){const b=judge(user,ds[j],o);if(b.ok&&(!a.ok||(b.D<a.D*.5&&a.D>7)))return{ok:false,why:'ordre'}}
  return a}
// Décalage moyen des traits déjà posés : un signe écrit un peu à côté reste un signe juste
function drift(drawn,ds){if(!drawn.length)return null;const v=drawn.map((u,i)=>{const a=mid(resample(u)),b=mid(refPts(ds[i]));return[a[0]-b[0],a[1]-b[1]]}),m=mid(v),l=Math.hypot(...m),k=l>10?10/l:1;return[m[0]*k,m[1]*k]}
// Précision du signe entier, de 0 à 100. Un écart qu'un doigt ne peut pas éviter ne coûte rien : 100 % est atteignable au téléphone.
function score(drawn,ds){const off=drift(drawn,ds),z=size(drawn,ds);let s=0,w=0;drawn.forEach((u,i)=>{const r=softRef(ds[i]),p=shift(smooth(u),off),L=Math.max(12,plen(r)),fit=center(p).map(([x,y])=>[x*z,y*z]);s+=L*(.75*mean(fit,center(r))+.25*mean(p,r));w+=L});return Math.max(0,Math.round(100-11.5*Math.max(0,s/w-2.2)))}
// Écrire un peu plus petit ou plus grand que le modèle n'est pas une faute
function size(drawn,ds){const all=ps=>{const m=mid(ps.flat());return Math.sqrt(ps.flat().reduce((s,q)=>s+dist(q,m)**2,0)/ps.flat().length)},k=all(ds.map(refPts))/(all(drawn.map(u=>resample(u)))||1);return Math.max(.8,Math.min(1.3,k))}
// Une fois le signe fini : le dessin ressemble-t-il davantage à un autre signe du même alphabet ?
const SMALL='ぁぃぅぇぉっゃゅょァィゥェォッャュョ';
function lookalike(drawn,ch){
  if(SMALL.includes(ch)||ch==='ー')return null;
  const cost=ds=>drawn.reduce((s,u,i)=>{const r=refPts(ds[i]),p=resample(u);return s+mean(center(p),center(r))+.3*mean(p,r)},0)/drawn.length;
  const kata=c=>c>='ァ',mine=cost(STROKES[ch]);let best=null,low=mine*.72;
  if(mine>2.2)for(const[c,ds]of Object.entries(STROKES))if(c!==ch&&c!=='ー'&&!SMALL.includes(c)&&kata(c)===kata(ch)&&ds.length===drawn.length){const k=cost(ds);if(k<low){low=k;best=c}}
  return best}

// ---------- l'encre ----------
// Trait de pinceau : épais quand la main ralentit, fin quand elle file. p = [[x, y, temps], ...]
function brush(p,ended){
  const f=x=>x.toFixed(1),dot=(x,y,r)=>`M${f(x-r)} ${f(y)}a${f(r)} ${f(r)} 0 1 1 ${f(2*r)} 0a${f(r)} ${f(r)} 0 1 1 ${f(-2*r)} 0z`;
  if(p.length<2)return dot(p[0][0],p[0][1],2.6);
  let w=[],v=0;const L=plen(p);
  for(let i=0;i<p.length;i++){const a=p[Math.max(0,i-1)],q=p[i],dt=Math.max(4,(q[2]||0)-(a[2]||0));v=v*.7+.3*dist(a,q)/dt;w.push(3.7-Math.min(1.9,v*7))}
  const fast=v>.09;let run=0,out='';
  for(let i=0;i<p.length;i++){if(i)run+=dist(p[i-1],p[i]);let r=w[i]*Math.min(1,.62+run/9);if(ended&&fast&&L>14)r*=Math.min(1,.3+(L-run)/12);w[i]=r}
  for(let i=0;i<p.length;i++){const[x,y]=p[i];out+=dot(x,y,w[i]);
    if(i){const[a,b]=p[i-1],l=dist(p[i-1],p[i]);if(l>.05){const nx=-(y-b)/l,ny=(x-a)/l,r=w[i-1],q=w[i];out+=`M${f(a+nx*r)} ${f(b+ny*r)}L${f(a-nx*r)} ${f(b-ny*r)}L${f(x-nx*q)} ${f(y-ny*q)}L${f(x+nx*q)} ${f(y+ny*q)}z`}}}
  return out}

const WHY={sens:'Bon trait, mais dans l’autre sens.',ordre:'Ce trait vient plus tard.',forme:'La forme ne correspond pas encore.',place:'Bonne forme, mais pas au bon endroit.',court:'Trait pas terminé : va jusqu’au bout.',long:'Trait trop long : arrête-toi plus tôt.'};
const AID=['','Pars du point rouge.','Suis la flèche.','Repasse sur le modèle rouge.','Regarde le geste, puis refais-le.'];
const GRID='<path class="gd" d="M54.5 5V104M5 54.5H104"/>';
const inkPaths=(ds,cls='ink')=>ds.map(d=>`<path class="${cls}" d="${d}"/>`).join('');
const demoPaths=(ds,cls='')=>{let w=0;return ds.map(d=>{const t=Math.max(.3,plen(refPts(d))/110),s=`<path class="ink draw ${cls}" pathLength="1" style="--t:${t}s;--w:${w}s" d="${d}"/>`;w+=t+.2;return s}).join('')};
const demoTime=ds=>ds.reduce((w,d)=>w+Math.max(.3,plen(refPts(d))/110)+.2,0)*1000+700;
// Flèche posée sur le début du trait
function arrow(d){const r=refPts(d),L=plen(r),n=Math.max(7,Math.min(N-1,Math.round((N-1)*Math.min(1,Math.max(.4,16/L))))),p=r.slice(0,n+1),a=p[n],b=p[n-3],t=Math.atan2(a[1]-b[1],a[0]-b[0]),w=q=>`${(a[0]-6.5*Math.cos(t+q)).toFixed(1)} ${(a[1]-6.5*Math.sin(t+q)).toFixed(1)}`;
  return`<path class="ar" d="M${p.map(q=>q.map(x=>x.toFixed(1)).join(' ')).join('L')}M${w(.55)}L${a.map(x=>x.toFixed(1)).join(' ')}L${w(-.55)}"/>`}
// mode : guide (modèle visible), pale (modèle à peine visible), mem (de mémoire).
// done({ok, fails, hint, alike, score, drawn})
function traceBox(host,ch,o,done){
  const{mode,s=.4,onInk}=typeof o==='string'?{mode:o}:o,ds=STROKES[ch];
  let i=0,fails=0,here=0,hint=false,drawn=[],pts=null,live=null,demo=0,over=false;
  host.innerHTML=`<svg class="box" viewBox="0 0 109 109" role="img" aria-label="Feuille où tracer le signe">${GRID}<g></g><g></g><g></g></svg><p class="tip" aria-live="polite"></p>`;
  const svg=host.firstChild,[A,B,C]=svg.querySelectorAll('g'),tip=host.lastChild;
  const say=(t,ko)=>{tip.textContent=t;tip.className='tip'+(ko?' ko':'')};
  const rung=()=>mode==='guide'?Math.min(4,here+1):Math.min(4,here);// aide affichée pour le trait en cours
  function paint(){
    let h=mode==='mem'?'':inkPaths(ds.slice(i),mode==='guide'?'gh':'gh pale');
    if(i<ds.length){const k=rung(),[x,y]=refPts(ds[i])[0];
      if(k>=3)h+=inkPaths([ds[i]],'hint');if(k===2||k===3)h+=arrow(ds[i]);
      if(k>=1)h+=`<circle cx="${x}" cy="${y}" r="4.4"/><text x="${x}" y="${y+2.2}">${i+1}</text>`}
    A.innerHTML=h}
  const inked=(u,cls='me')=>{const e=document.createElementNS(NS,'path');e.setAttribute('class',cls);e.setAttribute('d',brush(u,true));return e};
  const at=e=>{const r=svg.getBoundingClientRect();return[(e.clientX-r.left)*109/r.width,(e.clientY-r.top)*109/r.height,e.timeStamp]};
  function still(){clearTimeout(demo);if(demo){demo=0;C.innerHTML='';B.style.display='';paint()}}
  svg.onpointerdown=e=>{if(over||pts||e.button||e.isPrimary===false)return;e.preventDefault();still();try{svg.setPointerCapture(e.pointerId)}catch{}pts=[at(e)];live=inked(pts);C.append(live)};
  svg.onpointermove=e=>{if(!pts)return;const all=e.getCoalescedEvents?.()||[];for(const q of all.length?all:[e]){const p=at(q);if(dist(p,pts.at(-1))>.7)pts.push(p)}live.setAttribute('d',brush(pts));onInk?.(1)};
  svg.onpointercancel=()=>{pts=null;live?.remove();onInk?.(0)};
  svg.onpointerup=()=>{if(!pts)return;const u=pts,l=live;pts=null;onInk?.(0);
    if(plen(u)<3&&plen(refPts(ds[i]))>14)return void l.remove();// un doigt qui effleure la feuille ne compte pas
    const v=check(u,ds,i,{mode,s,off:drift(drawn,ds)});
    if(v.ok){const n=tidy(u);l.setAttribute('d',brush(n,true));B.append(l);drawn[i]=n;i++;here=0;paint();say(i<ds.length?`Trait ${i} sur ${ds.length}`:'');if(i===ds.length)end()}
    else{l.setAttribute('class','bad');setTimeout(()=>l.remove(),650);fails++;climb();say(WHY[v.why]+' '+AID[rung()],true)}};
  function climb(){here++;if(rung()>=3&&mode==='mem')hint=true;paint();if(rung()===4)show([ds[i]],'one')}
  function show(list,cls){clearTimeout(demo);C.innerHTML=demoPaths(list,cls);demo=setTimeout(()=>{demo=0;C.innerHTML='';B.style.display='';paint()},demoTime(list))}
  function end(){over=true;const p=score(drawn,ds),alike=mode==='mem'&&!hint?lookalike(drawn,ch):null,vague=mode==='mem'&&p<48+12*s;
    A.innerHTML=inkPaths(ds,'ref');say(`Précision : ${p} %`);
    setTimeout(()=>done({ok:!alike&&!hint&&!vague&&fails<=(s>.5?1+(ds.length>3):Math.max(2,ds.length)),fails,hint,alike,vague,score:p,drawn}),mode==='mem'?650:900)}
  paint();say(ds.length>1?`${ds.length} traits`:'1 trait');
  return{
    demo(){if(over)return;if(mode==='mem')hint=true;A.innerHTML='';B.style.display='none';show(ds)},
    help(){if(over)return;still();climb();say(AID[rung()],true)},
    clear(){if(over)return;still();i=0;here=0;drawn=[];B.innerHTML='';C.innerHTML='';paint();say('On reprend depuis le premier trait.')}}}
