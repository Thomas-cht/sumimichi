// Le déroulé d'une séance : l'exercice, la correction, la note, la fin.
// ---------- déroulé ----------
let RUN=null,keys=null,last=0;
function start(id,neuf){const v=BY[id];if(!v||!isOpen(v))return;refresh();LASTLINE=v.line;keep('sm-line',v.line);
  if(!neuf&&enCours(id)){run(reprise(S.part[id]));toast('t-mi',`<span>On reprend à l’étape</span><b>${RUN.part} sur ${nbParts(RUN)}</b>`)}else run(newRun(id,build(v)))}
// ---------- les étapes : un niveau long se fait en plusieurs fois ----------
const nbParts=r=>r.q.reduce((m,e)=>Math.max(m,e.part||1),1);
const enCours=id=>{const p=S.part[id];return Array.isArray(p?.q)&&p.i<p.q.length&&!!BY[id]};
const partNo=id=>{const p=S.part[id];return p.q[p.i].part||p.part||1};
// bornes de l'étape en cours : [numéro, nombre, début, fin]
function borne(r){const d=r.q.map((e,i)=>e.part>1?i:-1).filter(i=>i>0),j=d.filter(i=>i<=r.i).length;return[j+1,d.length+1,j?d[j-1]:0,d[j]??r.q.length]}
// Garde la place dans le niveau, pour reprendre un autre jour ou sur un autre appareil
function garde(r){const{got,coins,lv,...x}=r;S.part[r.id]={...JSON.parse(JSON.stringify(x)),jour:day(),t:Date.now()};
  Object.entries(S.part).filter(([,p])=>p.q).sort((a,b)=>b[1].t-a[1].t).slice(6).forEach(([k])=>{S.part[k]={t:Date.now()}})}
// Un autre jour, on relit d'abord les signes déjà vus dans ce niveau
function reprise(p){const r={...JSON.parse(JSON.stringify(p)),got:{},res:{},graded:[],won:{},max:p.i},e=r.q[r.i];r.part=e.part||p.part||1;
  if(p.jour!==day()){const vus=uniq(r.q.slice(0,r.i).filter(x=>x.t==='intro').map(x=>x.k));
    if(vus.length>1){const l=shuf(vus).slice(0,4).map((k,j)=>({...X[j%2?'find':'read'](k,vus),u:'r'+day()+j,rap:1}));if(e.part){l[0].part=e.part;e.part=0}r.q.splice(r.i,0,...l)}}
  return r}
// L'écran entre deux étapes
function etape(e){hush();const r=RUN,n=nbParts(r),q0=e.part;fileRun(r);r.res={};bump('et');const po=r.coins||0;if(po)gagne(po);r.coins=0;garde(r);refresh();const won=stampDay();save();RUN=null;keep('sm-run',null);
  const got=Object.entries(r.got),fait=minutes(day()),but=S.pace.m||20,assez=fait>=but,v=BY[r.id],reste=n-q0+1;r.got={};
  app.innerHTML=`<div class="ex end"><div class="mat"><i class="bun" aria-hidden="true"></i><div class="bx washi"><div class="marches" role="img" aria-label="Étape ${q0-1} sur ${n} terminée">${Array.from({length:n},(_,i)=>`<i class="${i<q0-1?'on':''}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15"/><path d="M12 21l6 6 11-13" pathLength="1"/></svg></i>`).join('')}</div><h1>Étape ${q0-1} sur ${n}</h1><p>Ta place est gardée. ${reste>1?`Encore ${reste} étapes`:'Encore une étape'}, et le niveau est à toi.</p>
${got.length?gains(got):''}${won?gagneTampon(won):''}${temps(fait,but)}<div class="fin"><p class="soft">Missions du jour</p>${questList()}</div></div></div>
<div class="ft row mid"><button class="${assez?'alt':'big'}" id="suite">Continuer</button><button class="${assez?'big':'alt'}" data-go="#ville-${v.line}${v.stage}">${assez?'J’ai fini pour aujourd’hui':'M’arrêter là'}</button></div></div>`;
  document.body.className='run';setDesk(true);
  $('#suite').onclick=()=>{r.part=q0;run(r)};versHash();scrollTo(0,0);setTimeout(AMB.thump,280)}
