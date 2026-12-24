// Écrans et déroulé des exercices.
const app=$('#app');
const SPK='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8a5 5 0 0 1 0 8M18.500 5a9 9 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
// Romaji affiché seulement au-dessus des signes pas encore appris
const jp=(s,force)=>`<span lang="ja">${s.split(' ').map(w=>w.split('|').map(x=>x.replace(MORA,m=>(force||SET.romaji||[...m].some(c=>!KNOWN.has(c)))?`<ruby>${m}<rt>${PART[x]||moraRom(m)}</rt></ruby>`:m)).join('')).join(' ')}</span>`;
const dots=n=>`<span class="st" role="img" aria-label="${n} étoile${n>1?'s':''} sur 3">${[1,2,3].map(i=>`<i class="${n>=i?'on':''}"></i>`).join('')}</span>`;
const sbtn=(t,s='')=>canHear()?`<button class="snd ${s}" data-say="${esc(t)}" aria-label="Écouter">${SPK}</button>`:'';
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b)speak(b.dataset.say)});

// ---------- accueil ----------
function scene(p){const x=60+p*760;
 return`<svg viewBox="0 0 1200 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
<linearGradient id="sk" x2="0" y2="1"><stop offset="0" stop-color="#5f93b8"/><stop offset=".22" stop-color="#bcd3df"/><stop offset=".7" stop-color="#f0efe6"/></linearGradient>
<linearGradient id="fj" x2="0" y2="1"><stop offset="0" stop-color="#2b5f95"/><stop offset="1" stop-color="#8db4cc"/></linearGradient>
<clipPath id="mt"><path d="M330 400C520 350 640 170 705 142c12-5 20 4 32 0s22-6 34 2c66 40 170 214 380 256z"/></clipPath><linearGradient id="se" x2="0" y2="1"><stop offset="0" stop-color="#8fb9cf"/><stop offset="1" stop-color="#1b4b86"/></linearGradient>
<pattern id="wv" width="60" height="30" patternUnits="userSpaceOnUse"><g fill="#1b4b86" stroke="#d9e6ea" stroke-width="2"><circle cx="0" cy="30" r="29"/><circle cx="60" cy="30" r="29"/><circle cx="0" cy="30" r="19"/><circle cx="60" cy="30" r="19"/><circle cx="0" cy="30" r="9"/><circle cx="60" cy="30" r="9"/><circle cx="30" cy="45" r="29"/><circle cx="30" cy="45" r="19"/></g></pattern></defs>
<rect width="1200" height="560" fill="url(#sk)"/><circle cx="1010" cy="130" r="56" fill="#c9281c"/>
<path d="M330 400C520 350 640 170 705 142c12-5 20 4 32 0s22-6 34 2c66 40 170 214 380 256z" fill="url(#fj)"/>
<path d="M771 144c40 26 90 100 160 162-70-20-110-70-150-86-6-30-4-52-10-76z" fill="#1f4f83" opacity=".35"/>
<path clip-path="url(#mt)" d="M560 120h360v130l-52-34-22 30-34-32-24 44-30-46-28 38-26-34-38 30-24-20-60 30z" fill="#f7f7f2"/>
<path d="M0 300h210q22 0 22 13t-22 13H90q-18 0-18 11t18 11h230M1200 250H1010q-18 0-18 11t18 11h110" fill="none" stroke="#f7f7f2" stroke-width="15" stroke-linecap="round" opacity=".85"/>
<path d="M0 404c90-40 160-46 240-20s170 14 280 40H0zM1200 396c-90-34-170-20-250 0s-150 8-240 28h490z" fill="#3c6a80"/>
<rect y="418" width="1200" height="142" fill="url(#se)"/>
<g fill="#24384f"><rect y="434" width="1200" height="12"/>${Array.from({length:11},(_,i)=>`<rect x="${30+i*114}" y="446" width="15" height="70"/>`).join('')}</g><rect y="434" width="1200" height="3" fill="#7d95a8"/>
<g transform="translate(${x-60} 392)"><path d="M0 40V8q0-6 6-6h230c40 0 66 20 84 32 6 4 4 6-2 6z" fill="#f7f7f2"/><path d="M0 40V29h312l6 5q4 6-2 6z" fill="#1b4b86"/><path d="M252 9c18 3 30 9 40 16h-32q-8 0-8-7z" fill="#10233b"/>${Array.from({length:9},(_,i)=>`<rect x="${14+i*25}" y="11" width="15" height="11" rx="2" fill="#10233b"/>`).join('')}<path d="M0 25h318" stroke="#c9281c" stroke-width="2"/></g>
<rect y="500" width="1200" height="60" fill="url(#wv)"/></svg>`}
const minutes=d=>Math.round(Object.values(S.days[d]||{}).reduce((a,b)=>a+b,0)/60);
const prog=l=>{const a=inLine(l);return a.filter(v=>done(v.id)).length/a.length};
function home(){
  const n=due().length,fresh=!Object.keys(S.levels).length,cur=read('sm-run'),go=[...LINES].map(l=>nextOf(l.id)).filter(Boolean)[0],t=day(),max=Math.max(20,...[6,5,4,3,2,1,0].map(i=>minutes(t-i)));
  const main=cur?`<button class="big" id="resume">Reprendre l’exercice en cours</button>`:go?`<button class="big" data-lv="${go.id}">${fresh?'Ouvrir le carnet':'Continuer : '+esc(go.title)}</button>`:'';
  app.innerHTML=`<section class="hero">${scene(prog('h'))}<div class="say"><h1>${fresh?'Le carnet de Haru':'Prochain arrêt'}</h1><p>${fresh?INTRO:go?esc(LINES.find(l=>l.id===go.line).stages[go.stage][3]):'Toutes les lignes sont terminées. Haru serait fière.'}</p><div class="row">${main}${n?`<a class="alt" href="#reviser" style="text-decoration:none">Réviser ${n} carte${n>1?'s':''}</a>`:''}</div></div></section>
<div class="wrap"><div class="day"><div><h2>Choisis ta ligne</h2><p class="soft" style="margin-top:8px">Hiragana et katakana sont ouverts dès le départ. Les autres lignes s’ouvrent quand tu sais lire leurs signes.</p></div>
<div><p class="soft" style="margin-bottom:6px">Aujourd’hui : <b style="color:var(--ink)">${minutes(t)} min</b> sur 15 à 20</p><div class="week">${[6,5,4,3,2,1,0].map(i=>{const m=minutes(t-i),d=new Date();d.setDate(d.getDate()-i);return`<div><b title="${m} min" style="height:${Math.round(m/max*56)}px"></b>${i?d.toLocaleDateString('fr',{weekday:'short'}).slice(0,3):'auj.'}</div>`}).join('')}</div></div></div>
<div class="lines">${LINES.map(l=>{const x=nextOf(l.id),f=inLine(l.id)[0],all=inLine(l.id).every(v=>done(v.id));const why=l.id==='m'?WORD_SETS.find((s,i)=>!done(`m-${i+1}b`))?.[1]:l.req;
  return`<a class="ln" style="--c:${l.color}" href="#ligne-${l.id}"><span class="sq" lang="ja">${l.kana}</span><span><h3>${l.name}</h3><span class="soft">${l.sub}. ${l.what}.</span><span class="bar" style="display:block"><i style="width:${prog(l.id)*100}%"></i></span></span><span class="go">${all?'Terminée':x?(isOpen(f)&&!done(f.id)?'Commencer':'Continuer'):`S’ouvre après ${reqName(why)}`}</span></a>`}).join('')}</div></div>`;
  $('#resume')?.addEventListener('click',()=>run(cur))}
