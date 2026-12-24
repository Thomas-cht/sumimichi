// Les sept jeux. Chacun est un exercice comme un autre : il se glisse dans un niveau, ou se joue à la fête.
const CALM=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait=ms=>new Promise(k=>setTimeout(k,ms));
const GAMES={
  fish:{n:'La pêche aux poissons',jp:'きんぎょすくい',rule:'Attrape le poisson qui porte le bon signe. Tu as trois filets en papier : une erreur en déchire un.',col:'#2b5f95',icon:'さかな'},
  karuta:{n:'Le karuta contre le chat',jp:'かるた',rule:'Un son est annoncé. Touche la bonne carte avant la patte du chat. Il va de plus en plus vite.',col:'#4d8550',icon:'ねこ'},
  lantern:{n:'Les lanternes du ciel',jp:'てんとう',rule:'Donne la lecture de la lanterne avant qu’elle disparaisse. Chaque bonne réponse l’accroche au ciel.',col:'#26334d',icon:'つき'},
  memory:{n:'Le memory du tatami',jp:'えあわせ',rule:'Retourne deux cartes et retrouve les paires. Pas de chrono, prends ton temps.',col:'#8a5a3c',icon:'え'},
  case:{n:'L’enquête de Haru',jp:'さがしもの',rule:'Sumi a laissé des indices en kana. Lis chaque mot, puis touche l’objet dans le décor.',col:'#76507f',icon:'めがね'},
  vivid:{n:'Le mot qui prend vie',jp:'いきている え',rule:'Lis, compose ou écris le mot. Son dessin apparaît à l’encre et rejoint ton imagier.',col:'#c9281c',icon:'はな'},
  signs:{n:'Les enseignes de la rue',jp:'かんばん',rule:'Toutes les boutiques sont fermées. Lis les enseignes et ouvre celle qu’on te demande.',col:'#e0862a',icon:'すし'}};
const CASES=[['めがね','Haru a perdu ses lunettes. Sans elles, elle ne voit pas les indices. Tu les lis pour elle ?','Elles étaient là, sur le nez du tanuki en bois. Haru fait semblant de l’avoir toujours su.'],
['かぎ','La clé de l’atelier a disparu. Sumi a des plumes dans les moustaches et l’air très calme.','La clé dormait au fond, bien au chaud. Quelqu’un s’en servait d’oreiller.'],
['てがみ','Une lettre est arrivée ce matin. Le chat l’a vue le premier.','La voilà, avec une empreinte de patte en guise de timbre.'],
['とけい','La montre de Haru s’est arrêtée quelque part ici. On l’entend presque.','Elle marchait encore. C’est Haru qui n’entendait plus.'],
['ぼうし','Haru voudrait sortir, mais pas sans son chapeau.','Le chapeau était plein de noisettes. Personne ne sait pourquoi.'],
['カメラ','L’appareil photo a disparu juste après la photo du chat.','Dans l’appareil, une seule image : une moustache, de très près.'],
['ほん','Il manque un carnet sur l’étagère. Le plus ancien.','À la première page, un seul mot, écrit de travers. Haru avait six ans.'],
['かばん','Le train part bientôt et le sac de Haru n’est nulle part.','Dans le sac : un pinceau, un onigiri et le ticket. Rien ne manque.']];

// ---------- fabrication ----------
const uniRom=ks=>ks.filter((k,i,a)=>INFO[k]&&a.findIndex(x=>INFO[x]&&rom(x)===rom(k))===i);
const fill=(a,n)=>{const o=[];while(a.length&&o.length<n)o.push(...shuf(a));return o.slice(0,n)};
function makeGame(t,{ks,pool,words,n}){
  pool=uniRom(pool||[]);ks=(ks||[]).filter(k=>pool.includes(k));const rd=words||[];
  if(t==='fish')return pool.length>3&&{t,ks:fill(ks,n||8),pool};
  if(t==='karuta'){if(pool.length<4)return null;const c=uniq([...shuf(ks),...shuf(pool)]).slice(0,8);return{t,ks:c}}
  if(t==='lantern')return pool.length>3&&{t,items:fill(ks,n||12).map(k=>{const e=X.read(k,pool);return{k,opts:e.opts,a:e.a}})};
  if(t==='memory'){if(rd.length>5&&(!ks.length||Math.random()<.4))return{t,mots:1,pairs:shuf(rd).slice(0,6).map(w=>w.k)};const c=uniq([...shuf(ks),...shuf(pool)]).slice(0,6);return c.length>3&&{t,pairs:c}}
  if(t==='case'){if(rd.length<4)return null;const cl=shuf(rd).slice(0,4).map(w=>w.k),i=Math.random()*CASES.length|0;if(cl.includes(CASES[i][0]))return makeGame(t,{words:rd.filter(w=>w.k!==CASES[i][0])});
    return{t,c:i,clues:cl,objs:shuf([...cl,...shuf(VOC.filter(w=>!cl.includes(w.k)&&w.k!==CASES[i][0]&&!['うえ','あい','あめ','かわ'].includes(w.k))).slice(0,6).map(w=>w.k)]),bg:Math.random()*3|0}}
  if(t==='signs'){if(rd.length<4)return null;const o=shuf(rd).slice(0,5).map(w=>w.k);return{t,shops:o,asks:shuf(o).slice(0,Math.min(o.length,4))}}
  return null}