// Le temps du jour, en un trait de pinceau
const temps=(fait,but=S.pace.m||20)=>`<div class="temps" role="img" aria-label="${fait} minutes sur ${but} aujourd’hui"><svg viewBox="0 0 300 26" preserveAspectRatio="none" aria-hidden="true"><path class="lit" d="M8 15Q80 7 150 14T292 11"/><path class="enc" pathLength="1" style="--p:${Math.min(1,fait/but).toFixed(3)}" d="M8 15Q80 7 150 14T292 11"/></svg><span>${fait>=but?`<b>${fait} min</b> aujourd’hui, ton temps est fait`:`<b>${fait} min</b> sur ${but} aujourd’hui`}</span></div>`;
const gains=got=>`<div class="gains"><p class="soft">Étoiles gagnées dans l’album</p><div class="tiles">${got.slice(0,12).map(([k,n])=>`<span class="gn"><span class="ja" lang="ja">${k.slice(1)}</span>${starStrip(n,5)}</span>`).join('')}</div>${got.length>12?`<p class="soft">et ${got.length-12} autres</p>`:''}</div>`;
const gagneTampon=won=>{const st=streak(),n=quests().filter(x=>!x.done).length;return`<div class="won">${stampSvg(day(),won,st.at[day()])}<div><h2>${won===2?'Tampon doré':'Tampon du jour'}</h2><p>« ${seal(day())[1]} » allume une lanterne sur ton chemin. ${won===2?'Les trois missions sont faites.':`Encore ${n} mission${n>1?'s':''} pour le tampon doré.`} ${st.n>1?`${st.n} jours de suite.`:''}</p></div></div>`};
const versHash=()=>$$('[data-go]').forEach(b=>{b.onclick=()=>{const h=b.dataset.go;(location.hash||'#carte')===h?route():location.hash=h}});
const setDesk=on=>{const d=$('#desk');if(on&&!d)document.body.prepend(desk());else if(!on)d?.remove()};
const NAMES={drill:'Signes renforcés',tr:'Tracés terminés',ear:'Écoute terminée',rd:'Lecture terminée',wd:'Petits mots terminés'};
// pt[exercice] = [meilleure part réussie, poids] : on peut refaire, seule la meilleure tentative compte
const newRun=(id,q,o={})=>({id,q:q.map((e,u)=>({...e,u})),i:0,max:0,pt:{},res:{},won:{},got:{},t0:Date.now(),...o});
function run(r){RUN=r;$$('dialog').forEach(d=>d.close());document.body.className='run';setDesk(true);AMB.set('table');last=Date.now();scrollTo(0,0);step()}
function tick(){const n=Date.now(),s=Math.min(60,(n-last)/1000);last=n;const d=S.days[day()]||={};d[DEV]=Math.round((d[DEV]||0)+s);keep('sm-state',S)}
const once=(e,x)=>{const k=e.u+x;return RUN.won[k]?false:(RUN.won[k]=1,true)};
// une réussite : elle compte pour les étoiles du signe, et pour la mission « à renforcer » quand il a été lu et tracé
function gain(id){win(id);RUN.won[id]=1;const k=id.slice(1);if(RUN.id==='drill'&&RUN.won['r'+k]&&RUN.won['w'+k]&&!RUN.won['f'+k]){RUN.won['f'+k]=1;bump('fix')}}
// réponse donnée dans un jeu ; une carte ratée une fois sera revue plus tôt, sans rien perdre
function hit(id,ok){RUN.res[id]=(RUN.res[id]??true)&&ok;if(ok)gain(id)}
function points(e,good,w){const o=RUN.pt[e.u]?.[0]||0;RUN.pt[e.u]=[Math.min(1,Math.max(o,w?good/w:1)),w];plateau()}
function mark(e,ok,g=[ok?1:0,1]){points(e,...g);for(const c of e.cards||[])RUN.res[c]=(RUN.res[c]??true)&&ok;const c0=e.cards?.[0]||'';
  if(ok&&once(e,'ok')){(e.star||e.cards||[]).forEach(gain);if(e.t==='trace')bump('tr');if(e.snd||RUN.id==='ear')bump('ear');else if(c0[0]==='r')bump('rd');if(e.t==='vivid'||/^[me]/.test(c0))bump('wd')}
  const later=RUN.q.some((x,i)=>i>RUN.i&&x.u===e.u);
  if(ok)RUN.q=RUN.q.filter((x,i)=>i<=RUN.i||x.u!==e.u);else if(!later&&(e.again||0)<2)RUN.q.splice(Math.min(RUN.i+4,RUN.q.length),0,{...e,part:0,again:(e.again||0)+1})}
