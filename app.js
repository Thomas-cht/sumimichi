// Écrans et déroulé des exercices.
const app=$('#app');
const SPK='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8a5 5 0 0 1 0 8M18.500 5a9 9 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
// Romaji affiché seulement au-dessus des signes pas encore appris
const jp=(s,force)=>`<span lang="ja">${s.split(' ').map(w=>w.split('|').map(x=>x.replace(MORA,m=>(force||SET.romaji||[...m].some(c=>!KNOWN.has(c)))?`<ruby>${m}<rt>${PART[x]||moraRom(m)}</rt></ruby>`:m)).join('')).join(' ')}</span>`;
const starStrip=(n,max)=>`<span class="stars" role="img" aria-label="${n} étoile${n>1?'s':''} sur ${max}" style="--n:${n};--m:${max}"></span>`;
const dots=n=>starStrip(n,3);
const sbtn=(t,s='')=>canHear()?`<button class="snd ${s}" data-say="${esc(t)}" aria-label="Écouter">${SPK}</button>`:'';
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b)speak(b.dataset.say)});

// ---------- accueil : la carte ----------
const minutes=d=>Math.round(Object.values(S.days[d]||{}).reduce((a,b)=>a+b,0)/60);
const prog=l=>{const a=inLine(l);return a.filter(v=>done(v.id)).length/a.length};
const stageLv=(l,i)=>inLine(l).filter(v=>v.stage===i);
const stageDone=(l,i)=>done(`${l}-t${i+1}`);
const stageState=(l,i)=>stageDone(l,i)?'end':stageLv(l,i).some(isOpen)?'open':'off';
const reqName=id=>{const v=BY[id];if(!v)return'le niveau précédent';const l=LINES.find(x=>x.id===v.line);return`l’épreuve de ${l.stages[v.stage][0]} (${l.name.toLowerCase()})`};
const catName=()=>S.cat.n||'Sumi';
let LASTLINE=read('sm-line')||'h';
// Le niveau conseillé : la suite de la dernière ligne jouée, sinon la première ligne qui a une suite
const upNext=()=>nextOf(LASTLINE)||LINES.map(l=>nextOf(l.id)).find(Boolean);
function catSays(go){const n=due().length,st=streak(),q=quests(),L=[];
  if(!Object.keys(S.levels).length)return`Bonjour, moi c’est ${catName()}, le chat de Haru. On commence par Tōkyō ?`;
  if(q.every(x=>x.done))return'Les trois missions sont faites. Moi, je retourne dormir.';
  if(n>=8)L.push(`${n} cartes à revoir. Les plantes du jardin ont soif.`);
  if(st.n>=2&&!S.stamps[day()])L.push(`${st.n} jours de suite. Une mission, et le tampon d’aujourd’hui est à toi.`);
  if(fragile().length>2)L.push(`${fragile().slice(0,3).join(', ')} te résistent encore. Je les ai mis à part dans l’album.`);
  if(KNOWN.has('ね')&&KNOWN.has('こ'))L.push('ねこ. C’est moi, et tu sais le lire.');
  L.push({nuit:'Il est tard. Un seul niveau, puis on éteint la lampe.',aube:'Le premier train est déjà parti. Le deuxième nous attend.',jour:go?`Le train s’arrête à ${LINES.find(l=>l.id===go.line).stages[go.stage][0]}. On descend ?`:'Toutes les gares sont à toi.',soir:'Les lanternes s’allument. Il reste du thé.'}[NOW.moment]);
  L.push({hiver:'Il neige sur les rails. Je garde la place près de la lampe.',printemps:'Un pétale est tombé dans l’encrier. Je n’y suis pour rien.',ete:'Trop chaud pour bouger. Trace, je te regarde.',automne:'J’ai couru après une feuille d’érable. Elle a gagné.'}[NOW.saison]);
  return L[(Date.now()/36e5|0)%L.length]}
const tick_=on=>`<svg class="tk ${on?'on':''}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7 12.5l3.5 3.5L17 9"/></svg>`;
const questList=()=>`<ul class="quests">${quests().map(q=>`<li class="${q.done?'ok':''}">${tick_(q.done)}<span>${q.txt}<small>${q.done?'Fait':`${q.n} sur ${q.g}`}</small></span>${q.done?'':`<button class="mini" data-q="${q.k}">${q.go}</button>`}</li>`).join('')}</ul>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b)goQuest(b.dataset.q)});
function goQuest(k){refresh();const v=upNext();
  if(k==='rev'&&due().length)return run(newRun('review',buildReview()));
  if(k==='fix')return run(newRun('drill',buildDrill(weakest(4))));
  if(signs().length>=5){if(k==='tr')return run(newRun('tr',buildTrace()));if(k==='ear'||k==='rd')return run(newRun('ear',buildEar()))}
  if(v)start(v.id)}
const newRun=(id,q)=>({id,q,i:0,ok:0,n:0,res:{},t0:Date.now()});
let MAPX=null;
function home(){
  refresh();const go=upNext(),cur=read('sm-run'),fresh=!Object.keys(S.levels).length,st=streak(),t=day(),pos=go?[go.line,go.stage]:['h',6],[tx,ty]=SPOTS[pos[0]][pos[1]],q=quests();keep('sm-state',S);
  const px=x=>((x-W0)/WW*100).toFixed(3)+'%',py=y=>(y/WH*100).toFixed(2)+'%',stage=go&&LINES.find(l=>l.id===go.line).stages[go.stage];
  app.innerHTML=`<section class="home"><h1 class="vh">Carte du voyage</h1><div class="mapbox"><div class="map" tabindex="0" aria-label="Carte à faire défiler"><div class="land">${mapSvg(stageState)}
${LINES.map(l=>l.stages.map((s,i)=>{const[x,y]=SPOTS[l.id][i],z=stageState(l.id,i),lv=stageLv(l.id,i),n=lv.reduce((a,v)=>a+stars(v.id),0),now=go&&go.line===l.id&&go.stage===i;
    return`<button class="stop ${z} ${now?'now':''}" style="--c:var(--l${l.id});left:${px(x)};top:${py(y)}" data-spot="${l.id}${i}" aria-label="${s[0]}, ${l.name}${z==='off'?', fermé':`, ${n} étoiles sur ${lv.length*3}`}"><span class="hot"></span><span class="nm"><b>${s[0]}</b>${z==='off'?'<small>fermé</small>':`<small class="tot">${n}/${lv.length*3}</small>`}</span></button>`}).join('')).join('')}