// Le jeu glissé dans un niveau : il tourne d'un niveau à l'autre
function levelGame(v,K){const kana=v.line==='h'||v.line==='k',kata=v.line==='k',set=new Set([...KNOWN,...(K||[]).join('')]),i=inLine(v.line).indexOf(v)+(done(v.id)?Math.random()*6|0:0);
  const words=vocOf(set,kana?kata:undefined),pool=kana&&v.row[0]!=='tt'?[...learned(v.line),...K]:[],ord=kana?['fish','karuta','signs','lantern','memory','case']:['memory','case','signs'];
  for(let j=0;j<ord.length;j++){const g=makeGame(ord[(i+j)%ord.length],{ks:kana?[...K,...K]:[],pool,words,n:kana?Math.min(8,K.length+3):0});if(g)return g}return null}
// Une partie complète à la fête, avec tout ce que l'on sait lire
function festGame(t){refresh();const l=signs(),k=l.some(x=>INFO[x].line==='k')&&Math.random()<.5&&learned('k').length>4?'k':'h',ks=l.filter(x=>INFO[x].line===k);
  if(t==='vivid'){const q=vivids(8,KNOWN);return q.length>3?q:null}
  const g=makeGame(t,{ks,pool:ks,words:vocOf(),n:{fish:10,lantern:16}[t]});return g?[g]:null}
const HAVE={fish:()=>signs().length>3,karuta:()=>signs().length>3,lantern:()=>signs().length>3,memory:()=>signs().length>3,case:()=>vocOf().length>3,signs:()=>vocOf().length>3,vivid:()=>vocOf().length>3};
async function playGame(t){await voiceReady();const q=festGame(t);if(q)run(newRun('g-'+t,q))}

// ---------- outils communs ----------
// Cadre d'un jeu : règle du jeu, puis la scène. Renvoie quand on appuie sur « Commencer ».
function stage(bx,ft,t,html,extra=''){const g=GAMES[t];bx.className='bx jx '+t;
  bx.innerHTML=`<div class="scn">${html}<div class="regle"><span class="ja" lang="ja">${g.jp}</span><h2>${g.n}</h2><p>${extra||g.rule}</p><button class="big" id="go">Commencer</button></div></div>`;ft.innerHTML='';
  $('#go').focus({preventScroll:true});return new Promise(k=>$('#go').onclick=()=>{$('.regle',bx).remove();k()})}
// Fin de partie : la meilleure partie compte
function over(e,ft,good,total,txt,rec=good){points(e,3*good/total,3);bump('gm');const t=e.t,old=S.rec[t]||0;if(rec>old)S.rec[t]=rec;
  const ok=good/total>=.5;if(ok)wink();RUN.coins=(RUN.coins||0)+Math.round(good/total*5);
  ft.innerHTML=`<div class="fb ${ok?'':'ko'}" role="status"><div><b>${good===total?'Parfait':ok?'Bien joué':'On retente ?'}</b><div>${txt}${old&&rec>old?` Nouveau record : ${rec}.`:''}</div></div><div class="row"><button class="alt" id="re">Rejouer</button><button class="big" id="ok">Continuer</button></div></div>`;
  $('#ok').onclick=next;$('#re').onclick=()=>step();$('#ok').focus({preventScroll:true});$('.fb').scrollIntoView({block:'nearest'})}
// Annonce d'un son : la voix si possible, sinon le romaji. Le romaji n'est jamais affiché quand on écoute.
const call=k=>canHear()?`<button class="snd s" data-say="${esc(k)}" aria-label="Réécouter">${SPK}</button><b>Écoute bien</b>`:`<b class="rom">${rom(k)}</b>`;
const sayIt=k=>canHear()?Promise.race([speak(k),wait(1600)]):Promise.resolve();
const seen=(k,ok)=>{hit('r'+k,ok);if(ok)bump(canHear()?'ear':'rd')};

const FISHES=['#f0803a','#e2553f','#f3a13c','#e9693a'];
const fishSvg=(c)=>`<svg viewBox="0 0 120 76" aria-hidden="true"><g class="fin"><path d="M34 38C18 10 2 10 4 22c2 8 8 12 12 16-4 4-10 8-12 16-2 12 14 12 30-16z" fill="${c}" opacity=".75" stroke="#8c2f1c" stroke-width="2"/></g><path d="M62 14q-8-14 6-12 12 2 14 14zM62 62q-8 14 6 12 12-2 14-14z" fill="${c}" opacity=".8"/><path d="M30 38c10-26 62-30 80-8 6 6 6 10 0 16-18 22-70 18-80-8z" fill="${c}" stroke="#8c2f1c" stroke-width="2"/><ellipse cx="66" cy="38" rx="25" ry="20" fill="#fffaf0"/><circle cx="101" cy="28" r="3.4" fill="#18233a"/><circle cx="101" cy="48" r="3.4" fill="#18233a"/></svg>`;
const NET=(torn)=>`<svg class="net ${torn?'torn':''}" viewBox="0 0 60 84" aria-hidden="true"><path d="M27 54h6v26q0 4-3 4t-3-4z" fill="#c9a064"/><circle cx="30" cy="29" r="25" fill="${torn?'none':'#fffdf5dd'}" stroke="#d6483a" stroke-width="5"/>${torn?'<path d="M7 24q12 2 16 12 2-14 14-14-4 12 14 14-10 8-12 18-8-12-14-2-2-10-16-14z" fill="#fffdf5cc" stroke="#d9cfb6"/>':''}</svg>`;