function next(){hush();tick();RUN.i++;step()}
const redo=()=>{hush();step()};
function step(){keys=null;if(RUN.i>=RUN.q.length)return finish();if(RUN.q[RUN.i].part>(RUN.part||1))return etape(RUN.q[RUN.i]);RUN.max=Math.max(RUN.max,RUN.i);keep('sm-run',RUN);
  const e=RUN.q[RUN.i],l=LINES.find(x=>x.id===BY[RUN.id]?.line),cl=RUN.cli!=null,[pj,pn,pa,pb]=borne(RUN);
  app.innerHTML=`<div class="ex ${/^(intro|trace|write)$/.test(e.t)||e.how==='write'?'ink-ex':''}" style="--c:${l?`var(--l${l.id})`:'var(--c1)'}"><div class="hd"><button id="quit">Quitter</button><button id="prev" aria-label="Exercice précédent" ${RUN.i?'':'disabled'}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="bars" role="progressbar" aria-label="${pn>1?`Étape ${pj} sur ${pn}`:'Avancement'}" aria-valuenow="${RUN.i-pa}" aria-valuemax="${pb-pa}">${Array.from({length:pn},(_,j)=>`<div class="bar"><i style="width:${j+1<pj?100:j+1>pj?0:(RUN.i-pa)/(pb-pa)*100}%"></i></div>`).join('')}</div><button id="fwd" aria-label="Exercice suivant" ${RUN.i<RUN.max?'':'disabled'}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><span class="soft">${e.rap?'Rappel':e.again?'On revoit':`${RUN.i-pa+1} / ${pb-pa}`}</span></div>${cl?billet(RUN):''}<div class="mat"><i class="bun" aria-hidden="true"></i><div class="bx washi"></div></div><div class="ft"></div></div>`;
  $('#quit').onclick=()=>{hush();const r=RUN;RUN=null;keep('sm-run',null);if(r.coins){gagne(r.coins);save()}if(BY[r.id]&&r.i>0){fileRun(r);garde(r);save();toast('t-mi','<span>Ta place est gardée</span>')}route()};$('#prev').onclick=()=>{hush();RUN.i--;step()};$('#fwd').onclick=()=>{hush();RUN.i++;step()};
  EX[e.t]($('.bx'),$('.ft'),e)}
function cont(ft,label='Continuer'){ft.innerHTML=`<button class="big" style="width:100%" id="ok">${label}</button>`;const b=$('#ok');b.onclick=()=>{b.onclick=null;next()};b.focus({preventScroll:true})}
// voix : la lecture lancée après la réponse ; on attend qu'elle finisse avant d'enchaîner
let winkT;const wink=()=>{const c=$('.nap');if(!c)return;c.classList.add('up');clearTimeout(winkT);winkT=setTimeout(()=>c.classList.remove('up'),1600)};
function feedback(ft,ok,html,quick,voix,wait=900,titre=''){const r=RUN,i=r.i;if(ok)wink();
  ft.innerHTML=`<div class="fb ${ok?'':'ko'}" role="status"><div><b>${titre||(ok?'Juste':'Pas tout à fait')}</b>${html?`<div>${html}</div>`:''}</div><div class="row"><button class="alt" id="re">Refaire</button><button class="big" id="ok">Continuer</button></div></div>`;
  let t;const go=()=>{clearTimeout(t);if(RUN===r&&r.i===i)next()};$('#ok').onclick=go;$('#re').onclick=()=>{clearTimeout(t);redo()};$('#ok').focus({preventScroll:true});$('.fb').scrollIntoView({block:'nearest'});const me=$('#ok');
  if(ok&&quick){const a=new Promise(k=>t=setTimeout(k,wait)),lim=new Promise(k=>setTimeout(k,3200));Promise.race([Promise.all([a,voix]),lim]).then(()=>{if(me.isConnected)go()})}}