<div class="mate" style="left:${px(tx-104)};top:${py(ty-6)}"><p class="bub">${catSays(go)}</p><button class="ct" id="cat" aria-label="Caresser ${esc(catName())}">${catSvg()}</button></div></div></div>${FX()}
<div class="jump" aria-label="Aller à une ligne">${LINES.map(l=>`<button data-jump="${l.id}" style="--c:var(--l${l.id})"><span class="ja" lang="ja">${l.kana}</span><b>${l.name}</b><i><u style="width:${prog(l.id)*100}%"></u></i></button>`).join('')}</div></div>
<aside class="panel"><div class="next"><h2>${fresh?'Le carnet de Haru':go?`Prochain arrêt : ${stage[0]}`:'Le carnet est plein'}</h2><p>${fresh?INTRO:go?stage[3]:'Toutes les lignes sont terminées. Haru serait fière.'}</p>
${cur?'<button class="big" id="resume">Reprendre l’exercice en cours</button>':go?`<button class="big" data-lv="${go.id}">${fresh?'Ouvrir le carnet':`${esc(go.kind==='test'?'Passer l’épreuve':'Continuer : '+go.title)}`}</button>`:'<a class="big" href="#reviser">Aller au jardin</a>'}</div>
<div class="today"><div class="tl"><h3>Aujourd’hui</h3><span>${st.n?`${st.n} jour${st.n>1?'s':''} de suite`:'Série à commencer'}</span></div>${questList()}</div></aside></section>`;
  $('#resume')?.addEventListener('click',()=>run(cur));$('#cat').onclick=petCat;
  $$('[data-spot]').forEach(b=>b.onclick=()=>spot(b.dataset.spot[0],+b.dataset.spot.slice(1)));
  // défilement : doigt, molette, souris
  const m=$('.map'),W=()=>m.scrollWidth,to=(x,smooth)=>m.scrollTo({left:(x-W0)/WW*W()-m.clientWidth*(innerWidth>900?.62:.5),behavior:smooth?'smooth':'auto'});let drag=false;
  if(MAPX!=null)m.scrollLeft=MAPX;else to(tx);m.addEventListener('scroll',()=>{MAPX=m.scrollLeft},{passive:true});
  m.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&!e.ctrlKey){const b=m.scrollLeft;m.scrollLeft+=e.deltaY;if(m.scrollLeft!==b)e.preventDefault()}},{passive:false});
  m.addEventListener('click',e=>{if(drag){e.stopPropagation();e.preventDefault();drag=false}},true);
  let x0=null,s0=0;m.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&!e.button){x0=e.clientX;s0=m.scrollLeft;drag=false}});
  m.addEventListener('pointermove',e=>{if(x0==null||!(e.buttons&1)){x0=null;return}if(Math.abs(e.clientX-x0)>6)drag=true;if(drag)m.scrollLeft=s0-(e.clientX-x0)});
  $$('[data-jump]').forEach(b=>b.onclick=()=>{const l=b.dataset.jump,n=nextOf(l),i=n?n.stage:Math.max(0,LINES.find(x=>x.id===l).stages.findLastIndex((_,k)=>stageDone(l,k)));to(SPOTS[l][i][0],true)});
  ride(pos)}
// Le train arrive de la gare précédente
function ride([l,i]){const T=$('#train'),p=SPOTS[l],put=(x,y)=>T.setAttribute('transform',`translate(${x} ${y-2})`),[x,y]=p[i];
  if(l==='m'||l==='p'||l==='v'){const k=SPOTS.h[l==='v'?(i?3:0):l==='m'?6:4];return put(k[0]+30,k[1])}
  if(!i||matchMedia('(prefers-reduced-motion:reduce)').matches)return put(x,y);
  const e=document.createElementNS(NS,'path');e.setAttribute('d',seg(p,i-1));LAB.append(e);const L=e.getTotalLength(),pts=Array.from({length:61},(_,k)=>e.getPointAtLength(L*k/60));e.remove();const t0=performance.now();
  (function go(t){if(!T.isConnected)return;const k=Math.min(1,Math.max(0,(t-t0)/2600)),z=1-(1-k)**3,q=pts[Math.round(z*60)];put(q.x,q.y);if(k<1)requestAnimationFrame(go)})(t0)}
function petCat(){const c=$('#cat .cat'),b=$('.bub');if(!c)return;c.classList.remove('joy');void c.getBoundingClientRect();c.classList.add('joy');b.textContent=['Rrrr…','にゃあ. En japonais, je dis « nyaa ».','Derrière l’oreille. Voilà.','Attention, j’ai encore de l’encre sur les pattes.'][Math.random()*4|0]}
// Fiche d'une gare
function spot(id,i){const l=LINES.find(x=>x.id===id),s=l.stages[i],vs=stageLv(id,i),z=stageState(id,i),d=dlg('gare');d.style.setProperty('--c',`var(--l${id})`);const need=vs.map(v=>v.req).find(r=>r&&!done(r));
  d.innerHTML=`<div class="sign"><div class="nm"><span class="ja" lang="ja">${s[1]}</span><h2>${s[0]}</h2></div><div class="bd"><span>${l.stages[i-1]?.[0]||''}</span><i></i><span>${l.stages[i+1]?.[0]||''}</span></div></div>
${z==='off'?`<p class="soft">S’ouvre après ${need?reqName(need):`l’épreuve de ${l.stages[i-1]?.[0]||'la première étape'}`}.</p>`:`<p class="tale">${s[3]}${z==='end'?' '+s[4]:''}</p>`}
<div class="lvs">${lvCards(vs,nextOf(id))}</div>${id==='h'||id==='k'?'<p class="soft">Tu connais déjà ces signes ? Passe directement l’épreuve.</p>':''}
<div class="row end"><a class="alt" href="#ligne-${id}">Toute la ligne</a><button class="alt" data-x>Fermer</button></div>`;d.showModal()}
const lvCards=(vs,nx)=>vs.map(v=>`<button class="lv ${v.kind==='test'?'test':''} ${nx===v?'now':''}" data-lv="${v.id}" ${isOpen(v)?'':'disabled'}><span class="ja" lang="ja">${v.label}</span><b>${v.kind==='test'?'Épreuve':v.title}</b><small>${v.kind==='test'?'Tout mélangé':v.sub}${isOpen(v)?'':' · fermé'}</small>${isOpen(v)?dots(stars(v.id)):''}</button>`).join('');
// Fenêtre posée sur la page
function dlg(c=''){const d=document.createElement('dialog');d.className=c;document.body.append(d);d.onclose=()=>{hush();d.remove()};d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x],a[href^="#"],[data-lv]'))d.close()});return d}
document.addEventListener('click',e=>{const b=e.target.closest('[data-lv]');if(b&&!b.disabled)start(b.dataset.lv)});

function lineView(id){const l=LINES.find(x=>x.id===id);if(!l)return home();const nx=nextOf(id);
  app.innerHTML=`<div class="wrap" style="--c:var(--l${l.id})"><a href="#carte">Retour à la carte</a><h1 style="margin-top:14px">${l.name}</h1><p class="soft" style="margin-top:8px">${l.sub}. ${l.what}.${id==='h'||id==='k'?' Tu connais déjà une étape ? Passe directement son épreuve.':''}</p>
