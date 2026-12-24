// Zone de tracé : compare chaque trait dessiné au trait de référence (forme, place, sens, ordre).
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
const center=p=>{const x=p.reduce((s,q)=>s+q[0],0)/p.length,y=p.reduce((s,q)=>s+q[1],0)/p.length;return p.map(q=>[q[0]-x,q[1]-y])};
// Résultat : {ok, why} ; why = 'sens' | 'forme' | 'place' | 'court'
function judge(user,d,mode){
  const r=refPts(d),Lr=plen(r);
  // lisse le tremblement de la main avant de mesurer
  let u=resample(user);for(let z=0;z<3;z++)u=u.map((p,i)=>i&&i<N-1?[(u[i-1][0]+2*p[0]+u[i+1][0])/4,(u[i-1][1]+2*p[1]+u[i+1][1])/4]:p);
  const Lu=plen(u);
  const g=mode==='guide',small=Lr<24,closed=dist(r[0],r[N-1])<Lr*.25;
  if(Lu<2)return{ok:false,why:'court',D:99};
  const uc=center(u),rc=center(r),rev=[...uc].reverse();
  const D=mean(u,r),C=mean(uc,rc),R=mean(rev,rc),ratio=Lu/Lr;
  const tolC=(g?5:6)+Lr*(g?.07:.085),tolD=g?15:25;
  if(R<C*.7&&!closed&&R<tolC)return{ok:false,why:'sens',D};
  const shape=Math.min(C,closed?R:99);
  if(shape>Math.min(tolC,g?13:17)||ratio>(small?3.2:2)||ratio<(small?.3:.5))return{ok:false,why:'forme',D};
  return D>tolD?{ok:false,why:'place',D}:{ok:true,D}}
function check(user,ds,i,mode){
  const a=judge(user,ds[i],mode);
  for(let j=i+1;j<ds.length;j++){const b=judge(user,ds[j],mode);
    if(b.ok&&(!a.ok||(mode==='guide'&&a.D>8&&b.D<a.D*.5)))return{ok:false,why:'ordre'}}
  return a}
// Une fois le signe fini : le dessin ressemble-t-il davantage à un autre signe du même alphabet ?
const SMALL='ぁぃぅぇぉっゃゅょァィゥェォッャュョ';
function lookalike(drawn,ch){
  if(SMALL.includes(ch)||ch==='ー')return null;
  const cost=ds=>drawn.reduce((s,u,i)=>{const r=refPts(ds[i]),p=resample(u);return s+mean(center(p),center(r))+.3*mean(p,r)},0)/drawn.length;
  const kata=c=>c>='ァ',mine=cost(STROKES[ch]);let best=null,low=mine*.72;
  if(mine>2.2)for(const[c,ds]of Object.entries(STROKES))if(c!==ch&&c!=='ー'&&!SMALL.includes(c)&&kata(c)===kata(ch)&&ds.length===drawn.length){const k=cost(ds);if(k<low){low=k;best=c}}
  return best}
const WHY={sens:'Bon trait, mais dans l’autre sens.',ordre:'Ce trait vient plus tard.',forme:'La forme ne correspond pas.',place:'Bonne forme, mais pas au bon endroit.',court:'Trait trop court.'};
const GRID='<line class="gd" x1="54.5" y1="3" x2="54.5" y2="106"/><line class="gd" x1="3" y1="54.5" x2="106" y2="54.5"/>';
const inkPaths=(ds,cls='ink')=>ds.map(d=>`<path class="${cls}" d="${d}"/>`).join('');
const demoPaths=ds=>{let w=0;return ds.map(d=>{const t=Math.max(.3,plen(refPts(d))/130),s=`<path class="ink draw" pathLength="1" style="--t:${t}s;--w:${w}s" d="${d}"/>`;w+=t+.18;return s}).join('')};
// mode : 'guide' (modèle visible) ou 'mem' (de mémoire). done({ok, fails, hint})
function traceBox(host,ch,mode,done){
  const ds=STROKES[ch];let i=0,fails=0,here=0,hint=false,drawn=[],pts=null,live=null,demo=0;
  host.innerHTML=`<svg class="box" viewBox="0 0 109 109" role="img" aria-label="Zone de tracé">${GRID}<g class="a"></g><g class="b"></g><g class="c"></g></svg><p class="tip" aria-live="polite"></p>`;
  const svg=host.firstChild,[A,B,C]=svg.querySelectorAll('g'),tip=host.lastChild;
  const say=(t,ko)=>{tip.textContent=t;tip.className='tip'+(ko?' ko':'')};
  function paint(){
    A.innerHTML=(mode==='guide'?inkPaths(ds.slice(i),'gh'):'')+(here>=2&&i<ds.length?inkPaths([ds[i]],'hint'):'');
    B.innerHTML=inkPaths(ds.slice(0,i));
    if(i<ds.length&&(mode==='guide'||here>=2)){const[x,y]=refPts(ds[i])[0];A.innerHTML+=`<circle cx="${x}" cy="${y}" r="4.4"/><text x="${x}" y="${y+2.2}">${i+1}</text>`}}
  const at=e=>{const r=svg.getBoundingClientRect();return[(e.clientX-r.left)*109/r.width,(e.clientY-r.top)*109/r.height]};
  svg.onpointerdown=e=>{if(i>=ds.length||pts)return;e.preventDefault();clearTimeout(demo);C.innerHTML='';paint();svg.setPointerCapture(e.pointerId);pts=[at(e)];live=document.createElementNS(NS,'path');live.setAttribute('class','me');C.append(live)};
  svg.onpointermove=e=>{if(!pts)return;const p=at(e);if(dist(p,pts[pts.length-1])>.7){pts.push(p);live.setAttribute('d','M'+pts.map(q=>q.map(v=>v.toFixed(1)).join()).join('L'))}};
  svg.onpointercancel=()=>{pts=null;live?.remove()};
  svg.onpointerup=()=>{if(!pts)return;const u=pts,l=live;pts=null;
    const v=check(u,ds,i,mode);
    if(v.ok){l.remove();drawn[i]=u;i++;here=0;say(i<ds.length?`Trait ${i} sur ${ds.length}`:'');paint();if(i===ds.length){const alike=mode==='mem'&&!hint?lookalike(drawn,ch):null;setTimeout(()=>done({ok:!alike&&!hint&&fails<=(mode==='guide'?2:1),fails,hint,alike}),420)}}
    else{l.setAttribute('class','bad');setTimeout(()=>l.remove(),520);fails++;here++;if(here>=2&&mode==='mem')hint=true;paint();say(WHY[v.why]+(here===2?' Suis le modèle rouge.':''),true)}};
  paint();say(ds.length>1?`${ds.length} traits`:'1 trait');
  return{demo(){if(i<ds.length){if(mode==='mem')hint=true;A.innerHTML='';B.innerHTML='';C.innerHTML=demoPaths(ds);let w=0;ds.forEach(d=>w+=Math.max(.3,plen(refPts(d))/130)+.18);clearTimeout(demo);demo=setTimeout(()=>{C.innerHTML='';paint()},w*1000+700)}},
    clear(){i=0;here=0;C.innerHTML='';paint();say('')}}}