// Copie réduite de l'encre de l'élève
const mini=d=>`<svg viewBox="0 0 109 109" aria-hidden="true">${(d||[]).map(u=>`<path d="${brush(u,true)}"/>`).join('')}</svg>`;
const tools=(ft,b,ear)=>{ft.innerHTML=`<div class="row mid"><button class="alt" id="cl">Effacer</button><button class="alt" id="hp">Un indice</button>${ear?'<button class="alt" id="he">Entendre le mot</button>':''}<button class="alt" id="dm">Je ne sais plus</button></div>`;$('#cl').onclick=()=>b().clear();$('#hp').onclick=()=>b().help();$('#dm').onclick=()=>b().demo();if(ear)$('#he').onclick=ear};
// Aide pour un mot : sa phonétique, signe par signe. Elle se cache quand le mot est bien connu, mais reste à un toucher.
const phon=k=>(k.match(MORA)||[...k]).map(moraRom).join(' · ');
const aide=k=>starOf('m'+k)<4?`<b class="phon">${phon(k)}</b>`:`<button class="phon cachee" data-phon="${k}">Voir la phonétique</button>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-phon]');if(b)b.outerHTML=`<b class="phon">${phon(b.dataset.phon)}</b>`});
const EX={
  lesson(bx,ft,e){bx.innerHTML=`<h2 ${e.ja?'class="ja"':''}>${e.title}</h2><div class="note"><p>${e.html}</p></div>`;cont(ft,'J’ai compris')},
  set(bx,ft,e){bx.innerHTML=`<h2>${e.title}</h2><div class="note"><p>${e.html}</p></div><div class="sets">${e.ks.map(k=>`<button class="op ja" data-say="${k}"><span lang="ja">${k}</span><small>${rom(k)}</small></button>`).join('')}</div>`;cont(ft,'J’ai compris')},
  intro(bx,ft,e){const M=['guide','pale','mem'],T=['Suis le modèle','Le modèle s’efface','Sans modèle, de mémoire'];let n=0,b;
    bx.innerHTML=`<div class="row mid"><span class="ja big1" id="mod" lang="ja">${e.k}</span><b class="rom">${rom(e.k)}</b>${sbtn(e.k,'s')}<div class="cop">${M.map(()=>'<span></span>').join('')}</div></div><p class="memo">${TIP[e.k]||''}</p><p class="ask" id="ph"></p><div id="tb"></div>`;
    ft.innerHTML='<div class="row mid"><button class="alt" id="hp">Un indice</button><button class="alt" id="dm">Voir le tracé</button><button class="alt" id="sk">Passer</button></div>';
    const go=()=>{$('#ph').textContent=`${T[n]} (${n+1} sur 3)`;$('#mod').classList.toggle('hid',n===2);
      b=traceBox($('#tb'),e.k,{mode:M[n],s:strictOf(e.k),onInk:AMB.brush},r=>{const c=$$('.cop span')[n];if(!c)return;c.innerHTML=mini(r.drawn);if(r.ok)wink();if(n===2&&r.ok&&once(e,'tr')){bump('tr');gain('w'+e.k)}n++;
        if(n<3)return void setTimeout(()=>bx.isConnected&&go(),700);
        $('#mod').classList.remove('hid');$('#ph').textContent=r.ok?'Trois fois écrit. Ce signe est dans le carnet.':r.alike?`Ta dernière copie ressemble plutôt à ${r.alike} (${rom(r.alike)}). On le reverra.`:'Trois fois écrit. On le reverra bientôt pour le fixer.';if(canHear())speak(e.k);cont(ft)});
      if(!n)b.demo()};
    $('#hp').onclick=()=>b.help();$('#dm').onclick=()=>b.demo();$('#sk').onclick=next;if(canHear())speak(e.k);go()},
  trace(bx,ft,e){bx.innerHTML=`<p class="ask">Trace en ${INFO[e.k].line==='h'?'hiragana':'katakana'}, sans modèle</p><div class="row mid"><b class="rom">${rom(e.k)}</b>${sbtn(e.k,'s')}</div><div id="tb"></div>`;
    if(canHear())speak(e.k);
    const b=traceBox($('#tb'),e.k,{mode:'mem',s:strictOf(e.k,BY[RUN.id]?.kind==='test'),onInk:AMB.brush},r=>{mark(e,r.ok,[r.ok?1:r.hint&&!r.alike?.5:0,1]);feedback(ft,r.ok,`Précision : ${r.score} %. ${r.ok?'':r.alike?`Ton dessin ressemble plutôt à <span lang="ja">${r.alike}</span> (${rom(r.alike)}).`:r.hint?'Ce signe reviendra, à refaire de mémoire.':r.vague?'Compare ton encre avec le trait rouge : ce signe reviendra.':'Quelques traits à reprendre : ce signe reviendra.'}`,true,null,1700,!r.ok&&r.hint&&!r.alike&&r.score>=60?'Bien tracé, avec le modèle':'')});
    tools(ft,()=>b)},
  write(bx,ft,e){let i=0,good=0;const miss=[];const cs=[...e.k];
    bx.innerHTML=`<p class="ask">${e.ask}</p><div class="row mid"><b class="wd">${esc(e.big)}</b>${e.dict?sbtn(e.say,'s'):aide(e.k)}</div><div class="cells"></div><div id="tb"></div>`;
    if(e.dict&&canHear())speak(e.say);let b,heard=false;const cells=()=>$('.cells').innerHTML=cs.map((c,j)=>`<span class="ja ${j===i?'cur':''} ${miss.includes(j)?'miss':''}" lang="ja">${j<i?c:''}</span>`).join('');
    const one=()=>{cells();b=traceBox($('#tb'),cs[i],{mode:'mem',s:strictOf(e.dict?e.k:cs[i],BY[RUN.id]?.kind==='test'),onInk:AMB.brush},r=>{if(r.ok){good++;if(once(e,'w'+i)){bump('tr');gain('w'+cs[i])}}else miss.push(i);i++;if(i<cs.length)return void setTimeout(()=>bx.isConnected&&one(),500);cells();const ok=!miss.length&&!heard;
        const v=!e.dict&&canHear()?speak(e.say):null;mark(e,ok,[good/cs.length*(heard?.5:1),1]);feedback(ft,ok,`${jp(e.k,true)}${miss.length?'. À reprendre : <span lang="ja">'+uniq(miss.map(m=>cs[m])).join(' ')+'</span>':heard?'. Écrit après l’avoir entendu : ce mot reviendra.':''}`,true,v,1500)});
      if('ゃゅょっァィェャュョッ'.includes(cs[i]))$('.tip').textContent='Petit signe : écris-le plus petit, en bas à gauche.'};
    one();tools(ft,()=>b,!e.dict&&canHear()?()=>{heard=true;speak(e.say)}:null)},
  choose(bx,ft,e){
    const big=e.snd?`<button class="snd" style="width:104px;height:104px" data-say="${esc(e.snd)}" aria-label="Réécouter">${SPK}</button>`:e.ja?`<div class="huge ${e.md?'md':''} ja">${e.aid?jp(e.big):`<span lang="ja">${plain(e.big)}</span>`}</div>`:`<div class="huge ${e.sm?'sm':'md'}">${esc(e.big)}</div>${e.mot?aide(e.mot):''}`;
    bx.innerHTML=`<p class="ask">${esc(e.ask)}</p>${big}<div class="opts ${e.one?'one':''}">${e.opts.map((o,i)=>`<button class="op ${e.optJa?'ja':''} ${e.mid?'mid':''}" data-i="${i}">${e.optJa?(e.aid?jp(o):`<span lang="ja">${plain(o)}</span>`):esc(o)}</button>`).join('')}</div>${e.snd?'<button class="soft" id="mute">Je ne peux pas écouter maintenant</button>':''}`;
    if(canHear()&&e.snd)speak(e.snd);
    $('#mute')?.addEventListener('click',()=>{MUTE=true;const k=e.cards[0]?.slice(1),c=cardOf(e.cards[0]);RUN.q[RUN.i]={...(INFO[k]?X.find(k,e.opts):X.mean(c.w||c.p,c.w?WORDS:phrs(c.t,c.p.i))),u:e.u,again:e.again};step()});
    const pickOne=i=>{if(!keys)return;keys=null;const ok=i===e.a;$('#mute')?.remove();$$('.opts .op').forEach((b,j)=>{b.disabled=true;if(j===e.a)b.classList.add('yes');else if(j===i)b.classList.add('no')});
      const v=canHear()&&e.say?speak(e.say):null;mark(e,ok);
      let h=e.note?esc(e.note):e.reveal?jp(e.reveal,true):'';if(!ok&&e.cards[0]){const k=e.cards[0].slice(1),w=e.opts[i];if(TIP[k])h+=TIP[k];if(INFO[w])h+=`<br><span lang="ja">${w}</span> se lit « ${rom(w)} ».`}
      feedback(ft,ok,h,!h||(ok&&!e.note),v)};
    keys=k=>{const n=+k-1;if(n>=0&&n<e.opts.length)pickOne(n)};$$('.opts .op').forEach((b,i)=>b.onclick=()=>pickOne(i))},
  pairs(bx,ft,e){const L=shuf(e.items.map((x,i)=>i)),R=shuf(L);let a=null,b=null,left=L.length,err=0;const bad=new Set();
    bx.innerHTML=`<p class="ask">Associe chaque signe à son son</p><div class="opts">${L.map((x,i)=>`<button class="op ja" data-a="${x}"><span lang="ja">${e.items[x][0]}</span></button><button class="op" data-b="${R[i]}">${e.items[R[i]][1]}</button>`).join('')}</div>`;
    const go=()=>{if(a===null||b===null)return;const x=$(`[data-a="${a}"]`),y=$(`[data-b="${b}"]`),ok=a===b;a=b=null;x.classList.remove('sel');y.classList.remove('sel');
      if(ok){x.classList.add('gone');y.classList.add('gone');const k=e.items[+x.dataset.a][0];if(!bad.has(k)&&once(e,k)){gain('r'+k);bump('rd')}const v=canHear()?speak(e.items[+x.dataset.a][0]):null;if(!--left){points(e,Math.max(0,e.items.length-err)/e.items.length,1);feedback(ft,true,err?`${err} erreur${err>1?'s':''} en chemin.`:'',true,v)}}
      else{err++;bad.add(e.items[+x.dataset.a][0]);[x,y].forEach(z=>{z.classList.add('no');setTimeout(()=>z.classList.remove('no'),450)})}};
    $$('[data-a]').forEach(z=>z.onclick=()=>{$$('[data-a]').forEach(q=>q.classList.remove('sel'));z.classList.add('sel');a=+z.dataset.a;go()});
    $$('[data-b]').forEach(z=>z.onclick=()=>{$$('[data-b]').forEach(q=>q.classList.remove('sel'));z.classList.add('sel');b=+z.dataset.b;go()})},
  sprint(bx,ft,e){let i=0,good=0,t0=0;const bad=[];
    bx.innerHTML=`<h2>Lecture rapide</h2><p>${e.items.length} signes à lire à la suite. La précision donne les étoiles, la vitesse n’est là que pour te mesurer.</p>`;ft.innerHTML='<button class="big" style="width:100%" id="ok">C’est parti</button>';
    const one=()=>{if(i>=e.items.length){const v=Math.round(good/((Date.now()-t0)/60000)),old=S.levels[RUN.id]?.v||0;RUN.v=Math.max(RUN.v||0,v);points(e,good,e.items.length);
        bx.innerHTML=`<p class="ask">Lecture rapide</p><div class="huge md">${v} signes/min</div><p>${good} sur ${e.items.length} justes.${old&&v>old?` Ton record passe de ${old} à ${v}.`:''}</p>${bad.length?`<div class="tiles">${bad.map(k=>`<span class="op ja mid"><span lang="ja">${k}</span> ${rom(k)}</span>`).join('')}</div>`:''}`;cont(ft);if(bad.length){$('#ok').insertAdjacentHTML('beforebegin','<button class="alt" id="re" style="width:100%;margin-bottom:8px">Refaire pour gagner plus d’étoiles</button>');$('#re').onclick=redo}return}
      const c=e.items[i];let lock=false;bx.innerHTML=`<p class="soft">${i+1} / ${e.items.length}</p><div class="huge ja"><span lang="ja">${c.k}</span></div><div class="opts">${c.opts.map(o=>`<button class="op">${o}</button>`).join('')}</div>`;
      const p=j=>{if(lock||j>=c.opts.length)return;lock=true;const ok=j===c.a;hit('r'+c.k,ok);if(ok&&once(e,'s'+i))bump('rd');const b=$$('.op',bx);b[c.a].classList.add('yes');if(ok)good++;else{b[j].classList.add('no');bad.push(c.k)}i++;setTimeout(()=>bx.isConnected&&one(),ok?180:1100)};
      $$('.op',bx).forEach((b,j)=>b.onclick=()=>p(j));keys=k=>{if(+k>0)p(+k-1)}};
    $('#ok').onclick=()=>{ft.innerHTML='';t0=Date.now();one()}},
  meet(bx,ft,e){bx.innerHTML=`<p class="ask">Nouveau</p><div class="huge md ja">${jp(e.jp)}</div><p style="font-size:20px">${esc(e.fr)}</p>${sbtn(e.say)}`;if(canHear())speak(e.say);cont(ft)},
  build(bx,ft,e){const got=[];
    bx.innerHTML=`<p class="ask">${e.ask}</p><div class="huge sm">${esc(e.fr)}</div>${e.sent?'':aide(e.ans.join(''))}<div class="tiles slot"></div><div class="tiles src"></div>`;ft.innerHTML='<button class="big" style="width:100%" id="ok" disabled>Vérifier</button>';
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
    const go=()=>{const l=T[4][i++];if(!l){A.textContent='';points(e,good,n);return cont(ft)}
      if(l[0]==='npc'){say(l[1],l[2],l[3]);if(T[4][i]?.[0]==='moi')return go();return setTimeout(()=>bx.isConnected&&go(),900)}
      A.textContent=l[1];n++;let first=true;const o=shuf([l[2],...l[3]]);O.innerHTML=o.map(x=>`<button class="op ja mid" data-x="${x}">${jp(P[x][0])}</button>`).join('');O.scrollIntoView({block:'nearest'});
      const p=b=>{const x=+b.dataset.x,id=`v${e.i}.${l[2]}`;if(x!==l[2]){first=false;b.classList.add('no');b.disabled=true;b.insertAdjacentHTML('beforeend',`<br><small style="font-size:14px">${esc(P[x][1])}</small>`);return}
        if(first)good++;hit(id,first);keys=null;O.innerHTML='';A.textContent='';say(P[x][0],P[x][1],P[x][2],true);setTimeout(()=>bx.isConnected&&go(),1500)};
      $$('.op',O).forEach(b=>b.onclick=()=>p(b));keys=k=>{const b=$$('.op',O)[+k-1];if(b&&!b.disabled)p(b)}};go()}
};
// Range les réponses dans la mémoire espacée, une seule fois par carte et par séance
function fileRun(r){const g=r.graded||=[];for(const[k,ok]of Object.entries(r.res))if(!g.includes(k)){grade(k,ok,r.id==='drill');g.push(k)}}
const total=r=>{const P=Object.values(r.pt),w=P.reduce((s,x)=>s+x[1],0);return w?P.reduce((s,x)=>s+x[0]*x[1],0)/w:1};
function finish(){hush();const r=RUN;if(r.cli!=null)return servi(r);const v=BY[r.id],p=total(r),s=p>=.9?3:p>=.75?2:p>=.55?1:0;RUN=null;keep('sm-run',null);fileRun(r);let first=false;
  if(v){const o=S.levels[v.id]||{s:0,v:0};first=!o.s&&s>0;if(s||o.s)S.levels[v.id]={s:Math.max(o.s,s),v:Math.max(o.v,r.v||0)};if(s&&!r.lv){r.lv=1;bump('lv')}if(!r.fini){r.fini=1;bump('et')}if(S.part[v.id])S.part[v.id]={t:Date.now()}}
  const po=r.coins||0;if(po)gagne(po);r.coins=0;
  refresh();const won=stampDay();save();MAPX=null;document.body.className='run';setDesk(true);
  const l=v&&LINES.find(x=>x.id===v.line),nx=v&&nextOf(v.line),left=[...new Map(r.q.map(e=>[e.u,e])).values()].filter(e=>r.pt[e.u]&&r.pt[e.u][0]<1),pass=!v||s>0,got=Object.entries(r.got),gm=r.id.startsWith('g-')&&r.id.slice(2),here=v&&'#ville-'+v.line+v.stage,far=nx&&nx.stage!==v.stage;
  app.innerHTML=`<div class="ex end"><div class="mat"><i class="bun" aria-hidden="true"></i><div class="bx washi"><div class="stamp ${pass?'':'off'}" lang="ja" aria-hidden="true">${pass?(s===3?'優':'済'):'再'}</div><h1>${gm?GAMES[gm].n:!v?NAMES[r.id]||'Terminé':s===3?'Impeccable':s?'Niveau réussi':'Encore un essai'}</h1>${v?dots(s):''}