${l.stages.map((s,i)=>{const vs=inLine(id).filter(v=>v.stage===i),end=done(vs.at(-1).id),open=vs.some(isOpen);
  return`<section><div class="sign"><div class="nm"><span class="ja" lang="ja">${s[1]}</span><h2>${s[0]}</h2></div><div class="bd"><span>${l.stages[i-1]?.[0]||''}</span><i></i><span>${l.stages[i+1]?.[0]||''}</span></div></div>
${open||end?`<p class="tale">${s[3]}${end?' '+s[4]:''}</p>`:vs[0].req&&!done(vs[0].req)?`<p class="soft" style="padding-top:12px">S’ouvre après ${reqName(vs[0].req)}.</p>`:''}
<div class="lvs">${lvCards(vs,nx)}</div></section>`}).join('')}</div>`;
  const now=$('.lv.now');if(now&&nx!==inLine(id)[0])now.scrollIntoView({block:'center'})}

// ---------- album : le mur de plaquettes ----------
let tab='h';
const tilt=k=>((k.charCodeAt(0)*37+(k.charCodeAt(1)||0))%7-3)*.55;
const ema=(k,n,o={})=>`<button class="ema ${o.un?'un':''} ${o.flag?'flag':''}" ${o.word?`data-w="${k}"`:`data-k="${k}"`} style="--q:${tilt(k)}deg;--e:${(tilt(k)+2).toFixed(1)}s" aria-label="${o.r}, ${o.un?'pas encore appris':n+' étoiles sur 5'}${o.flag?', à retravailler':''}"><span class="pl"><span class="ja" lang="ja">${k}</span><small>${o.r}</small>${o.un?'':`<span class="stars" style="--n:${n};--m:5"></span>`}</span></button>`;
function album(){
  const known=new Set(signs()),[a,b]=tab!=='m'?rowsOf(tab):[[],[]],bad=tab==='m'?[]:fragile(tab).slice(0,10),fl=new Set(bad),one=([k,r])=>ema(k,star5(k),{r,un:!known.has(k),flag:fl.has(k)});
  const got=WORDS.filter(w=>S.cards['m'+w.k]),all=tab==='m'?[]:[...a,...b].filter(r=>r[0]!=='tt').flatMap(r=>r[2]),have=all.filter(x=>known.has(x[0])),sum=have.reduce((s,x)=>s+star5(x[0]),0);
  app.innerHTML=`<section class="wall"><header class="scene">${shrine()}${FX()}<div class="ttl"><h1>L’album</h1><p>${tab==='m'?`${got.length} mot${got.length>1?'s':''} sur ${WORDS.length}`:`${have.length} signe${have.length>1?'s':''} sur ${all.length}, ${sum} étoile${sum>1?'s':''}`}</p></div></header>${tab==='m'?'':edge('l',7)+edge('r',7)}
<div class="wrap"><div class="tabs">${[['h','Hiragana'],['k','Katakana'],['m','Mots']].map(([i,n])=>`<button data-tab="${i}" aria-pressed="${tab===i}">${n}</button>`).join('')}</div>
${bad.length?`<section class="rack first"><div class="rt"><h2>À retravailler en priorité</h2><button class="big" id="drill">M’entraîner sur ces signes</button></div><div class="hang">${bad.slice(0,5).map(k=>ema(k,star5(k),{r:rom(k),flag:1})).join('')}</div></section>`:have.length&&tab!=='m'?'<p class="note">Aucun signe fragile en ce moment. Les prochaines erreurs apparaîtront ici.</p>':''}
${tab==='m'?(got.length?`<section class="rack"><div class="hang wide">${got.map(w=>ema(w.k,word5(w),{r:esc(w.fr),word:1})).join('')}</div></section>`:'<p class="note">Aucun mot pour l’instant. Ils arrivent avec la ligne « Les mots », après l’épreuve de Yokohama.</p>'):
  [...a,...b.filter(r=>r[0]!=='tt')].map(r=>`<section class="rack"><h2>${r[1]}</h2><div class="hang ${r[2].length>5?'six':''}">${r[2].map(one).join('')}</div></section>`).join('')}
<p class="soft">Les étoiles montent quand tu réussis à plusieurs jours d’écart, en lecture et en écriture. Une erreur en retire.</p></div></section>`;
  $$('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;album()});$$('[data-k]').forEach(b=>b.onclick=()=>sheet(b.dataset.k));$$('[data-w]').forEach(b=>b.onclick=()=>speak(WBY[b.dataset.w].say));
  $('#drill')?.addEventListener('click',()=>run(newRun('drill',buildDrill(bad.slice(0,5)))))}
function sheet(k){const d=dlg('fiche'),n=star5(k),lv=c=>Math.min(5,S.cards[c+k]?.b||0),known=signs().includes(k);
  const draw=mode=>{d.innerHTML=`<div class="in"><div class="row"><span class="ja big1" lang="ja">${k}</span><span class="rom">${INFO[k].r}</span>${sbtn(k,'s')}</div>${known?`<div class="two"><span>Lecture ${starStrip(lv('r'),5)}</span><span>Écriture ${starStrip(lv('w'),5)}</span></div>`:'<p class="soft">Pas encore appris.</p>'}${TIP[k]?`<p>${TIP[k]}</p>`:''}<div class="washi"><div id="tb"></div></div><div class="row mid"><button class="alt" id="dm">Voir le tracé</button><button class="alt" id="md">${mode==='guide'?'De mémoire':'Avec modèle'}</button><button class="big" data-x>Fermer</button></div></div>`;
    let i=0,box;const step=()=>{box=traceBox($('#tb',d),k[i],{mode,s:strictOf(k),onInk:AMB.brush},r=>{i++;if(i<k.length)step();else $('.tip',d).textContent=`${r.alike?`Cela ressemble plutôt à ${r.alike}. `:''}Précision : ${r.score} %`})};step();
    $('#dm',d).onclick=()=>box.demo();$('#md',d).onclick=()=>draw(mode==='guide'?'mem':'guide')};
  d.showModal();draw('guide')}

// ---------- réviser : le jardin et le carnet de tampons ----------
let WATER=false,GX=null;
function review(){refresh();const n=due().length,t=day(),st=streak(),q=quests();keep('sm-state',S);
  const list=[];for(const l of['h','k'])for(const k of signs(l))list.push({k,n:star5(k),dry:isDue(k),row:l+INFO[k].row});
  const g=garden(list),wk=[1,2,3,4,5,6,7].map(i=>Object.values(S.cards).filter(c=>c.d===t+i).length),mx=Math.max(1,...wk),dry=list.filter(p=>p.dry).length;
  const first=t-27,cells=Array.from({length:28},(_,i)=>first+i),dt=d=>{const x=new Date();x.setDate(x.getDate()-(t-d));return x};
  const goal=[7,30,100].find(x=>x>st.n);
  app.innerHTML=`<section class="gar"><div class="yard ${WATER?'rain':''}"><h1 class="vh">Réviser</h1><div class="yd" tabindex="0" aria-label="Jardin à faire défiler"><div class="soil" style="aspect-ratio:${g.w}/560">${g.svg}