const reqName=id=>{const v=BY[id];if(!v)return'le niveau précédent';const l=LINES.find(x=>x.id===v.line);return`l’épreuve de ${l.stages[v.stage][0]} (${l.name.toLowerCase()})`};
document.addEventListener('click',e=>{const b=e.target.closest('[data-lv]');if(b&&!b.disabled)start(b.dataset.lv)});

function lineView(id){const l=LINES.find(x=>x.id===id);if(!l)return home();const nx=nextOf(id);
  app.innerHTML=`<div class="wrap" style="--c:${l.color}"><a href="#carte">Toutes les lignes</a><h1 style="margin-top:14px">${l.name}</h1><p class="soft" style="margin-top:8px">${l.sub}. ${l.what}.${id==='h'||id==='k'?' Tu connais déjà une étape ? Passe directement son épreuve.':''}</p>
${l.stages.map((s,i)=>{const vs=inLine(id).filter(v=>v.stage===i),end=done(vs.at(-1).id),open=vs.some(isOpen);
  return`<section><div class="sign"><div class="nm"><span class="ja" lang="ja">${s[1]}</span><h2>${s[0]}</h2></div><div class="bd"><span>${l.stages[i-1]?.[0]||''}</span><i></i><span>${l.stages[i+1]?.[0]||''}</span></div></div>
${open||end?`<p class="tale">${s[3]}${end?' '+s[4]:''}</p>`:vs[0].req&&!done(vs[0].req)?`<p class="soft" style="padding-top:12px">S’ouvre après ${reqName(vs[0].req)}.</p>`:''}
<div class="lvs">${vs.map(v=>`<button class="lv ${v.kind==='test'?'test':''} ${nx===v?'now':''}" data-lv="${v.id}" ${isOpen(v)?'':'disabled'}><span class="ja" lang="ja">${v.label}</span><b>${v.kind==='test'?'Épreuve':v.title}</b><small>${v.kind==='test'?'Tout mélangé':v.sub} ${isOpen(v)?dots(stars(v.id)):'· fermé'}</small></button>`).join('')}</div></section>`}).join('')}</div>`;
  const now=$('.lv.now');if(now&&nx!==inLine(id)[0])now.scrollIntoView({block:'center'})}