<p>${Math.round(p*100)} % de réussite${r.v?`, ${r.v} signes par minute`:''}.${v&&s<3&&left.length?` ${s<1?'Il faut 55 % pour avancer':s<2?'Il faut 75 % pour la deuxième étoile':'Il faut 90 % pour la troisième étoile'} : refais seulement ce qui a coincé.`:''}${po?` Tu gagnes ${po} pièce${po>1?'s':''}.`:''}</p>
${first&&v.kind==='test'?`<p class="tale">${l.stages[v.stage][4]}</p>`:''}
${got.length?gains(got):''}${won?gagneTampon(won):''}${temps(minutes(day()))}
<div class="fin"><p class="soft">Missions du jour</p>${questList()}</div></div></div>
<div class="ft row mid">${left.length?`<button class="${s===3||!v?'alt':'big'}" id="again">Refaire ${left.length>1?`les ${left.length} exercices ratés`:'l’exercice raté'}</button>`:''}${v&&s&&nx?far?`<button class="${s===3||!left.length?'big':'alt'}" data-ville="${nx.line}${nx.stage}">Prendre le train pour ${l.stages[nx.stage][0]}</button>`:`<button class="${s===3||!left.length?'big':'alt'}" data-lv="${nx.id}">Suivant : ${esc(nx.kind==='test'?'l’épreuve':nx.title)}</button>`:''}${gm?`<button class="big" id="replay">Rejouer</button><button class="alt" data-go="#fete">Retour à la fête</button>`:''}${v&&!left.length&&s<3?`<button class="alt" data-lv="${v.id}">Recommencer</button>`:''}${r.id==='drill'?'<button class="big" data-go="#album">Voir l’album</button>':''}<button class="alt" data-go="${here||'#carte'}">${here?`Retour à ${l.stages[v.stage][0]}`:'Retour à la carte'}</button></div></div>`;
  $('#again')?.addEventListener('click',()=>run({...r,q:left.map(e=>({...e,again:0,part:0})),i:0,max:0,part:1,got:{}}));$('#replay')?.addEventListener('click',()=>playGame(gm));
  versHash();scrollTo(0,0);setTimeout(AMB.thump,280)}
// Petits messages pendant l'exercice : une étoile gagnée, une mission qui avance
function toast(kind,html){let b=$('#toasts');if(!b){b=document.createElement('div');b.id='toasts';b.setAttribute('role','status');document.body.append(b)}$('.'+kind,b)?.remove();const t=document.createElement('div');t.className='to '+kind;t.innerHTML=html;b.append(t);setTimeout(()=>t.classList.add('fin_'),2100);setTimeout(()=>t.remove(),2500)}
onStar=(key,n)=>{if(RUN)RUN.got[key]=n;toast('t-et',`<span class="ja" lang="ja">${key.slice(1)}</span>${starStrip(n,5)}`)};
onQuest=(k,n,g)=>toast('t-mi',`<span>${QUEST[k].t(g)}</span><b>${n>=g?'Mission faite':`${n} sur ${g}`}</b><i><u style="width:${n/g*100}%"></u></i>`);
addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(keys&&/^[1-4]$/.test(e.key)){e.preventDefault();keys(e.key)}else if(e.key===' '&&!e.target.closest('button,a')){const b=$('.ex [data-say]');if(b){e.preventDefault();b.click()}}});