${g.spots.map(p=>`<button class="pt" data-k="${p.k}" style="left:${(p.x/g.w*100).toFixed(3)}%;top:${(p.y/560*100).toFixed(2)}%;width:${(94/g.w*100).toFixed(3)}%" aria-label="${p.k}, ${rom(p.k)}, ${p.n} étoiles sur 5${p.dry?', à arroser':''}"><svg viewBox="-34 -92 68 96" aria-hidden="true">${plant(p.k,p.n,p.dry,p.kind)}</svg><span class="ja" lang="ja">${p.k}</span></button>`).join('')}
<div class="gcat">${catSvg()}</div></div></div>${FX()}${WATER?'<div class="pour" aria-hidden="true">'+Array.from({length:22},(_,i)=>`<i style="left:${4+i*4.4}%;--w:${(i*7%10)/10}s"></i>`).join('')+'</div>':''}
<div class="plate"><p><b>${!list.length?'Le jardin attend ses premières plantes':n?`${n} carte${n>1?'s':''} à revoir`:'Tout est arrosé'}</b><span>${!list.length?'Chaque signe appris en fera pousser une.':dry?`${dry} plante${dry>1?'s ont':' a'} soif sur ${list.length}.`:`${list.length} plante${list.length>1?'s':''}, ${list.filter(p=>p.n>=4).length} en fleur.`}</span></p>${n?`<button class="big" id="rv">Arroser${n>20?' (20 cartes)':''}</button>`:!list.length&&upNext()?`<button class="big" data-lv="${upNext().id}">Planter les premiers signes</button>`:list.length>4?'<button class="alt" data-q="fix">Soigner les plus fragiles</button>':''}</div></div>
<div class="wrap duo"><section class="paper"><h2>Missions du jour</h2><p>Une mission donne le tampon du jour. Les trois donnent le tampon doré.</p>${questList()}</section>
<section class="paper serie"><h2>${st.n?`${st.n} jour${st.n>1?'s':''} de suite`:'Ta série commence aujourd’hui'}</h2><p>${st.rest?`${st.rest} jour${st.rest>1?'s':''} de repos en réserve : ${st.rest>1?'ils protègent':'il protège'} ta série si tu manques un jour.`:'Sept jours étudiés te donnent un jour de repos, qui protège ta série.'}</p><p class="soft">${goal?`Tampon rare dans ${goal-st.n} jour${goal-st.n>1?'s':''}. `:''}Record : ${st.best} jour${st.best>1?'s':''}, ${st.total} tampon${st.total>1?'s':''} en tout.</p>
<h3>Cartes à revoir cette semaine</h3>${wk.some(Boolean)?'':`<p class="soft">${list.length?'Rien de prévu pour l’instant : tes signes tiennent bien.':'Elles arriveront avec tes premiers signes.'}</p>`}<div class="week" ${wk.some(Boolean)?'':'hidden'}>${wk.map((c,i)=>{const d=dt(t+i+1);return`<div>${c||''}<b style="height:${c/mx*46}px"></b>${d.toLocaleDateString('fr',{weekday:'short'}).slice(0,3)}</div>`}).join('')}</div></section></div>
<div class="wrap"><section class="book"><h2>Le carnet de tampons</h2><p>Les quatre dernières semaines.</p><div class="pages">${cells.map(d=>{const v=S.stamps[d],x=dt(d);return`<div class="pg ${d===t?'tod':''}">${v?`<button data-st="${d}" aria-label="Voir le tampon « ${seal(d)[1]} »">${stampSvg(d,v,st.at[d])}</button>`:`<span class="emp">${st.used.has(d)?'<b class="ja" lang="ja">休</b>repos':d===t?'à gagner':''}</span>`}<small>${d===t?'Auj.':x.toLocaleDateString('fr',{day:'numeric',month:'short'})}</small></div>`}).join('')}</div></section></div></section>`;
  const y=$('.yd');if(GX==null){const i=g.spots.find(p=>p.dry)||(y.clientWidth<700&&g.spots[0]&&{x:g.spots[0].x+94});y.scrollLeft=i?Math.max(0,i.x/g.w*y.scrollWidth-y.clientWidth/2):0}else y.scrollLeft=GX;y.addEventListener('scroll',()=>{GX=y.scrollLeft},{passive:true});
  y.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&!e.ctrlKey){const b=y.scrollLeft;y.scrollLeft+=e.deltaY;if(Math.abs(y.scrollLeft-b)>1)e.preventDefault()}},{passive:false});
  $$('[data-st]').forEach(b=>b.onclick=()=>{const x=+b.dataset.st,d=dlg('tampon'),v=S.stamps[x];d.innerHTML=`${stampSvg(x,v,st.at[x])}<h2>${seal(x)[1][0].toUpperCase()+seal(x)[1].slice(1)}</h2><p class="soft">${dt(x).toLocaleDateString('fr',{weekday:'long',day:'numeric',month:'long'})}${st.at[x]?`, jour ${st.at[x]} de ta série`:''}${v===2?', tampon doré':''}.</p><button class="big" data-x>Fermer</button>`;d.showModal()});
  if(WATER){WATER=false;setTimeout(()=>$('.yard')?.classList.remove('rain'),4200)}
  $$('[data-k]').forEach(b=>b.onclick=()=>sheet(b.dataset.k));$('#rv')?.addEventListener('click',()=>run(newRun('review',buildReview())))}

function settings(){app.innerHTML=`<div class="wrap"><h1>Réglages</h1><div class="set">
<label>Exercices avec le son<input type="checkbox" id="s-voice" ${SET.voice?'checked':''}></label>
<label>Toujours afficher le romaji<input type="checkbox" id="s-rom" ${SET.romaji?'checked':''}></label>
<label>Vitesse de la voix<input type="range" id="s-rate" min=".6" max="1.1" step=".05" value="${SET.rate}"></label>
<label>Sons d’ambiance<input type="checkbox" id="s-amb" ${SET.amb?'checked':''}></label>
<fieldset><legend>Exigence du tracé</legend><div class="seg">${['Souple','Normale','Stricte'].map((n,i)=>`<label><input type="radio" name="strict" id="s-st${i}" value="${i}" ${SET.strict===i?'checked':''}><span>${n}</span></label>`).join('')}</div><p class="soft">Dans les trois cas, l’appli devient plus stricte à mesure que tu retiens un signe.</p></fieldset>
<label>Nom du chat<input type="text" id="s-cat" maxlength="14" value="${esc(catName())}"></label></div>
<div class="row" style="margin-top:20px"><button class="alt" id="s-try">Tester la voix</button><span class="soft">${VOICE?'Voix japonaise de ton appareil.':TTS?'Voix de Claude, faute de voix japonaise sur cet appareil.':'Aucune voix japonaise trouvée : les exercices d’écoute deviennent des exercices de lecture.'}</span></div>
<h2 style="margin:34px 0 8px">Sauvegarde</h2><p id="sync">${syncText()}</p>
<h2 style="margin:34px 0 8px">Micro</h2><p>${micOff?'La reconnaissance vocale n’est pas disponible ici. Tu répètes à voix haute et tu t’évalues toi-même. Pour l’essayer, ouvre cette page dans Chrome.':'Dans les exercices oraux, l’appli peut écouter ta prononciation. C’est expérimental et cela ne compte jamais dans ta note.'}</p>
<h2 style="margin:34px 0 8px">Crédits</h2><p>Tracés des kana : <a href="https://kanjivg.tagaini.net">KanjiVG</a>, © Ulrich Apel, licence <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>, extraits du fichier d’origine.</p></div>`;
  const u=()=>{SET.voice=$('#s-voice').checked;SET.romaji=$('#s-rom').checked;SET.rate=+$('#s-rate').value;SET.strict=+($('[name=strict]:checked')?.value??1);keep('sm-set',SET);if(SET.amb!==$('#s-amb').checked)toggleAmb();const n=$('#s-cat').value.trim().slice(0,14);if(n&&n!==catName()){S.cat={n,t:Date.now()};save()}};$$('.set input').forEach(e=>e.onchange=u);$('#s-try').onclick=()=>{u();speak('こんにちは')}}

// ---------- déroulé ----------
let RUN=null,keys=null,last=0;
function start(id){const v=BY[id];if(!v||!isOpen(v))return;refresh();LASTLINE=v.line;keep('sm-line',v.line);run(newRun(id,build(v)))}
const setDesk=on=>{const d=$('#desk');if(on&&!d)document.body.prepend(desk());else if(!on)d?.remove()};
const NAMES={review:['Jardin arrosé','Arrosage'],drill:['Entraînement terminé'],tr:['Entraînement terminé'],ear:['Entraînement terminé']};
function run(r){RUN=r;$$('dialog').forEach(d=>d.close());document.body.className='run';setDesk(true);AMB.set('table');last=Date.now();document.body.scrollTop=0;scrollTo(0,0);step()}
function tick(){const n=Date.now(),s=Math.min(60,(n-last)/1000);last=n;const d=S.days[day()]||={};d[DEV]=Math.round((d[DEV]||0)+s);keep('sm-state',S)}
// note une réponse ; g = [réussites, total] ; une carte ratée une fois compte comme ratée pour la séance
function mark(e,ok,g=[ok?1:0,1]){if(!e.again){RUN.ok+=g[0];RUN.n+=g[1]}for(const c of e.cards||[])RUN.res[c]=(RUN.res[c]??true)&&ok;
  if(ok&&!e.again){if(e.t==='trace')bump('tr');if(e.snd)bump('ear');else if(e.cards?.[0]?.[0]==='r')bump('rd')}
  if(!ok&&(e.again||0)<2)RUN.q.splice(Math.min(RUN.i+4,RUN.q.length),0,{...e,again:(e.again||0)+1})}
function next(){hush();tick();RUN.i++;step()}
function step(){keys=null;if(RUN.i>=RUN.q.length)return finish();keep('sm-run',RUN);
  const e=RUN.q[RUN.i],l=LINES.find(x=>x.id===BY[RUN.id]?.line);
  app.innerHTML=`<div class="ex ${/^(intro|trace|write)$/.test(e.t)?'ink-ex':''}" style="--c:${l?`var(--l${l.id})`:'var(--c1)'}"><div class="hd"><button id="quit">Quitter</button><div class="bar" role="progressbar" aria-label="Avancement" aria-valuenow="${RUN.i}" aria-valuemax="${RUN.q.length}"><i style="width:${RUN.i/RUN.q.length*100}%"></i></div><span class="soft">${e.again?'On revoit':`${RUN.i+1} / ${RUN.q.length}`}</span></div><div class="mat"><i class="bun" aria-hidden="true"></i><div class="bx washi"></div></div><div class="ft"></div></div>`;
  $('#quit').onclick=()=>{hush();location.hash==='#carte'||!location.hash?(RUN=null,route()):location.hash='#carte'};
  EX[e.t]($('.bx'),$('.ft'),e)}
function cont(ft,label='Continuer'){ft.innerHTML=`<button class="big" style="width:100%" id="ok">${label}</button>`;const b=$('#ok');b.onclick=()=>{b.onclick=null;next()};b.focus({preventScroll:true})}
// voix : la lecture lancée après la réponse ; on attend qu'elle finisse avant d'enchaîner
let winkT;const wink=()=>{const c=$('.nap');if(!c)return;c.classList.add('up');clearTimeout(winkT);winkT=setTimeout(()=>c.classList.remove('up'),1600)};
function feedback(ft,ok,html,quick,voix,wait=900){const r=RUN,i=r.i;if(ok)wink();
  ft.innerHTML=`<div class="fb ${ok?'':'ko'}" role="status"><div><b>${ok?'Juste':'Pas tout à fait'}</b>${html?`<div>${html}</div>`:''}</div><button class="big" id="ok">Continuer</button></div>`;
  let t;const go=()=>{clearTimeout(t);if(RUN===r&&r.i===i)next()};$('#ok').onclick=go;$('#ok').focus({preventScroll:true});$('.fb').scrollIntoView({block:'nearest'});
  if(ok&&quick){const a=new Promise(k=>t=setTimeout(k,wait)),lim=new Promise(k=>setTimeout(k,3200));Promise.race([Promise.all([a,voix]),lim]).then(()=>{if($('#ok',ft)&&ft.isConnected)go()})}}
// Copie réduite de l'encre de l'élève
const mini=d=>`<svg viewBox="0 0 109 109" aria-hidden="true">${(d||[]).map(u=>`<path d="${brush(u,true)}"/>`).join('')}</svg>`;
const tools=(ft,b,ear)=>{ft.innerHTML=`<div class="row mid"><button class="alt" id="cl">Effacer</button><button class="alt" id="hp">Un indice</button>${ear?'<button class="alt" id="he">Entendre le mot</button>':''}<button class="alt" id="dm">Je ne sais plus</button></div>`;$('#cl').onclick=()=>b().clear();$('#hp').onclick=()=>b().help();$('#dm').onclick=()=>b().demo();if(ear)$('#he').onclick=ear};
const EX={
  lesson(bx,ft,e){bx.innerHTML=`<h2 ${e.ja?'class="ja"':''}>${e.title}</h2><div class="note"><p>${e.html}</p></div>`;cont(ft,'J’ai compris')},
  set(bx,ft,e){bx.innerHTML=`<h2>${e.title}</h2><div class="note"><p>${e.html}</p></div><div class="sets">${e.ks.map(k=>`<button class="op ja" data-say="${k}"><span lang="ja">${k}</span><small>${rom(k)}</small></button>`).join('')}</div>`;cont(ft,'J’ai compris')},
  intro(bx,ft,e){const M=['guide','pale','mem'],T=['Suis le modèle','Le modèle s’efface','Sans modèle, de mémoire'];let n=0,b;
    bx.innerHTML=`<div class="row mid"><span class="ja big1" id="mod" lang="ja">${e.k}</span><b class="rom">${rom(e.k)}</b>${sbtn(e.k,'s')}<div class="cop">${M.map(()=>'<span></span>').join('')}</div></div><p class="memo">${TIP[e.k]||''}</p><p class="ask" id="ph"></p><div id="tb"></div>`;
    ft.innerHTML='<div class="row mid"><button class="alt" id="hp">Un indice</button><button class="alt" id="dm">Voir le tracé</button><button class="alt" id="sk">Passer</button></div>';
    const go=()=>{$('#ph').textContent=`${T[n]} (${n+1} sur 3)`;$('#mod').classList.toggle('hid',n===2);
      b=traceBox($('#tb'),e.k,{mode:M[n],s:strictOf(e.k),onInk:AMB.brush},r=>{const c=$$('.cop span')[n];if(!c)return;c.innerHTML=mini(r.drawn);if(r.ok)wink();if(n===2&&r.ok)bump('tr');n++;
        if(n<3)return void setTimeout(()=>bx.isConnected&&go(),700);
        $('#mod').classList.remove('hid');$('#ph').textContent=r.ok?'Trois fois écrit. Ce signe est dans le carnet.':r.alike?`Ta dernière copie ressemble plutôt à ${r.alike} (${rom(r.alike)}). On le reverra.`:'Trois fois écrit. On le reverra bientôt pour le fixer.';if(canHear())speak(e.k);cont(ft)});
      if(!n)b.demo()};
    $('#hp').onclick=()=>b.help();$('#dm').onclick=()=>b.demo();$('#sk').onclick=next;if(canHear())speak(e.k);go()},
  trace(bx,ft,e){bx.innerHTML=`<p class="ask">Trace en ${INFO[e.k].line==='h'?'hiragana':'katakana'}, sans modèle</p><div class="row mid"><b class="rom">${rom(e.k)}</b>${sbtn(e.k,'s')}</div><div id="tb"></div>`;
    if(canHear())speak(e.k);
    const b=traceBox($('#tb'),e.k,{mode:'mem',s:strictOf(e.k,BY[RUN.id]?.kind==='test'),onInk:AMB.brush},r=>{mark(e,r.ok);feedback(ft,r.ok,`Précision : ${r.score} %. ${r.ok?'':r.alike?`Ton dessin ressemble plutôt à <span lang="ja">${r.alike}</span> (${rom(r.alike)}).`:r.hint?'Tu as eu besoin du modèle : ce signe reviendra.':r.vague?'Compare ton encre avec le trait rouge : ce signe reviendra.':'Quelques traits à reprendre : ce signe reviendra.'}`,true,null,1700)});
    tools(ft,()=>b)},
  write(bx,ft,e){let i=0,good=0;const miss=[];const cs=[...e.k];
    bx.innerHTML=`<p class="ask">${e.ask}</p><div class="row mid"><b class="wd">${esc(e.big)}</b>${e.dict?sbtn(e.say,'s'):''}</div><div class="cells"></div><div id="tb"></div>`;
    if(e.dict&&canHear())speak(e.say);let b,heard=false;const cells=()=>$('.cells').innerHTML=cs.map((c,j)=>`<span class="ja ${j===i?'cur':''} ${miss.includes(j)?'miss':''}" lang="ja">${j<i?c:''}</span>`).join('');
    const one=()=>{cells();b=traceBox($('#tb'),cs[i],{mode:'mem',s:strictOf(e.dict?e.k:cs[i],BY[RUN.id]?.kind==='test'),onInk:AMB.brush},r=>{r.ok?good++:miss.push(i);i++;if(i<cs.length)return void setTimeout(()=>bx.isConnected&&one(),500);cells();const ok=!miss.length&&!heard;if(!e.again)bump('tr',good);
        const v=!e.dict&&canHear()?speak(e.say):null;mark(e,ok,[good/cs.length*(heard?.5:1),1]);feedback(ft,ok,`${jp(e.k,true)}${miss.length?'. À reprendre : <span lang="ja">'+uniq(miss.map(m=>cs[m])).join(' ')+'</span>':heard?'. Écrit après l’avoir entendu : ce mot reviendra.':''}`,true,v,1500)});
      if('ゃゅょっァィェャュョッ'.includes(cs[i]))$('.tip').textContent='Petit signe : écris-le plus petit, en bas à gauche.'};
    one();tools(ft,()=>b,!e.dict&&canHear()?()=>{heard=true;speak(e.say)}:null)},
  choose(bx,ft,e){
    const big=e.snd?`<button class="snd" style="width:104px;height:104px" data-say="${esc(e.snd)}" aria-label="Réécouter">${SPK}</button>`:e.ja?`<div class="huge ${e.md?'md':''} ja">${e.aid?jp(e.big):`<span lang="ja">${plain(e.big)}</span>`}</div>`:`<div class="huge ${e.sm?'sm':'md'}">${esc(e.big)}</div>`;
    bx.innerHTML=`<p class="ask">${esc(e.ask)}</p>${big}<div class="opts ${e.one?'one':''}">${e.opts.map((o,i)=>`<button class="op ${e.optJa?'ja':''} ${e.mid?'mid':''}" data-i="${i}">${e.optJa?(e.aid?jp(o):`<span lang="ja">${plain(o)}</span>`):esc(o)}</button>`).join('')}</div>${e.snd?'<button class="soft" id="mute">Je ne peux pas écouter maintenant</button>':''}`;
    if(canHear()&&e.snd)speak(e.snd);
    $('#mute')?.addEventListener('click',()=>{SET.voice=false;keep('sm-set',SET);const k=e.cards[0]?.slice(1),c=cardOf(e.cards[0]);RUN.q[RUN.i]=INFO[k]?X.find(k,e.opts):X.mean(c.w||c.p,c.w?WORDS:phrs(c.t,c.p.i));step()});
    const pickOne=i=>{if(!keys)return;keys=null;const ok=i===e.a;$('#mute')?.remove();$$('.opts .op').forEach((b,j)=>{b.disabled=true;if(j===e.a)b.classList.add('yes');else if(j===i)b.classList.add('no')});
      const v=canHear()&&e.say?speak(e.say):null;mark(e,ok);
      let h=e.note?esc(e.note):e.reveal?jp(e.reveal,true):'';if(!ok&&e.cards[0]){const k=e.cards[0].slice(1),w=e.opts[i];if(TIP[k])h+=TIP[k];if(INFO[w])h+=`<br><span lang="ja">${w}</span> se lit « ${rom(w)} ».`}
      feedback(ft,ok,h,!h||(ok&&!e.note),v)};
    keys=k=>{const n=+k-1;if(n>=0&&n<e.opts.length)pickOne(n)};$$('.opts .op').forEach((b,i)=>b.onclick=()=>pickOne(i))},
  pairs(bx,ft,e){const L=shuf(e.items.map((x,i)=>i)),R=shuf(L);let a=null,b=null,left=L.length,err=0;
    bx.innerHTML=`<p class="ask">Associe chaque signe à son son</p><div class="opts">${L.map((x,i)=>`<button class="op ja" data-a="${x}"><span lang="ja">${e.items[x][0]}</span></button><button class="op" data-b="${R[i]}">${e.items[R[i]][1]}</button>`).join('')}</div>`;
    const go=()=>{if(a===null||b===null)return;const x=$(`[data-a="${a}"]`),y=$(`[data-b="${b}"]`),ok=a===b;a=b=null;x.classList.remove('sel');y.classList.remove('sel');
      if(ok){x.classList.add('gone');y.classList.add('gone');const v=canHear()?speak(e.items[+x.dataset.a][0]):null;if(!--left){mark({cards:[],again:2},true);RUN.ok+=Math.max(0,e.items.length-err)/e.items.length;RUN.n++;feedback(ft,true,err?`${err} erreur${err>1?'s':''} en chemin.`:'',true,v)}}
      else{err++;[x,y].forEach(z=>{z.classList.add('no');setTimeout(()=>z.classList.remove('no'),450)})}};
    $$('[data-a]').forEach(z=>z.onclick=()=>{$$('[data-a]').forEach(q=>q.classList.remove('sel'));z.classList.add('sel');a=+z.dataset.a;go()});
    $$('[data-b]').forEach(z=>z.onclick=()=>{$$('[data-b]').forEach(q=>q.classList.remove('sel'));z.classList.add('sel');b=+z.dataset.b;go()})},
  sprint(bx,ft,e){let i=0,good=0,t0=0;const bad=[];
    bx.innerHTML=`<h2>Lecture rapide</h2><p>${e.items.length} signes à lire à la suite. La précision donne les étoiles, la vitesse n’est là que pour te mesurer.</p>`;ft.innerHTML='<button class="big" style="width:100%" id="ok">C’est parti</button>';
    const one=()=>{if(i>=e.items.length){const v=Math.round(good/((Date.now()-t0)/60000)),old=S.levels[RUN.id]?.v||0;RUN.v=v;mark({cards:[],again:2},true);RUN.ok+=good;RUN.n+=e.items.length;
        bx.innerHTML=`<p class="ask">Lecture rapide</p><div class="huge md">${v} signes/min</div><p>${good} sur ${e.items.length} justes.${old&&v>old?` Ton record passe de ${old} à ${v}.`:''}</p>${bad.length?`<div class="tiles">${bad.map(k=>`<span class="op ja mid"><span lang="ja">${k}</span> ${rom(k)}</span>`).join('')}</div>`:''}`;return cont(ft)}
      const c=e.items[i];let lock=false;bx.innerHTML=`<p class="soft">${i+1} / ${e.items.length}</p><div class="huge ja"><span lang="ja">${c.k}</span></div><div class="opts">${c.opts.map(o=>`<button class="op">${o}</button>`).join('')}</div>`;
      const p=j=>{if(lock||j>=c.opts.length)return;lock=true;const ok=j===c.a;RUN.res['r'+c.k]=(RUN.res['r'+c.k]??true)&&ok;const b=$$('.op',bx);b[c.a].classList.add('yes');if(ok)good++;else{b[j].classList.add('no');bad.push(c.k)}i++;setTimeout(()=>bx.isConnected&&one(),ok?180:1100)};
      $$('.op',bx).forEach((b,j)=>b.onclick=()=>p(j));keys=k=>{if(+k>0)p(+k-1)}};
    $('#ok').onclick=()=>{ft.innerHTML='';t0=Date.now();one()}},
  meet(bx,ft,e){bx.innerHTML=`<p class="ask">Nouveau</p><div class="huge md ja">${jp(e.jp)}</div><p style="font-size:20px">${esc(e.fr)}</p>${sbtn(e.say)}`;if(canHear())speak(e.say);cont(ft)},
  build(bx,ft,e){const got=[];
    bx.innerHTML=`<p class="ask">${e.ask}</p><div class="huge sm">${esc(e.fr)}</div><div class="tiles slot"></div><div class="tiles src"></div>`;ft.innerHTML='<button class="big" style="width:100%" id="ok" disabled>Vérifier</button>';
    const draw=()=>{$('.slot').innerHTML=got.map((x,i)=>`<button class="op ja" data-g="${i}">${jp(e.tiles[x])}</button>`).join('');$('.src').innerHTML=e.tiles.map((x,i)=>`<button class="op ja ${got.includes(i)?'gone':''}" data-s="${i}">${jp(x)}</button>`).join('');$('#ok').disabled=!got.length;
      $$('[data-g]').forEach(b=>b.onclick=()=>{got.splice(+b.dataset.g,1);draw()});$$('[data-s]').forEach(b=>b.onclick=()=>{got.push(+b.dataset.s);draw()})};draw();
    $('#ok').onclick=()=>{const a=got.map(i=>e.tiles[i]),ok=e.sent?sameSentence(a,e.ans):a.join('')===e.ans.join('');$$('.tiles button').forEach(b=>b.disabled=true);const v=canHear()?speak(e.say):null;mark(e,ok);feedback(ft,ok,ok?'':jp(e.ans.join(e.sent?' ':'')),true,v)}},
  speak(bx,ft,e){bx.innerHTML=`<p class="ask">Écoute, puis répète à voix haute</p><div class="huge md ja">${jp(e.jp)}</div><p style="font-size:20px">${esc(e.fr)}</p><div class="row">${sbtn(e.say)}${micOff?'':'<button class="alt" id="mic">Parler au micro</button>'}</div><p class="tip" aria-live="polite"></p>`;
    if(canHear())speak(e.say);cont(ft,'Je l’ai dit');const m=$('#mic'),tip=$('.tip');
    if(m)m.onclick=()=>{try{speechSynthesis.cancel()}catch{}const r=new SR();r.lang='ja-JP';r.maxAlternatives=5;m.disabled=true;m.textContent='Je t’écoute…';tip.textContent='';let got=false;
      r.onresult=v=>{got=true;const a=[...v.results[0]].map(x=>x.transcript),s=Math.max(...a.flatMap(x=>[near(x,e.say),near(x,e.jp)]));tip.className='tip'+(s>=.6?'':' ko');tip.textContent=`${s>=.85?'Très clair.':s>=.6?'On te comprend.':'Pas encore reconnu, réessaie plus lentement.'} J’ai entendu : ${a[0]}`};
      r.onerror=v=>{got=true;if(/not-allowed|service|audio-capture|language/.test(v.error)){micOff=true;m.remove();tip.textContent='Le micro n’est pas disponible ici. Répète à voix haute, puis continue.'}else tip.textContent='Je n’ai rien entendu. Réessaie.'};
      r.onend=()=>{m.disabled=false;m.textContent='Réessayer au micro';if(!got)tip.textContent='Je n’ai rien entendu. Réessaie.'};try{r.start()}catch{micOff=true;m.remove()}}},
  dialog(bx,ft,e){const T=TRAVEL[e.i],P=T[2];let i=0,good=0,n=0;bx.innerHTML=`<h2>${T[3]}</h2><div class="chat" aria-live="polite"></div><p class="ask"></p><div class="opts one"></div>`;const C=$('.chat'),A=$('.ask'),O=$('.opts');
    const say=(j,f,s,me)=>{const d=document.createElement('div');d.className=me?'moi':'';d.innerHTML=`<span class="ja">${jp(j)}</span><small>${esc(f)}</small>`;C.append(d);if(canHear())speak(s);d.scrollIntoView({block:'nearest'})};
    const go=()=>{const l=T[4][i++];if(!l){A.textContent='';mark({cards:[],again:2},true);RUN.ok+=good;RUN.n+=n;return cont(ft)}
      if(l[0]==='npc'){say(l[1],l[2],l[3]);if(T[4][i]?.[0]==='moi')return go();return setTimeout(()=>bx.isConnected&&go(),900)}
      A.textContent=l[1];n++;let first=true;const o=shuf([l[2],...l[3]]);O.innerHTML=o.map(x=>`<button class="op ja mid" data-x="${x}">${jp(P[x][0])}</button>`).join('');O.scrollIntoView({block:'nearest'});
      const p=b=>{const x=+b.dataset.x,id=`v${e.i}.${l[2]}`;if(x!==l[2]){first=false;b.classList.add('no');b.disabled=true;b.insertAdjacentHTML('beforeend',`<br><small style="font-size:14px">${esc(P[x][1])}</small>`);return}
        if(first)good++;RUN.res[id]=(RUN.res[id]??true)&&first;keys=null;O.innerHTML='';A.textContent='';say(P[x][0],P[x][1],P[x][2],true);setTimeout(()=>bx.isConnected&&go(),1500)};
      $$('.op',O).forEach(b=>b.onclick=()=>p(b));keys=k=>{const b=$$('.op',O)[+k-1];if(b&&!b.disabled)p(b)}};go()}
};
function finish(){hush();const r=RUN,v=BY[r.id],p=r.n?r.ok/r.n:1,s=p>=.95?3:p>=.85?2:p>=.7?1:0;RUN=null;keep('sm-run',null);
  const ids=Object.keys(r.res),sg=x=>uniq(ids.filter(k=>/^[rw]/.test(k)&&(x?r.res[k]:true)).map(k=>k.slice(1)));
  Object.entries(r.res).forEach(([k,ok])=>grade(k,ok,r.id==='drill'));let first=false;
  if(v){const o=S.levels[v.id]||{s:0,v:0};first=!o.s&&s>0;if(s||o.s)S.levels[v.id]={s:Math.max(o.s,s),v:Math.max(o.v,r.v||0)};if(s)bump('lv')}
  if(r.id==='review'){bump('rev',ids.length);WATER=true;GX=null}if(r.id==='drill')bump('fix',sg().filter(k=>['r','w'].every(t=>r.res[t+k]!==false)).length);
  refresh();const q=quests(),won=stampDay();save();MAPX=null;document.body.className='run';setDesk(true);
  const l=v&&LINES.find(x=>x.id===v.line),nx=v&&nextOf(v.line),bad=ids.filter(k=>!r.res[k]).map(k=>{const c=cardOf(k);return plain(c.k||c.w?.k||c.p.jp)}),pass=!v||s>0,st=streak();
  app.innerHTML=`<div class="ex end"><div class="mat"><i class="bun" aria-hidden="true"></i><div class="bx washi"><div class="stamp ${pass?'':'off'}" lang="ja" aria-hidden="true">${pass?(s===3?'優':'済'):'再'}</div><h1>${!v?NAMES[r.id][0]:s===3?'Impeccable':s?'Niveau réussi':'Encore un essai'}</h1>${v?dots(s):''}