Object.assign(EX,{
  // ----- la pêche -----
  async fish(bx,ft,e){let lives=3,n=0,got=0;const bad=new Set();
    await stage(bx,ft,'fish',`<div class="hud"><span class="call"></span><span class="nets">${NET()+NET()+NET()}</span></div><div class="pool"></div><div class="bowl"><svg viewBox="0 0 90 70"><path d="M8 14h74q6 50-22 54H30Q2 64 8 14z" fill="#dbeef6cc" stroke="#7fa9c0" stroke-width="3"/><path d="M12 30q16-7 33 0t33 0q-2 32-20 35H32Q14 62 12 30z" fill="#8fc6e088"/></svg><b>0</b></div>`);
    if(!bx.isConnected)return;const P=$('.pool',bx),call_=$('.call',bx),calm=CALM();let fs=[],last=performance.now(),busy=false,cur;
    const W=()=>P.clientWidth,H=()=>P.clientHeight,size=()=>Math.min(118,W()*.29);
    const spawn=(k,i)=>{const b=document.createElement('button');b.className='fi';b.setAttribute('aria-label','Poisson '+k);b.innerHTML=`<span class="bd">${fishSvg(FISHES[i%4])}</span><span class="ja" lang="ja">${k}</span>`;P.append(b);
      const s=size(),f={b,k,x:s*.6+Math.random()*(W()-s*1.2),y:s*.5+Math.random()*(H()-s),a:Math.random()*6.28,v:26+Math.random()*22,w:Math.random()*9};
      for(let t=0;t<30&&fs.some(o=>Math.hypot(o.x-f.x,o.y-f.y)<s*.95);t++){f.x=s*.6+Math.random()*(W()-s*1.2);f.y=s*.5+Math.random()*(H()-s)}
      b.onclick=()=>tap(f);fs.push(f);place(f);return f};
    const place=f=>{f.b.style.transform=`translate(${f.x}px,${f.y}px) translate(-50%,-50%)`;f.b.firstChild.style.transform=`rotate(${f.a}rad)`};
    const swim=t=>{if(!bx.isConnected||!P.isConnected)return;const d=Math.min(.05,(t-last)/1000);last=t;const s=size();for(const f of fs){if(f.out)continue;f.w+=d;let turn=Math.sin(f.w*1.1)*.9;const m=s*.55;
        if(f.x<m||f.x>W()-m||f.y<m*.75||f.y>H()-m*.75){const c=Math.atan2(H()/2-f.y,W()/2-f.x);let q=c-f.a;q=Math.atan2(Math.sin(q),Math.cos(q));turn=q*3.2}
        for(const o of fs)if(o!==f&&!o.out){const dx=f.x-o.x,dy=f.y-o.y,l=Math.hypot(dx,dy)||1;if(l<s*.9){f.x+=dx/l*22*d;f.y+=dy/l*22*d}}
        f.a+=turn*d;f.x+=Math.cos(f.a)*f.v*d;f.y+=Math.sin(f.a)*f.v*d;f.x=Math.max(m*.7,Math.min(W()-m*.7,f.x));f.y=Math.max(m*.55,Math.min(H()-m*.55,f.y));place(f)}requestAnimationFrame(swim)};
    const nf=Math.min(e.pool.length,W()<420?5:6);uniq([e.ks[0],...shuf(e.pool)]).slice(0,nf).forEach(spawn);if(!calm)requestAnimationFrame(swim);
    const ask=()=>{cur=e.ks[n];call_.innerHTML=call(cur);if(!fs.some(f=>f.k===cur&&!f.out)){const f=fs.filter(x=>!x.out)[0];if(f){f.k=cur;f.b.lastChild.textContent=cur;f.b.setAttribute('aria-label','Poisson '+cur)}else spawn(cur,n)}sayIt(cur)};
    const tap=async f=>{if(busy||f.out||!lives||n>=e.ks.length)return;busy=true;const ok=f.k===cur,net=document.createElement('div');net.className='poi';net.innerHTML=NET(!ok);net.style.left=f.x+'px';net.style.top=f.y+'px';P.append(net);
      if(ok){f.out=1;f.b.classList.add('got');const first=!bad.has(n);seen(cur,first);if(first)got++;const u=$('.bowl b',bx);u.textContent=+u.textContent+1;n++;await wait(560);f.b.remove();fs=fs.filter(x=>x!==f);net.remove();
        if(!bx.isConnected)return;if(n>=e.ks.length)return end();const free=e.pool.filter(k=>!fs.some(x=>x.k===k));spawn(shuf(free)[0]||cur,n);busy=false;ask()}
      else{bad.add(n);seen(cur,false);lives--;$$('.nets .net',bx)[lives].outerHTML=NET(1);f.b.classList.add('non');call_.innerHTML=`<span>Celui-ci se lit « ${rom(f.k)} »</span>`;await wait(1150);net.remove();f.b.classList.remove('non');if(!bx.isConnected)return;if(!lives)return end();busy=false;ask()}};
    const end=()=>{hush();over(e,ft,got,e.ks.length,lives?`${got} poisson${got>1?'s':''} du premier coup sur ${e.ks.length}.`:`Le dernier filet s’est déchiré. ${got} poisson${got>1?'s':''} attrapé${got>1?'s':''} sur ${e.ks.length}.`)};
    ask()},

  // ----- le karuta -----
  async karuta(bx,ft,e){let me=0,cat=0,T=7500,timer=0,cur,open=false,t0=0,raf;const left=shuf(e.ks);
    await stage(bx,ft,'karuta',`<div class="hud"><span class="call"></span><span class="duel">Toi <b id="mo">0</b> · <b id="ch">0</b> ${esc(catName())}</span></div><div class="ruse"><i></i></div><div class="tat">${shuf(e.ks).map(k=>`<button class="kc" data-k2="${k}" style="--r:${(Math.random()*6-3).toFixed(1)}deg"><span class="ja" lang="ja">${k}</span></button>`).join('')}<div class="paw"><svg viewBox="0 0 80 420"><path d="M14 0v370q0 42 26 42t26-42V0z" fill="#fdfcf7" stroke="#18233a" stroke-width="3"/><path d="M40 0q24 90 0 180t24 130V0z" fill="#26334d"/><path d="M30 388v20M50 388v20" stroke="#18233a" stroke-width="3" stroke-linecap="round"/></svg></div></div><div class="kcat">${catSvg()}</div>`);
    if(!bx.isConnected)return;const paw=$('.paw',bx),A=$('.call',bx),bar=$('.ruse i',bx),tat=$('.tat',bx);
    const run_=()=>{const p=Math.min(1,(performance.now()-t0)/T);bar.style.width=(1-p)*100+'%';if(open&&bx.isConnected)raf=requestAnimationFrame(run_)};
    const round=async()=>{if(!left.length)return end();cur=left.pop();A.innerHTML='<b>Prêt ?</b>';bar.style.width='100%';await wait(650);if(!bx.isConnected)return;A.innerHTML=call(cur);await sayIt(cur);if(!bx.isConnected)return;open=true;t0=performance.now();run_();timer=setTimeout(swipe,T)};
    const card=k=>$(`[data-k2="${k}"]`,tat);
    const swipe=async()=>{if(!open||!bx.isConnected)return;open=false;const c=card(cur),r=c.getBoundingClientRect(),q=tat.getBoundingClientRect();paw.style.left=r.left-q.left+r.width/2+'px';paw.style.top=r.top-q.top+r.height*.7+'px';paw.classList.add('on');cat++;seen(cur,false);$('.kcat',bx).classList.add('ha');
      await wait(330);if(!bx.isConnected)return;c.classList.add('pris');A.innerHTML=`<span><span lang="ja" class="ja">${cur}</span> se lit « ${rom(cur)} »</span>`;$('#ch').textContent=cat;await wait(900);paw.classList.remove('on');$('.kcat',bx).classList.remove('ha');T=Math.min(8500,T+500);await wait(420);if(bx.isConnected)round()};
    $$('.kc',tat).forEach(b=>b.onclick=async()=>{if(!open||b.classList.contains('pris')||b.classList.contains('mien'))return;
      if(b.dataset.k2===cur){open=false;clearTimeout(timer);cancelAnimationFrame(raf);me++;seen(cur,true);wink();b.classList.add('mien');$('#mo').textContent=me;T=Math.max(3200,T-520);await wait(700);if(bx.isConnected)round()}
      else{b.classList.add('non');setTimeout(()=>b.classList.remove('non'),450);clearTimeout(timer);t0-=1200;const rest=T-(performance.now()-t0);timer=setTimeout(swipe,Math.max(60,rest))}});
    const end=()=>{hush();over(e,ft,me,e.ks.length,me>cat?`${me} cartes à ${cat}. ${catName()} regarde ailleurs, très digne.`:me===cat?`Égalité, ${me} partout. ${catName()} demande une revanche.`:`${cat} cartes à ${me} pour ${catName()}. Il en fait des tonnes.`)};
    round()},

  // ----- les lanternes -----
  async lantern(bx,ft,e){let i=0,got=0,serie=0,best=0,T=8000,timer,lock=true;const bad=[];
    const L=(k,c='')=>`<svg class="${c}" viewBox="0 0 90 120" aria-hidden="true"><path d="M24 12h42v8H24zM30 102h30v8H30z" fill="#1a2230"/><path d="M24 20h42q26 40-6 82H30q-32-42-6-82z" fill="var(--on1,#f39a4a)"/><path d="M16 40h58M12 60h66M16 82h58" stroke="#8a3a12" stroke-width="1.500" opacity=".5"/><text x="45" y="${k.length>1?72:76}" font-size="${k.length>1?28:42}" text-anchor="middle" fill="#1a2230" lang="ja" font-weight="700">${k}</text></svg>`;
    await stage(bx,ft,'lantern',`<div class="ciel"></div><div class="hud"><span>${e.items.length} lanternes</span><span class="ser"></span></div><div class="air"></div><svg class="toits" viewBox="0 0 800 120" preserveAspectRatio="none"><path d="M0 120V70q40-6 60-34h90q20 28 60 34v-20q50-4 70-30h110q20 26 70 30v26q40-6 56-30h100q16 24 56 30V66q36-4 50-26h60q14 14 18 20v60z" fill="#0b1426"/></svg>`);
    if(!bx.isConnected)return;const air=$('.air',bx),ciel=$('.ciel',bx),O=document.createElement('div');O.className='opts lo';ft.append(O);
    const show=async()=>{if(i>=e.items.length)return end();const c=e.items[i];lock=false;const b=document.createElement('div');b.className='la';b.style.left=22+Math.random()*56+'%';b.style.setProperty('--t',T+'ms');b.innerHTML=L(c.k);air.append(b);
      $('.hud span',bx).textContent=`${i+1} sur ${e.items.length}`;O.innerHTML=c.opts.map(o=>`<button class="op">${o}</button>`).join('');const go=j=>{if(lock)return;lock=true;clearTimeout(timer);const ok=j===c.a,B=$$('.op',O);B[c.a].classList.add('yes');if(j>=0&&!ok)B[j].classList.add('no');hit('r'+c.k,ok);if(ok)bump('rd');
        if(ok){got++;serie++;best=Math.max(best,serie);T=Math.max(4200,T-260);const r=b.getBoundingClientRect(),q=air.getBoundingClientRect();const s=document.createElement('div');s.className='fixe';s.style.left=(r.left-q.left+r.width/2)/q.width*100+'%';s.style.top=(r.top-q.top+r.height/2)/q.height*100+'%';s.innerHTML=L(c.k);b.remove();ciel.append(s);const x=6+((got*37)%88),y=5+((got*23)%34);requestAnimationFrame(()=>requestAnimationFrame(()=>{s.style.left=x+'%';s.style.top=y+'%';s.classList.add('haut')}));wink()}
        else{serie=0;T=Math.min(9000,T+700);bad.push(c.k);b.classList.add('eteinte');setTimeout(()=>b.remove(),900)}
        ciel.style.setProperty('--g',Math.min(1,got/e.items.length));$('.ser',bx).textContent=serie>1?`${serie} à la suite`:'';i++;setTimeout(()=>bx.isConnected&&show(),ok?520:1500)};
      $$('.op',O).forEach((x,j)=>x.onclick=()=>go(j));keys=k=>go(+k-1);timer=setTimeout(()=>bx.isConnected&&go(-1),T)};
    const end=()=>{keys=null;ft.innerHTML='';over(e,ft,got,e.items.length,`${got} lanterne${got>1?'s':''} dans le ciel, ${best} à la suite.${bad.length?` À relire : <span lang="ja" class="ja">${uniq(bad).join(' ')}</span>.`:''}`,best)};
    show()},

  // ----- le memory -----
  async memory(bx,ft,e){let a=null,left=e.pairs.length,miss=0,lock=false;const face=(k,j)=>e.mots?(j?`<span class="ja" lang="ja">${k}</span>`:pic(k)):j?`<b>${rom(k)}</b>`:`<span class="ja xl" lang="ja">${k}</span>`;
    await stage(bx,ft,'memory',`<div class="hud"><span>Paires : <b id="pa">0</b> sur ${left}</span><span id="mi"></span></div><div class="memo_ ${e.mots?'mots':''}">${shuf(e.pairs.flatMap((k,i)=>[[k,i,0],[k,i,1]])).map(([k,i,j])=>`<button class="mc" data-p="${i}" data-j="${j}" aria-label="Carte cachée"><span class="dos"></span><span class="fc">${face(k,j)}</span></button>`).join('')}</div>`,e.mots?'Retrouve chaque dessin et son mot en kana. Pas de chrono, prends ton temps.':'Retrouve chaque signe et sa lecture. Pas de chrono, prends ton temps.');
    if(!bx.isConnected)return;
    $$('.mc',bx).forEach(b=>b.onclick=async()=>{if(lock||b===a||b.classList.contains('ok'))return;b.classList.add('vu');if(!a){a=b;return}const p=a;a=null;
      if(p.dataset.p===b.dataset.p){const k=e.pairs[+b.dataset.p];p.classList.add('ok');b.classList.add('ok');wink();if(canHear())speak(e.mots?WBY[k].say:k);if(e.mots){win('m'+k);S.pic[k]=1;bump('wd');$('#mi').textContent=WBY[k].fr}else{hit('r'+k,true);bump('rd')}$('#pa').textContent=e.pairs.length- --left;
        if(!left){await wait(700);if(bx.isConnected)over(e,ft,Math.max(e.pairs.length*.5,e.pairs.length-Math.max(0,miss-e.pairs.length)*.5),e.pairs.length,`Toutes les paires en ${miss+e.pairs.length} essais.`,Math.max(1,30-miss))}}
      else{miss++;lock=true;await wait(1000);p.classList.remove('vu');b.classList.remove('vu');lock=false}})},

  // ----- l'enquête -----
  async case(bx,ft,e){const C=CASES[e.c];let i=0,got=0,clean=true;const pos=[[13,33],[33,31],[54,33],[75,31],[91,34],[12,60],[35,62],[62,61],[86,61],[48,87]],z=e.bg||0;
    await stage(bx,ft,'case',`${CASEBG[z]()}<div class="objs">${e.objs.map((k,j)=>`<button class="ob" data-o="${k}" style="left:${pos[j][0]}%;top:${pos[j][1]}%" aria-label="Objet ${j+1}">${pic(k)}</button>`).join('')}</div>`,C[1]);
    if(!bx.isConnected)return;ft.innerHTML='<div class="indice"></div>';const I=$('.indice',ft);
    const clue=()=>{const k=e.clues[i];clean=true;I.innerHTML=`<svg class="patte" viewBox="0 0 40 40"><path d="M20 20c8 0 12 8 10 13s-6 4-10 4-8 1-10-4 2-13 10-13z"/><ellipse cx="8" cy="17" rx="4" ry="5.500"/><ellipse cx="16" cy="9" rx="4" ry="6"/><ellipse cx="25" cy="9" rx="4" ry="6"/><ellipse cx="33" cy="17" rx="4" ry="5.500"/></svg><div><small>Indice ${i+1} sur ${e.clues.length} : cherche…</small><b class="ja" lang="ja">${k}</b><span class="tip" aria-live="polite"></span></div>`};clue();
    $$('.ob',bx).forEach(b=>b.onclick=async()=>{const k=e.clues[i];if(!k||b.classList.contains('vu'))return;const w=WBY[b.dataset.o];
      if(b.dataset.o===k){b.classList.add('vu');if(clean){got++}[...k].forEach(c=>INFO[c]&&clean&&win('r'+c));win('m'+k);S.pic[k]=1;bump('wd');wink();if(canHear())speak(w.say);$('.tip',I).className='tip';$('.tip',I).textContent=`Oui, ${w.fr}.`;i++;await wait(1500);if(!bx.isConnected)return;if(i<e.clues.length)return clue();
        I.remove();const o=$('.objs',bx);o.insertAdjacentHTML('beforeend',`<div class="trouve">${pic(C[0],'encre')}</div>`);over(e,ft,got,e.clues.length,C[2])}
      else{clean=false;b.classList.add('non');setTimeout(()=>b.classList.remove('non'),500);const t=$('.tip',I);t.className='tip ko';t.innerHTML=`Ça, c’est ${w.fr} : ${jp(w.k,true)}`}})},

  // ----- le mot qui prend vie -----
  vivid(bx,ft,e){const w=WBY[e.k],end=(ok,g)=>{const fresh=!S.pic[e.k];if(ok||e.how!=='read')S.pic[e.k]=1;const v=canHear()?speak(w.say):null;mark(e,ok,g);$('.vv',bx).innerHTML=pic(e.k,'encre');$('.vv',bx).classList.add('on');
      feedback(ft,ok,`${jp(e.k,true)}, <b>${esc(w.fr)}</b>.${fresh&&S.pic[e.k]?' Nouveau dessin dans ton imagier.':''}`,false,v)};
    if(e.how==='read'){bx.innerHTML=`<p class="ask">Déchiffre ce mot</p><div class="vv"></div><div class="huge md ja"><span lang="ja">${e.k}</span></div><div class="opts">${e.opts.map(o=>`<button class="op">${o}</button>`).join('')}</div>`;
      const go=i=>{if(!keys)return;keys=null;$$('.op',bx).forEach((b,j)=>{b.disabled=true;if(j===e.a)b.classList.add('yes');else if(j===i)b.classList.add('no')});end(i===e.a)};keys=k=>{if(+k>0&&+k<=e.opts.length)go(+k-1)};$$('.op',bx).forEach((b,i)=>b.onclick=()=>go(i));return}
    if(e.how==='build'){const got=[];bx.innerHTML=`<p class="ask">Compose le mot : <b>${esc(w.fr)}</b></p><div class="vv"></div><div class="tiles slot"></div><div class="tiles src"></div>`;ft.innerHTML='<button class="big" style="width:100%" id="ok" disabled>Vérifier</button>';
      const draw=()=>{$('.slot').innerHTML=got.map((x,i)=>`<button class="op ja" data-g="${i}"><span lang="ja">${e.tiles[x]}</span></button>`).join('');$('.src').innerHTML=e.tiles.map((x,i)=>`<button class="op ja ${got.includes(i)?'gone':''}" data-s="${i}"><span lang="ja">${x}</span></button>`).join('');$('#ok').disabled=!got.length;
        $$('[data-g]').forEach(b=>b.onclick=()=>{got.splice(+b.dataset.g,1);draw()});$$('[data-s]').forEach(b=>b.onclick=()=>{got.push(+b.dataset.s);draw()})};draw();
      $('#ok').onclick=()=>{$$('.tiles button').forEach(b=>b.disabled=true);end(got.map(i=>e.tiles[i]).join('')===e.k)};return}
    let i=0,good=0;const cs=[...e.k];bx.innerHTML=`<p class="ask">Écris le mot : <b>${esc(w.fr)}</b></p><div class="vv"></div><div class="cells"></div><div id="tb"></div>`;let b;const cells=()=>$('.cells').innerHTML=cs.map((c,j)=>`<span class="ja ${j===i?'cur':''}" lang="ja">${j<i?c:''}</span>`).join('');
    const one=()=>{cells();b=traceBox($('#tb'),cs[i],{mode:'mem',s:strictOf(cs[i]),onInk:AMB.brush},r=>{if(r.ok){good++;bump('tr')}i++;if(i<cs.length)return void setTimeout(()=>bx.isConnected&&one(),500);cells();ft.innerHTML='';setTimeout(()=>{if(!bx.isConnected)return;$('#tb').remove();end(good===cs.length,[good,cs.length])},500)})};
    one();tools(ft,()=>b)},

  // ----- les enseignes -----
  async signs(bx,ft,e){let i=0,got=0,clean=true,lock=false;const C=['#c9281c','#2b5f95','#5f8f56','#e0862a','#76507f'];
    await stage(bx,ft,'signs',`<div class="hud"><span class="call"></span><span class="ser"></span></div><div class="rue">${e.shops.map((k,j)=>`<button class="sh" data-o="${k}" style="--c:${C[j%5]}" aria-label="Boutique ${j+1}"><svg class="tt" viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M0 60Q8 56 16 14H84Q92 56 100 60z" fill="var(--rf)"/><path d="M14 14h72V6H14z" fill="var(--sd)"/></svg><span class="kb ja" lang="ja">${[...k].map(c=>`<i>${c}</i>`).join('')}</span><span class="vt"><span class="pp">${pic(k)}</span><span class="rid"></span></span></button>`).join('')}</div><svg class="sol" viewBox="0 0 800 60" preserveAspectRatio="none"><path d="M0 0h800v60H0z" fill="#8c8f94"/><path d="M0 20h800M0 42h800M80 0v20M220 0v20M380 0v20M560 0v20M700 0v20M140 20v22M300 20v22M470 20v22M640 20v22" stroke="#767a80" stroke-width="2.500"/></svg>`);
    if(!bx.isConnected)return;const A=$('.call',bx);const ask=()=>{clean=true;A.innerHTML=`<span>Ouvre la boutique : <b>${esc(WBY[e.asks[i]].fr)}</b></span>`;$('.ser',bx).textContent=`${i+1} sur ${e.asks.length}`};ask();
    $$('.sh',bx).forEach(b=>b.onclick=async()=>{const k=e.asks[i];if(lock||!k||b.classList.contains('vu'))return;const w=WBY[b.dataset.o];
      if(b.dataset.o===k){lock=true;b.classList.add('vu');if(clean){got++;[...k].forEach(c=>INFO[c]&&win('r'+c))}win('m'+k);S.pic[k]=1;bump('wd');wink();if(canHear())speak(w.say);A.innerHTML=`<span>${jp(k,true)}, ${esc(w.fr)}</span>`;i++;await wait(1500);lock=false;if(!bx.isConnected)return;if(i<e.asks.length)return ask();
        $$('.sh',bx).forEach(x=>x.classList.add('vu'));over(e,ft,got,e.asks.length,got===e.asks.length?'Toute la rue est ouverte. Tu lis les enseignes sans hésiter.':'La rue est ouverte. Quelques enseignes méritent une deuxième visite.')}
      else{clean=false;b.classList.add('non');setTimeout(()=>b.classList.remove('non'),500);A.innerHTML=`<span>Ici, on lit « ${romaji(w.k)} » : ${esc(w.fr)}. Cherche encore : <b>${esc(WBY[k].fr)}</b></span>`}})}
});
// Décors de l'enquête : le grenier, le marché, le jardin
const CASEBG=[()=>`<svg class="fond" viewBox="0 0 700 520" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h700v520H0z" fill="#b98d62"/><path d="${Array.from({length:15},(_,i)=>`M${i*50} 0v400`).join('')}" stroke="#a67b52" stroke-width="3"/><path d="M0 0h700L590 34H110z" fill="#6b4330"/><circle cx="600" cy="92" r="42" fill="#f6e3a8"/><circle cx="600" cy="92" r="42" fill="none" stroke="#6b4330" stroke-width="9"/><path d="M600 50v84M558 92h84" stroke="#6b4330" stroke-width="6"/><path d="M560 120L360 400h220L640 128z" fill="#fff3c4" opacity=".2"/><path d="M14 206h672v16H14zM14 352h672v16H14z" fill="#7a4d30"/><path d="M14 222h672v6H14zM14 368h672v6H14z" fill="#0b1a33" opacity=".2"/><path d="M30 60v340M670 60v340" stroke="#7a4d30" stroke-width="14"/><path d="M0 400h700v120H0z" fill="#8a5a3c"/><path d="M0 430h700M0 466h700M0 502h700" stroke="#6b4330" stroke-width="3"/><ellipse cx="336" cy="480" rx="180" ry="30" fill="#c9281c" opacity=".55"/></svg>`,
()=>`<svg class="fond" viewBox="0 0 700 520" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h700v520H0z" fill="#e9dcc0"/><path d="M0 0h700v64H0z" fill="#c9281c"/><path d="${Array.from({length:7},(_,i)=>`M${i*100+50} 0h50v64h-50z`).join('')}" fill="#fbfaf4"/><path d="${Array.from({length:14},(_,i)=>`M${i*50} 64a25 22 0 0 0 50 0z`).join('')}" fill="#c9281c"/><path d="${Array.from({length:7},(_,i)=>`M${i*100+50} 64a25 22 0 0 0 50 0z`).join('')}" fill="#fbfaf4"/><path d="M10 206h680l-10 40H20z" fill="#a8744a"/><path d="M10 206h680v10H10z" fill="#d3a878"/><path d="M10 352h680l-10 44H20z" fill="#8a5a3c"/><path d="M10 352h680v10H10z" fill="#c08f50"/><path d="M0 420h700v100H0z" fill="#a9b3b3"/><path d="M0 456h700M0 492h700M120 420v36M330 420v36M560 420v36M220 456v36M450 456v36" stroke="#8d989a" stroke-width="3"/><ellipse cx="340" cy="100" rx="22" ry="28" fill="#e2553f"/><ellipse cx="120" cy="104" rx="22" ry="28" fill="#e2553f"/><ellipse cx="580" cy="104" rx="22" ry="28" fill="#e2553f"/></svg>`,
()=>`<svg class="fond" viewBox="0 0 700 520" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h700v520H0z" fill="#bcd3df"/><path d="M0 120Q180 50 350 110t350-20v140H0z" fill="#a3bfce"/><path d="M0 132h700v80H0z" fill="#f7f4ea"/><path d="M0 116h700v24H0z" fill="#2b3f5c"/><path d="M0 206h700v314H0z" fill="#a9c585"/><path d="M0 214h700v12H0zM0 360h700v10H0z" fill="#7da565"/><path d="M0 226q200 40 700 10v60Q300 330 0 290z" fill="#93b878"/><ellipse cx="336" cy="466" rx="190" ry="42" fill="#cfc8b6"/><ellipse cx="336" cy="462" rx="170" ry="34" fill="#e9e4d6"/><path d="M640 206V90q-30-50 10-70 50 10 30 70v116z" fill="#8a5a3c"/><path d="M700 0v110q-60 20-110-10-40-50 0-100z" fill="#f0b3c3"/></svg>`];

// ---------- la fête de rue : tous les jeux en accès libre ----------
function fete(){refresh();
  app.innerHTML=`<section class="fete"><div class="nuit" aria-hidden="true">${Array.from({length:40},(_,i)=>`<i style="left:${(i*61)%100}%;top:${(i*37)%46}%"></i>`).join('')}</div>${feux()}<header><a class="alt ret" href="#carte">Retour à la carte</a><h1><span class="ja" lang="ja">まつり</span> La fête de rue</h1><p>Tous les jeux, autant de fois que tu veux. Ils font monter les étoiles de ton album et rapportent quelques pièces.</p></header>
<div class="guirl" aria-hidden="true">${Array.from({length:14},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div>
<div class="stands">${Object.entries(GAMES).map(([t,g])=>{const ok=HAVE[t]();return`<button class="stand" data-g2="${t}" style="--c:${g.col}" ${ok?'':'disabled'}><svg class="toile" viewBox="0 0 240 70" preserveAspectRatio="none" aria-hidden="true"><path d="M10 0h220l10 46H0z" fill="var(--c)"/>${[0,2,4].map(i=>`<path d="M${40+i*40} 0h36l${(i-2)*2+4} 46h-40z" fill="#fbf6e8" opacity=".92"/>`).join('')}${Array.from({length:6},(_,i)=>`<path d="M${i*40} 46a20 16 0 0 0 40 0z" fill="${i%2?'#fbf6e8':'var(--c)'}"/>`).join('')}</svg><span class="ic">${pic(g.icon)}</span><span class="ja" lang="ja">${g.jp}</span><b>${g.n}</b><small>${ok?S.rec[t]?`Record : ${S.rec[t]}`:'Pas encore joué':t==='fish'||t==='karuta'||t==='lantern'||t==='memory'?'Il faut 4 signes appris':'Il faut savoir lire 4 petits mots'}</small></button>`}).join('')}</div></section>`;
  $$('[data-g2]').forEach(b=>b.onclick=()=>playGame(b.dataset.g2))}
const feux=()=>`<div class="feux" aria-hidden="true">${[[18,24,'#f2c14e'],[78,18,'#ef8577'],[52,12,'#8fc6ea']].map(([x,y,c],i)=>`<svg style="left:${x}%;top:${y}%;--w:${i*2.3}s" viewBox="-60 -60 120 120">${Array.from({length:16},(_,k)=>`<path d="M0-12V-${k%2?52:40}" stroke="${c}" stroke-width="3.500" stroke-linecap="round" transform="rotate(${k*22.5})"/>`).join('')}</svg>`).join('')}</div>`;