// ---------- album ----------
let tab='h';
function album(){
  const known=new Set(learned()),[a,b]=tab!=='m'?rowsOf(tab):[[],[]],ks=r=>r[2].map(([k,r])=>{const m=mastery(k),on=known.has(k);return`<button class="${on?'':'un'}" data-k="${k}" aria-label="${r}${on?'':', pas encore appris'}"><span class="ja" lang="ja" style="${on?`opacity:${.3+m*.7}`:''}">${k}</span><small>${r}</small></button>`}).join('');
  const got=WORDS.filter(w=>S.cards['m'+w.k]);
  app.innerHTML=`<div class="wrap"><h1>L’album</h1><p class="soft" style="margin-top:8px">L’encre fonce à mesure que tu retiens un signe. Touche-le pour revoir son astuce et t’entraîner.</p>
<div class="tabs">${[['h','Hiragana'],['k','Katakana'],['m','Mots']].map(([i,n])=>`<button data-tab="${i}" aria-pressed="${tab===i}">${n}</button>`).join('')}</div>
${tab==='m'?(got.length?`<div class="wl">${got.map(w=>`<button data-say="${esc(w.say)}"><span class="ja" lang="ja">${w.k}</span><span>${esc(w.fr)}</span></button>`).join('')}</div>`:'<p>Aucun mot pour l’instant. Ils arrivent avec la ligne « Les mots », après l’épreuve de Tōkyō.</p>'):
`<div class="alb">${a.map(r=>ks(r)+'<span></span>'.repeat(5-r[2].length)).join('')}</div><h2 style="margin:28px 0 12px">Sons modifiés et combinés</h2><div class="alb">${b.filter(r=>r[0]!=='tt').map(ks).join('')}</div>`}</div>`;
  $$('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;album()});$$('[data-k]').forEach(b=>b.onclick=()=>sheet(b.dataset.k))}
function sheet(k){const d=document.createElement('dialog');document.body.append(d);d.onclose=()=>{d.remove()};
  const m=Math.round(mastery(k)*100);
  const draw=mode=>{d.innerHTML=`<div class="in"><div class="row"><span class="ja" lang="ja" style="font-size:64px;line-height:1">${k}</span><span style="font-size:28px;font-weight:700">${INFO[k].r}</span>${sbtn(k,'s')}</div>${TIP[k]?`<p>${TIP[k]}</p>`:''}<div id="tb"></div><p class="soft">Maîtrise : ${m} %</p><div class="row" style="justify-content:center"><button class="alt" id="dm">Voir le tracé</button><button class="alt" id="md">${mode==='guide'?'De mémoire':'Avec modèle'}</button><button class="big" id="cl">Fermer</button></div></div>`;
    let i=0,box;const step=()=>{box=traceBox($('#tb',d),k[i],mode,r=>{i++;if(i<k.length)step();else{const t=$('.tip',d);t.textContent=r.ok?'Joli trait.':r.alike?`Cela ressemble plutôt à ${r.alike}.`:'C’est tracé. Recommence pour le fixer.'}})};step();
    $('#dm',d).onclick=()=>box.demo();$('#md',d).onclick=()=>draw(mode==='guide'?'mem':'guide');$('#cl',d).onclick=()=>d.close()};
  d.showModal();draw('guide')}

function review(){const n=due().length,t=day(),wk=[1,2,3,4,5,6,7].map(i=>Object.values(S.cards).filter(c=>c.d===t+i).length),mx=Math.max(1,...wk);
  const bad=Object.entries(S.cards).filter(([k,c])=>c.x>1&&c.b<3&&cardOf(k)).sort((a,b)=>b[1].x-a[1].x).slice(0,12);
  app.innerHTML=`<div class="wrap"><h1>${n?`${n} carte${n>1?'s':''} à revoir`:'Rien à revoir aujourd’hui'}</h1><p class="soft" style="margin:10px 0 20px">Chaque bonne réponse éloigne la carte : 1, 3, 7, 16, 35 puis 90 jours. Une erreur la ramène dès demain.</p>${n?`<button class="big" id="rv">Réviser ${Math.min(n,20)} carte${n>1?'s':''}</button>`:''}
<h2 style="margin:36px 0 12px">Les sept prochains jours</h2><div class="week" style="max-width:520px;height:110px">${wk.map((c,i)=>{const d=new Date();d.setDate(d.getDate()+i+1);return`<div>${c||''}<b style="height:${c/mx*56}px"></b>${d.toLocaleDateString('fr',{weekday:'short'}).slice(0,3)}</div>`}).join('')}</div>
${bad.length?`<h2 style="margin:36px 0 12px">Tes signes et mots difficiles</h2><div class="tiles" style="justify-content:start">${uniq(bad.map(([k])=>{const c=cardOf(k);return plain(c.k||c.w?.k||c.p.jp)})).map(x=>`<span class="op ja mid" lang="ja">${x}</span>`).join('')}</div>`:''}</div>`;
  $('#rv')?.addEventListener('click',()=>run({id:'review',q:buildReview(),i:0,ok:0,n:0,res:{},t0:Date.now()}))}

function settings(){app.innerHTML=`<div class="wrap"><h1>Réglages</h1><div class="set">
<label>Exercices avec le son<input type="checkbox" id="s-voice" ${SET.voice?'checked':''}></label>
<label>Toujours afficher le romaji<input type="checkbox" id="s-rom" ${SET.romaji?'checked':''}></label>
<label>Vitesse de la voix<input type="range" id="s-rate" min=".6" max="1.1" step=".05" value="${SET.rate}"></label></div>
<div class="row" style="margin-top:20px"><button class="alt" id="s-try">Tester la voix</button><span class="soft">${VOICE?'Voix japonaise de ton appareil.':TTS?'Voix de Claude, faute de voix japonaise sur cet appareil.':'Aucune voix japonaise trouvée : les exercices d’écoute deviennent des exercices de lecture.'}</span></div>
<h2 style="margin:34px 0 8px">Sauvegarde</h2><p id="sync">${syncText()}</p>
<h2 style="margin:34px 0 8px">Micro</h2><p>${micOff?'La reconnaissance vocale n’est pas disponible ici. Tu répètes à voix haute et tu t’évalues toi-même. Pour l’essayer, ouvre cette page dans Chrome.':'Dans les exercices oraux, l’appli peut écouter ta prononciation. C’est expérimental et cela ne compte jamais dans ta note.'}</p>
<h2 style="margin:34px 0 8px">Crédits</h2><p>Tracés des kana : <a href="https://kanjivg.tagaini.net">KanjiVG</a>, © Ulrich Apel, licence <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>, extraits du fichier d’origine.</p></div>`;
  const u=()=>{SET.voice=$('#s-voice').checked;SET.romaji=$('#s-rom').checked;SET.rate=+$('#s-rate').value;keep('sm-set',SET)};$$('.set input').forEach(e=>e.onchange=u);$('#s-try').onclick=()=>{u();speak('こんにちは')}}

// ---------- déroulé ----------
let RUN=null,keys=null,last=0;
function start(id){const v=BY[id];if(!isOpen(v))return;refresh();run({id,q:build(v),i:0,ok:0,n:0,res:{},t0:Date.now()})}
function run(r){RUN=r;document.body.className='run';last=Date.now();document.body.scrollTop=0;scrollTo(0,0);step()}
function tick(){const n=Date.now(),s=Math.min(60,(n-last)/1000);last=n;const d=S.days[day()]||={};d[DEV]=Math.round((d[DEV]||0)+s);keep('sm-state',S)}
// note une réponse ; g = [réussites, total] ; une carte ratée une fois compte comme ratée pour la séance
function mark(e,ok,g=[ok?1:0,1]){if(!e.again){RUN.ok+=g[0];RUN.n+=g[1]}for(const c of e.cards||[])RUN.res[c]=(RUN.res[c]??true)&&ok;
  if(!ok&&(e.again||0)<2)RUN.q.splice(Math.min(RUN.i+4,RUN.q.length),0,{...e,again:(e.again||0)+1})}
function next(){tick();RUN.i++;step()}
function step(){keys=null;if(RUN.i>=RUN.q.length)return finish();keep('sm-run',RUN);
  const e=RUN.q[RUN.i],l=LINES.find(x=>x.id===BY[RUN.id]?.line);
  app.innerHTML=`<div class="ex" style="--c:${l?.color||'var(--c1)'}"><div class="hd"><button id="quit">Quitter</button><div class="bar" role="progressbar" aria-label="Avancement" aria-valuenow="${RUN.i}" aria-valuemax="${RUN.q.length}"><i style="width:${RUN.i/RUN.q.length*100}%"></i></div><span class="soft">${e.again?'On revoit':`${RUN.i+1} / ${RUN.q.length}`}</span></div><div class="bx"></div><div class="ft"></div></div>`;
  $('#quit').onclick=()=>{location.hash==='#carte'||!location.hash?(RUN=null,route()):location.hash='#carte'};
  EX[e.t]($('.bx'),$('.ft'),e)}
function cont(ft,label='Continuer'){ft.innerHTML=`<button class="big" style="width:100%" id="ok">${label}</button>`;const b=$('#ok');b.onclick=()=>{b.onclick=null;next()};b.focus({preventScroll:true})}
function feedback(ft,ok,html,quick){const r=RUN,i=r.i;
  ft.innerHTML=`<div class="fb ${ok?'':'ko'}" role="status"><div><b>${ok?'Juste':'Pas tout à fait'}</b>${html?`<div>${html}</div>`:''}</div><button class="big" id="ok">Continuer</button></div>`;
  let t;const go=()=>{clearTimeout(t);if(RUN===r&&r.i===i)next()};$('#ok').onclick=go;$('#ok').focus({preventScroll:true});$('.fb').scrollIntoView({block:'nearest'});
  if(ok&&quick)t=setTimeout(go,900)}
const EX={
  lesson(bx,ft,e){bx.innerHTML=`<h2 ${e.ja?'class="ja"':''}>${e.title}</h2><div class="note"><p>${e.html}</p></div>`;cont(ft,'J’ai compris')},
  set(bx,ft,e){bx.innerHTML=`<h2>${e.title}</h2><div class="note"><p>${e.html}</p></div><div class="sets">${e.ks.map(k=>`<button class="op ja" data-say="${k}"><span lang="ja">${k}</span><small>${rom(k)}</small></button>`).join('')}</div>`;cont(ft,'J’ai compris')},
  intro(bx,ft,e){bx.innerHTML=`<div class="row" style="justify-content:center"><span class="ja" lang="ja" style="font-size:76px;line-height:1">${e.k}</span><b style="font-size:34px">${rom(e.k)}</b>${sbtn(e.k,'s')}</div><p>${TIP[e.k]||''}</p><div id="tb"></div>`;
    if(canHear())speak(e.k);const b=traceBox($('#tb'),e.k,'guide',()=>cont(ft));ft.innerHTML='<div class="row" style="justify-content:center"><button class="alt" id="dm">Revoir le tracé</button><button class="alt" id="sk">Passer</button></div>';$('#dm').onclick=()=>b.demo();$('#sk').onclick=next;b.demo()},
  trace(bx,ft,e){bx.innerHTML=`<p class="ask">Trace en ${INFO[e.k].line==='h'?'hiragana':'katakana'}, sans modèle</p><div class="row"><b style="font-size:44px;line-height:1">${rom(e.k)}</b>${sbtn(e.k,'s')}</div><div id="tb"></div>`;
    if(canHear())speak(e.k);const end=(ok,html)=>{mark(e,ok);feedback(ft,ok,html,true)};
    const b=traceBox($('#tb'),e.k,'mem',r=>end(r.ok,r.ok?'':r.alike?`Ton dessin ressemble plutôt à <span lang="ja">${r.alike}</span> (${rom(r.alike)}). Compare avec <span lang="ja">${e.k}</span>.`:r.hint?'Tu as eu besoin du modèle. Ce signe reviendra.':'Quelques traits à reprendre. Ce signe reviendra.'));
    ft.innerHTML='<div class="row" style="justify-content:center"><button class="alt" id="cl">Effacer</button><button class="alt" id="dm">Je ne sais plus</button></div>';$('#cl').onclick=b.clear;$('#dm').onclick=()=>b.demo()},
  write(bx,ft,e){let i=0,good=0;const miss=[];const cs=[...e.k];
    bx.innerHTML=`<p class="ask">${e.ask}</p><div class="row" style="justify-content:center"><b style="font-size:30px;line-height:1.2">${esc(e.big)}</b>${sbtn(e.say,'s')}</div><div class="cells"></div><div id="tb"></div>`;
    if(canHear())speak(e.say);let b;const cells=()=>$('.cells').innerHTML=cs.map((c,j)=>`<span class="ja ${j===i?'cur':''} ${miss.includes(j)?'miss':''}" lang="ja">${j<i?c:''}</span>`).join('');
    const one=()=>{cells();b=traceBox($('#tb'),cs[i],'mem',r=>{r.ok?good++:miss.push(i);i++;if(i<cs.length)one();else{cells();const ok=!miss.length;mark(e,ok,[good/cs.length,1]);feedback(ft,ok,`${jp(e.k,true)}${ok?'':'. À reprendre : <span lang="ja">'+uniq(miss.map(m=>cs[m])).join(' ')+'</span>'}`,true)}});
      if('ゃゅょっァィェャュョッ'.includes(cs[i]))$('.tip').textContent='Petit signe : écris-le plus petit, en bas à gauche.'};
    ft.innerHTML='<div class="row" style="justify-content:center"><button class="alt" id="cl">Effacer</button><button class="alt" id="dm">Je ne sais plus</button></div>';$('#cl').onclick=()=>b.clear();$('#dm').onclick=()=>b.demo();one()},
  choose(bx,ft,e){
    const big=e.snd?`<button class="snd" style="width:104px;height:104px" data-say="${esc(e.snd)}" aria-label="Réécouter">${SPK}</button>`:e.ja?`<div class="huge ${e.md?'md':''} ja">${e.aid?jp(e.big):`<span lang="ja">${plain(e.big)}</span>`}</div>`:`<div class="huge ${e.sm?'sm':'md'}">${esc(e.big)}</div>`;
    bx.innerHTML=`<p class="ask">${esc(e.ask)}</p>${big}<div class="opts ${e.one?'one':''}">${e.opts.map((o,i)=>`<button class="op ${e.optJa?'ja':''} ${e.mid?'mid':''}" data-i="${i}">${e.optJa?(e.aid?jp(o):`<span lang="ja">${plain(o)}</span>`):esc(o)}</button>`).join('')}</div>${e.snd?'<button class="soft" id="mute">Je ne peux pas écouter maintenant</button>':''}`;
    if(canHear()&&(e.snd||e.auto))speak(e.snd||e.say);
    $('#mute')?.addEventListener('click',()=>{SET.voice=false;keep('sm-set',SET);const k=e.cards[0]?.slice(1),c=cardOf(e.cards[0]);RUN.q[RUN.i]=INFO[k]?X.find(k,e.opts):X.mean(c.w||c.p,c.w?WORDS:phrs(c.t,c.p.i));step()});
    const pickOne=i=>{if(!keys)return;keys=null;const ok=i===e.a;$('#mute')?.remove();$$('.opts .op').forEach((b,j)=>{b.disabled=true;if(j===e.a)b.classList.add('yes');else if(j===i)b.classList.add('no')});
      if(canHear()&&e.say&&!e.auto)speak(e.say);mark(e,ok);
      let h=e.note?esc(e.note):e.reveal?jp(e.reveal,true):'';if(!ok&&e.cards[0]){const k=e.cards[0].slice(1),w=e.opts[i];if(TIP[k])h+=TIP[k];if(INFO[w])h+=`<br><span lang="ja">${w}</span> se lit « ${rom(w)} ».`}
      feedback(ft,ok,h,!h||(ok&&!e.note))};
    keys=k=>{const n=+k-1;if(n>=0&&n<e.opts.length)pickOne(n)};$$('.opts .op').forEach((b,i)=>b.onclick=()=>pickOne(i))},
  pairs(bx,ft,e){const L=shuf(e.items.map((x,i)=>i)),R=shuf(L);let a=null,b=null,left=L.length,err=0;
    bx.innerHTML=`<p class="ask">Associe chaque signe à son son</p><div class="opts">${L.map((x,i)=>`<button class="op ja" data-a="${x}"><span lang="ja">${e.items[x][0]}</span></button><button class="op" data-b="${R[i]}">${e.items[R[i]][1]}</button>`).join('')}</div>`;
    const go=()=>{if(a===null||b===null)return;const x=$(`[data-a="${a}"]`),y=$(`[data-b="${b}"]`),ok=a===b;a=b=null;x.classList.remove('sel');y.classList.remove('sel');
      if(ok){x.classList.add('gone');y.classList.add('gone');if(!--left){mark({cards:[],again:2},true);RUN.ok+=Math.max(0,e.items.length-err)/e.items.length;RUN.n++;feedback(ft,true,err?`${err} erreur${err>1?'s':''} en chemin.`:'',true)}}
      else{err++;[x,y].forEach(z=>{z.classList.add('no');setTimeout(()=>z.classList.remove('no'),450)})}};
    $$('[data-a]').forEach(z=>z.onclick=()=>{$$('[data-a]').forEach(q=>q.classList.remove('sel'));z.classList.add('sel');a=+z.dataset.a;if(canHear())speak(e.items[a][0]);go()});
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
    $('#ok').onclick=()=>{const a=got.map(i=>e.tiles[i]),ok=e.sent?sameSentence(a,e.ans):a.join('')===e.ans.join('');$$('.tiles button').forEach(b=>b.disabled=true);if(canHear())speak(e.say);mark(e,ok);feedback(ft,ok,ok?'':jp(e.ans.join(e.sent?' ':'')),true)}},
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
function finish(){document.body.className='';const r=RUN,v=BY[r.id],p=r.n?r.ok/r.n:1,s=p>=.95?3:p>=.85?2:p>=.7?1:0;RUN=null;keep('sm-run',null);
  Object.entries(r.res).forEach(([k,ok])=>grade(k,ok));let first=false;
  if(v){const o=S.levels[v.id]||{s:0,v:0};first=!o.s&&s>0;if(s||o.s)S.levels[v.id]={s:Math.max(o.s,s),v:Math.max(o.v,r.v||0)}}
  save();refresh();
  const l=v&&LINES.find(x=>x.id===v.line),nx=v&&nextOf(v.line),bad=Object.keys(r.res).filter(k=>!r.res[k]).map(k=>{const c=cardOf(k);return plain(c.k||c.w?.k||c.p.jp)}),pass=!v||s>0;
  app.innerHTML=`<div class="ex end"><div class="bx"><div class="stamp ${pass?'':'off'}" lang="ja" aria-hidden="true">${pass?(s===3?'優':'済'):'再'}</div><h1>${!v?'Révision terminée':s===3?'Impeccable':s?'Niveau réussi':'Encore un essai'}</h1>${v?dots(s):''}
<p>${Math.round(p*100)} % du premier coup${r.v?`, ${r.v} signes par minute`:''}.${v&&!s?' Il faut 70 % pour avancer. Les signes ratés reviendront plus souvent.':''}</p>
${first&&v.kind==='test'?`<div class="note"><p class="tale" style="padding:0">${l.stages[v.stage][4]}</p></div>`:''}
${bad.length?`<div><p class="soft" style="margin-bottom:8px">À revoir demain</p><div class="tiles">${uniq(bad).map(x=>`<span class="op ja mid" lang="ja">${x}</span>`).join('')}</div></div>`:''}</div>
<div class="row" style="justify-content:center">${v&&s&&nx?`<button class="big" data-lv="${nx.id}">Suivant : ${esc(nx.title)}</button>`:''}${v?`<button class="${s?'alt':'big'}" data-lv="${v.id}">Recommencer</button>`:''}<button class="alt" id="bk">${v?'Voir la ligne':'Retour au voyage'}</button></div></div>`;
  $('#bk').onclick=()=>{const h=v?`#ligne-${v.line}`:'#carte';location.hash===h?route():location.hash=h};scrollTo(0,0)}
addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(keys&&/^[1-4]$/.test(e.key)){e.preventDefault();keys(e.key)}else if(e.key===' '&&!e.target.closest('button,a')){const b=$('.ex [data-say]');if(b){e.preventDefault();b.click()}}});

function route(){RUN=null;document.body.className='';keys=null;refresh();const h=location.hash.slice(1)||'carte';$$('nav a').forEach(a=>{const on=a.hash.slice(1)===(h.startsWith('ligne')?'carte':h);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  scrollTo(0,0);h.startsWith('ligne-')?lineView(h.slice(6)):({album,reviser:review,reglages:settings}[h]||home)()}
addEventListener('hashchange',route);route();
{const r=read('sm-run');if(r&&r.i>0&&Date.now()-(read('sm-at')||0)<45e3)run(r);setInterval(()=>{if(RUN&&!document.hidden)keep('sm-at',Date.now())},5000)}
connect(()=>{if(!RUN&&!$('.end')&&!$('dialog'))route();else refresh()});