<p>${Math.round(p*100)} % du premier coup${r.v?`, ${r.v} signes par minute`:''}.${v&&!s?' Il faut 70 % pour avancer. Les signes ratés reviendront plus souvent.':''}</p>
${first&&v.kind==='test'?`<p class="tale">${l.stages[v.stage][4]}</p>`:''}
${bad.length?`<div><p class="soft">À revoir demain</p><div class="tiles">${uniq(bad).map(x=>`<span class="op ja mid" lang="ja">${x}</span>`).join('')}</div></div>`:''}
${won?`<div class="won">${stampSvg(day(),won,st.at[day()])}<div><h2>${won===2?'Tampon doré':'Tampon du jour'}</h2><p>« ${seal(day())[1]} » rejoint ton carnet. ${won===2?'Les trois missions sont faites.':`Encore ${q.filter(x=>!x.done).length} mission${q.filter(x=>!x.done).length>1?'s':''} pour le tampon doré.`} ${st.n>1?`${st.n} jours de suite.`:''}</p></div></div>`:''}</div></div>
<div class="ft row mid">${v&&s&&nx?`<button class="big" data-lv="${nx.id}">Suivant : ${esc(nx.kind==='test'?'l’épreuve':nx.title)}</button>`:''}${v?`<button class="${s?'alt':'big'}" data-lv="${v.id}">Recommencer</button>`:''}${r.id==='review'?'<button class="big" data-go="#reviser">Voir le jardin</button>':''}${r.id==='drill'?'<button class="big" data-go="#album">Voir l’album</button>':''}<button class="alt" data-go="#carte">Retour à la carte</button></div></div>`;
  $$('[data-go]').forEach(b=>b.onclick=()=>{const h=b.dataset.go;(location.hash||'#carte')===h?route():location.hash=h});scrollTo(0,0);setTimeout(AMB.thump,280)}
addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(keys&&/^[1-4]$/.test(e.key)){e.preventDefault();keys(e.key)}else if(e.key===' '&&!e.target.closest('button,a')){const b=$('.ex [data-say]');if(b){e.preventDefault();b.click()}}});

function toggleAmb(){SET.amb=!SET.amb;keep('sm-set',SET);SET.amb?AMB.start():AMB.stop();ambBtn()}
function ambBtn(){const b=$('#amb');b.setAttribute('aria-pressed',SET.amb);b.title=SET.amb?'Couper les sons d’ambiance':'Allumer les sons d’ambiance'}
$('#amb').onclick=toggleAmb;ambBtn();
function route(){RUN=null;hush();setNow();setDesk(false);keys=null;refresh();$$('dialog').forEach(d=>d.close());const h=location.hash.slice(1)||'carte';$$('nav a').forEach(a=>{const on=a.hash.slice(1)===(h.startsWith('ligne')?'carte':h);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  const v={album,reviser:review,reglages:settings}[h];document.body.className=h.startsWith('ligne-')?'':v?h:'carte';AMB.set(h==='reviser'?'jardin':'air');
  scrollTo(0,0);h.startsWith('ligne-')?lineView(h.slice(6)):(v||home)()}
addEventListener('hashchange',()=>{MAPX=null;GX=null;route()});route();
{const r=read('sm-run');if(r&&r.i>0&&Date.now()-(read('sm-at')||0)<45e3)run(r);setInterval(()=>{if(RUN&&!document.hidden)keep('sm-at',Date.now())},5000)}
connect(()=>{if(!RUN&&!$('.end')&&!$('dialog'))route();else refresh()});
