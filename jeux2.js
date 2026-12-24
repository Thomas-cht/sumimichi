// Huit jeux de plus. Aucun ne demande de connaître un mot : la phonétique ou le son est toujours donné.
Object.assign(GAMES,{
  sushi:{n:'Le tapis à sushis',jp:'かいてんずし',rule:'Une commande arrive en phonétique. Attrape sur le tapis les signes qui l’écrivent, dans l’ordre.',col:'#d1562b',icon:'すし'},
  fusees:{n:'Les feux d’artifice',jp:'はなび',rule:'Un son est annoncé, plusieurs fusées montent. Touche celle qui porte le bon signe avant qu’elle retombe.',col:'#1d2f5e',icon:'ほし'},
  saut:{n:'Le saut de Sumi',jp:'いしとび',rule:'Sumi traverse la rivière. À chaque saut, choisis la pierre qui porte le son annoncé. Pas de chrono.',col:'#3f7f8c',icon:'pierre_'},
  taiko:{n:'Le tambour de fête',jp:'たいこ',rule:'Les signes roulent vers le tambour. Frappe du côté qui donne la bonne lecture, si possible pile sur le cercle.',col:'#b8372a',icon:'tambour_'},
  feu:{n:'L’encre de feu',jp:'せんこうはなび',rule:'Trace le signe dans la nuit avec un bâton d’étincelles. S’il est bien écrit, il éclate dans le ciel.',col:'#2a2448',icon:'ひ'},
  masque:{n:'Le masque intrus',jp:'おめん',rule:'Tous les masques portent le même signe, sauf un. Trouve-le.',col:'#8d3b5e',icon:'masque_'},
  wagons:{n:'Les wagons mélangés',jp:'れっしゃ',rule:'Le mot est écrit en phonétique. Touche les wagons dans le bon ordre pour les accrocher, et le train part.',col:'#2f5f9a',icon:'でんしゃ'},
  colis:{n:'Le colis de Haru',jp:'にもつ',rule:'Lis le nom écrit sur le colis, puis livre-le à la porte qui porte ce nom en phonétique.',col:'#7a5c2e',icon:'はこ'}});
// petits dessins qui n'existent pas dans l'imagier
Object.assign(PIC,{
  pierre_:['#a9b3b3|M14 74C8 56 26 40 46 44 70 34 92 52 88 74 70 84 34 84 14 74Z~#c3cbca|M30 58C36 50 48 50 54 54 46 60 36 62 30 58Z','M14 74C8 56 26 40 46 44 70 34 92 52 88 74 70 84 34 84 14 74ZM30 60C36 50 48 50 56 55M20 90C36 86 62 94 82 89'],
  tambour_:['#c9281c|M20 34C36 24 64 24 80 34V70C64 82 36 82 20 70Z~#f7ecd2|M20 34C36 22 64 22 80 34 64 46 36 46 20 34Z~#f2c14e|M26 54A3 3 0 1 0 26.100 54ZM38 59A3 3 0 1 0 38.100 59ZM50 61A3 3 0 1 0 50.100 61ZM62 59A3 3 0 1 0 62.100 59ZM74 54A3 3 0 1 0 74.100 54Z','M20 34C36 22 64 22 80 34 64 46 36 46 20 34ZM20 34V70C36 82 64 82 80 70V34M12 14L44 34M88 14L56 34'],
  masque_:['#fbf8ef|M24 22L38 34H62L76 22 80 54C76 74 62 86 50 90 38 86 24 74 20 54Z~#c9281c|M28 28L37 36 30 42ZM72 28L63 36 70 42ZM44 66H56L50 74Z','M24 22L38 34H62L76 22 80 54C76 74 62 86 50 90 38 86 24 74 20 54ZM32 54Q39 47 46 55M54 55Q61 47 68 54M44 66H56L50 73ZM24 66L38 68M76 66L62 68']});

// ---------- fabrication ----------
const unites=k=>k.match(/[ぁ-んァ-ヶ][ゃゅょャュョァィゥェォ]?|ー/g)||[...k];
const JUMEAU=(k,pool)=>{const m=CONFUSE.filter(g=>g.includes(k)).join('');return shuf(pool.filter(x=>x!==k&&m.includes(x)))[0]};
// Suites de signes sans signification, pour jouer avant de connaître assez de mots
function suites(pool,n,a=2,b=3){const o=new Set();for(let i=0;i<80&&o.size<n;i++)o.add(shuf(pool.filter(k=>k.length===1&&k!=='ん'&&k!=='ン')).slice(0,a+(Math.random()*(b-a+1)|0)).join(''));return[...o].filter(k=>k.length>=a)}
const JEUX2={
  fusees:({ks,pool,n})=>pool.length>2&&ks.length&&{ks:fill(ks,n||12),pool},
  saut:({ks,pool,n})=>pool.length>2&&ks.length&&{ks:fill(ks,n||10),pool},
  taiko:({ks,pool,n})=>pool.length>1&&ks.length&&{items:fill(ks,n?n+4:18).map(k=>({k,x:JUMEAU(k,pool.filter(x=>rom(x)!==rom(k)))||shuf(pool.filter(x=>rom(x)!==rom(k)))[0],g:Math.random()<.5}))},
  masque:({ks,pool,n})=>{const p=pool.filter(k=>k.length===1);if(p.length<2)return null;const rs=fill(ks.filter(k=>k.length===1),n?5:8).map(k=>{const j=JUMEAU(k,p)||shuf(p.filter(x=>x!==k))[0];return Math.random()<.5?[k,j]:[j,k]});return rs.length>2&&{rs}},
  feu:({ks,n})=>{const l=shuf(uniq(ks.filter(k=>k.length===1))).slice(0,n?3:5);return l.length>1&&{ks:l}},
  sushi:({pool,words,n})=>{const w=shuf(words.filter(x=>x.k.length>1&&x.k.length<6)).slice(0,n?3:5).map(x=>x.k),l=w.length>1?w:pool.length>3?suites(pool,3):[];return l.length>1&&{mots:l,vrais:w.length>1,pool:uniq([...pool.filter(k=>k.length===1),...l.flatMap(unites)])}},
  wagons:({words,n})=>{const w=shuf(words.filter(x=>unites(x.k).length>1&&unites(x.k).length<6)).slice(0,n?3:5).map(x=>x.k);return w.length>1&&{mots:w}},
  colis:({pool,words})=>{const w=shuf(words.filter(x=>x.k.length>1).filter((x,i,a)=>a.findIndex(y=>romaji(y.k)===romaji(x.k))===i)).slice(0,5).map(x=>x.k),vrais=w.length>3,l=vrais?w:pool.length>3?suites(pool,5,2,2):[];return l.length>3&&{noms:l,vrais,dem:shuf(l).slice(0,4)}}};
// Les jeux glissés dans un niveau : chaque niveau avance de trois jeux dans la liste, donc on ne retombe pas toujours sur les mêmes
const ORDRE={kana:['lantern','saut','fish','sushi','taiko','signs','fusees','masque','karuta','wagons','feu','memory','case','colis'],mots:['sushi','memory','wagons','case','colis','signs']};
function levelGames(v,K,avant){const kana=v.line==='h'||v.line==='k',kata=v.line==='k',l=kana?ORDRE.kana:ORDRE.mots,deja=new Set();let at=(inLine(v.line).indexOf(v)*(kana?3:1)+(done(v.id)?Math.random()*l.length|0:0))%l.length;
  return avant.map(q=>{const vus=!kana?[]:v.kind==='kanaA'?uniq(q.filter(e=>e.t==='intro').map(e=>e.k)):K,set=new Set([...KNOWN,...vus.join('')]),words=vocOf(set,kana?kata:undefined),pool=kana&&v.row[0]!=='tt'?uniq([...learned(v.line),...vus]):[];
    for(let j=0;j<l.length;j++){const t=l[(at+j)%l.length];if(deja.has(t))continue;const g=makeGame(t,{ks:kana?[...vus,...vus]:[],pool,words,n:kana?Math.min(8,vus.length+3):4});if(g){deja.add(t);at=(at+j+1)%l.length;return g}}
    return null})}
Object.assign(HAVE,Object.fromEntries(['fusees','saut','taiko','masque','feu','sushi','colis'].map(t=>[t,()=>signs().length>3])),{wagons:()=>vocOf().filter(w=>w.k.length>1).length>1});

// ---------- communs ----------
const trouveMot=k=>{win('m'+k);if(PIC[k]){S.pic[k]=1}bump('wd');if(canHear())speak(WBY[k].say)};
// éclats qui partent d'un point : n traits, rayon r, couleurs
const eclat=(x,y,n,r,cs)=>`<svg class="eclat" style="left:${x};top:${y};width:${r*2}px;margin:${-r}px 0 0 ${-r}px" viewBox="-100 -100 200 200" aria-hidden="true">${Array.from({length:n},(_,i)=>`<path d="M0-22V-${i%2?92:68}" pathLength="1" stroke="${cs[i%cs.length]}" stroke-width="5" stroke-linecap="round" transform="rotate(${360/n*i})"/>`).join('')}</svg>`;
const NUIT=['#ffd766','#ff9a5c','#ef6a7a','#8fd0f0','#c7a6f2'];
const TOITS='<svg class="toits" viewBox="0 0 800 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120V70q40-6 60-34h90q20 28 60 34v-20q50-4 70-30h110q20 26 70 30v26q40-6 56-30h100q16 24 56 30V66q36-4 50-26h60q14 14 18 20v60z" fill="#0b1426"/></svg>';

Object.assign(EX,{
  // ----- les feux d'artifice -----
  async fusees(bx,ft,e){let i=0,got=0,T=6800,timer,open=false;const bad=[];
    await stage(bx,ft,'fusees',`<div class="hud"><span class="call"></span><span class="ser"></span></div><div class="air"></div>${TOITS}`);
    if(!bx.isConnected)return;const air=$('.air',bx),A=$('.call',bx),calm=CALM();
    const round=async()=>{if(i>=e.ks.length)return end();const k=e.ks[i];$('.ser',bx).textContent=`${i+1} sur ${e.ks.length}`;A.innerHTML=call(k);await sayIt(k);if(!bx.isConnected)return;
      const L=shuf([k,...decoys(k,e.pool,Math.min(e.pool.length-1,air.clientWidth<430?2:3),rom)]),H=air.clientHeight;
      L.forEach((x,j)=>{const b=document.createElement('button');b.className='fus';b.dataset.f=x;b.style.left=(j+.5)/L.length*86+7+'%';b.setAttribute('aria-label','Fusée '+(j+1));b.innerHTML=`<svg viewBox="0 0 70 118" aria-hidden="true"><path d="M35 74v42" stroke="#c9a064" stroke-width="5" stroke-linecap="round"/><path class="flam" d="M27 82q8 26 8 26t8-26z" fill="#ffb54d"/><path d="M8 26q27-32 54 0v46q-27 14-54 0z" fill="${['#e2553f','#2f6fb5','#5f8f56','#a8559b'][j%4]}" stroke="#0b1426" stroke-width="3"/><circle cx="35" cy="44" r="24" fill="#fffaf0"/></svg><span class="ja" lang="ja">${x}</span>`;air.append(b);b.onclick=()=>tir(b);
        if(calm)b.style.bottom=H*.35+'px';else b.anim=b.animate([{transform:'translate(-50%,130px)',easing:'cubic-bezier(.15,.75,.4,1)'},{transform:`translate(-50%,${-(H*(.5+((j*37+i*13)%20)/100))}px)`,offset:.6,easing:'cubic-bezier(.6,0,.85,.4)'},{transform:'translate(-50%,140px)'}],{duration:T+j*160,fill:'forwards'})});
      open=true;keys=n=>$$('.fus',air)[n-1]&&tir($$('.fus',air)[n-1]);if(!calm)timer=setTimeout(()=>bx.isConnected&&tir(null),T)};
    const tir=async b=>{if(!open)return;open=false;clearTimeout(timer);const k=e.ks[i],ok=b?.dataset.f===k,G=$$('.fus',air).find(x=>x.dataset.f===k);seen(k,ok);$$('.fus',air).forEach(x=>x.anim?.pause());
      if(ok){got++;T=Math.max(3900,T-260);const r=b.getBoundingClientRect(),q=air.getBoundingClientRect(),x=r.left-q.left+r.width/2+'px',y=Math.max(70,r.top-q.top+40)+'px';b.remove();air.insertAdjacentHTML('beforeend',eclat(x,y,22,120,NUIT.slice(i%3))+`<span class="grand ja" lang="ja" style="left:${x};top:${y}">${k}</span>`);wink();AMB.thump()}
      else{T=Math.min(8200,T+700);bad.push(k);if(b){b.classList.add('rate')}G?.classList.add('bon');A.innerHTML=`<span>C’était <span class="ja" lang="ja">${k}</span>, « ${rom(k)} »</span>`}
      $$('.fus',air).forEach(x=>{if(x!==G||ok)x.classList.add('tombe')});i++;await wait(ok?950:1900);if(!bx.isConnected)return;air.innerHTML='';round()};
    const end=()=>{keys=null;hush();over(e,ft,got,e.ks.length,`${got} fusée${got>1?'s':''} sur ${e.ks.length} ${got>1?'ont':'a'} éclaté.${bad.length?` À revoir : <span lang="ja" class="ja">${uniq(bad).join(' ')}</span>.`:''}`)};
    round()},

  // ----- le saut de Sumi -----
  async saut(bx,ft,e){let i=0,got=0,clean=true,open=false;const PAS=116,XS=[22,50,78],n=e.ks.length;
    const rows=e.ks.map((k,r)=>{const o=shuf([k,...decoys(k,e.pool,2,rom)]);return`<div class="rang" data-r="${r}" style="bottom:${150+r*PAS}px">${o.map((x,j)=>`<button class="pierre" data-p="${x}" style="left:${XS[j]+((r*31+j*17)%9-4)}%" tabindex="-1" aria-label="Pierre ${x}"><svg viewBox="0 0 110 74" aria-hidden="true"><ellipse cx="55" cy="50" rx="52" ry="20" fill="#0b2c4a" opacity=".25"/><path d="M6 40C2 22 26 8 52 10 80 4 108 18 104 40 92 58 22 60 6 40Z" fill="#b9c1bf" stroke="#26333f" stroke-width="3"/><path d="M20 26q16-12 36-9" stroke="#e6ebe9" stroke-width="5" fill="none" stroke-linecap="round"/></svg><span class="ja" lang="ja">${x}</span></button>`).join('')}</div>`}).join('');
    await stage(bx,ft,'saut',`<div class="hud"><span class="call"></span><span class="ser"></span></div><div class="eau"><div class="cours" style="height:${330+n*PAS}px"><div class="rive bas"></div>${rows}<div class="rive haut" style="bottom:${150+n*PAS}px"><span>${pic('さかな')}</span></div><div class="schat">${catSvg()}</div></div></div>`);
    if(!bx.isConnected)return;const M=$('.cours',bx),C=$('.schat',bx),A=$('.call',bx);let x0=50,y0=36;
    const pose_=(x,y)=>{C.style.left=x+'%';C.style.bottom=y+'px'};pose_(x0,y0);
    const vue=()=>{M.style.transform=`translateY(${Math.max(0,i*PAS-20)}px)`};
    const saute=(x,y)=>{if(!CALM())C.firstElementChild.animate([{transform:'none'},{transform:'translateY(-46px) scale(1.08,.94)',offset:.45},{transform:'none'}],{duration:480,easing:'ease-in-out'});pose_(x,y);x0=x;y0=y};
    const ask=async()=>{clean=true;$$('.rang',bx).forEach(r=>{const on=+r.dataset.r===i;r.classList.toggle('ici',on);$$('.pierre',r).forEach(b=>b.tabIndex=on?0:-1)});vue();$('.ser',bx).textContent=`${i} sur ${n}`;A.innerHTML=call(e.ks[i]);open=true;keys=j=>{const b=$$(`.rang[data-r="${i}"] .pierre`,bx)[j-1];if(b)tape(b)};sayIt(e.ks[i])};
    const tape=async b=>{const k=e.ks[i];if(!open||+b.parentNode.dataset.r!==i||b.classList.contains('coule'))return;
      if(b.dataset.p===k){open=false;if(clean){got++;seen(k,true)}wink();saute(parseFloat(b.style.left),150+i*PAS+34);b.classList.add('sur');i++;await wait(620);if(!bx.isConnected)return;if(i<n)return ask();vue();await wait(200);saute(50,150+n*PAS+30);await wait(700);if(bx.isConnected)end()}
      else{if(clean)seen(k,false);clean=false;b.classList.add('coule');A.innerHTML=`<span>Celle-ci se lit « ${rom(b.dataset.p)} »</span>`;await wait(1300);if(bx.isConnected&&open)A.innerHTML=call(k)}};
    $$('.pierre',bx).forEach(b=>b.onclick=()=>tape(b));
    const end=()=>{keys=null;hush();over(e,ft,got,n,got===n?`${catName()} est passé sans mouiller une patte.`:`${catName()} est de l’autre côté. ${n-got} pierre${n-got>1?'s ont':' a'} coulé en route.`)};
    ask()},

  // ----- le tambour -----
  async taiko(bx,ft,e){let i=0,got=0,serie=0,best=0,GAP=3000,arr=0,open=false;const n=e.items.length,calm=CALM(),bad=[];
    await stage(bx,ft,'taiko',`<div class="hud"><span class="ser"></span><span class="mot2"></span></div><div class="piste"><i class="cible"></i></div><div class="tamb"><button class="cote g" aria-label="Côté gauche"><b></b></button><button class="cote d" aria-label="Côté droit"><b></b></button></div>`);
    if(!bx.isConnected)return;const P=$('.piste',bx),[G,D]=$$('.cote',bx),X=()=>P.clientWidth*.16;let el=null;
    const next_=()=>{if(i>=n)return end();const it=e.items[i];$('.ser',bx).textContent=`${i+1} sur ${n}`;G.firstChild.textContent=rom(it.g?it.k:it.x);D.firstChild.textContent=rom(it.g?it.x:it.k);
      el=document.createElement('span');el.className='notet ja';el.lang='ja';el.textContent=it.k;P.append(el);arr=performance.now()+GAP;open=true;keys=j=>j==1?frappe(true):j==2?frappe(false):0;
      if(calm){el.style.transform=`translateX(${P.clientWidth*.5}px)`;return}const me=el,W=P.clientWidth;(function go(t){if(!bx.isConnected||el!==me||!open)return;const q=(arr-t)/GAP;me.style.transform=`translateX(${X()+q*(W-X()+40)}px)`;if(t>arr+320)return frappe(null);requestAnimationFrame(go)})(performance.now())};
    const frappe=async c=>{if(!open)return;open=false;const it=e.items[i],ok=c===it.g,pile=!calm&&Math.abs(arr-performance.now())<330,m=$('.mot2',bx),B=c===null?null:c?G:D;hit('r'+it.k,ok);if(ok)bump('rd');
      if(B){B.classList.remove('tape');void B.offsetWidth;B.classList.add('tape');AMB.thump()}
      if(ok){got++;serie++;best=Math.max(best,serie);GAP=Math.max(1750,GAP-90);el.classList.add('don');m.textContent=pile?'ドン ! Pile en rythme':serie>2?`${serie} à la suite`:'カッ !';if(serie%4===0)wink()}
      else{serie=0;GAP=Math.min(3400,GAP+350);bad.push(it.k);el.classList.add('rate');m.innerHTML=`<span class="ja" lang="ja">${it.k}</span> se lit « ${rom(it.k)} »`}
      const old=el;i++;await wait(ok?330:1350);old.remove();if(bx.isConnected)next_()};
    G.onclick=()=>frappe(true);D.onclick=()=>frappe(false);
    const end=()=>{keys=null;over(e,ft,got,n,`${got} frappe${got>1?'s':''} juste${got>1?'s':''} sur ${n}, ${best} à la suite.${bad.length?` À relire : <span lang="ja" class="ja">${uniq(bad).join(' ')}</span>.`:''}`,best)};
    next_()},

  // ----- l'encre de feu -----
  async feu(bx,ft,e){let i=0,got=0;const n=e.ks.length;
    await stage(bx,ft,'feu',`<div class="ciel"></div><div class="hud"><span class="call"></span><span class="ser"></span></div><div id="tb"></div><div class="air"></div>${TOITS}`);
    if(!bx.isConnected)return;let b;const one=()=>{const k=e.ks[i];$('.ser',bx).textContent=`${i+1} sur ${n}`;$('.call',bx).innerHTML=`${sbtn(k,'s')}<b class="rom">${rom(k)}</b>`;if(canHear())speak(k);
      b=traceBox($('#tb',bx),k,{mode:'mem',s:strictOf(k)-.1,onInk:AMB.brush},async r=>{hit('w'+k,r.ok);if(r.ok){got++;bump('tr')}
        const s=$('#tb svg',bx).getBoundingClientRect(),q=$('.scn',bx).getBoundingClientRect(),z=s.width/109,air=$('.air',bx);$('#tb',bx).classList.add('parti');
        air.innerHTML=`<svg viewBox="0 0 ${q.width} ${q.height}" aria-hidden="true">${STROKES[k].flatMap((d,si)=>refPts(d).filter((_,j)=>j%2===0).map(([x,y],j)=>{const X=s.left-q.left+x*z,Y=s.top-q.top+y*z,a=Math.atan2(y-54,x-54)+(j%3-1)*.3,l=(r.ok?70:16)+((j*29+si*13)%60);return`<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${3+j%3}" fill="${NUIT[(si+j)%5]}" style="--dx:${(Math.cos(a)*l).toFixed(0)}px;--dy:${(Math.sin(a)*l).toFixed(0)}px"/>`})).join('')}</svg>`;
        if(r.ok){wink();AMB.thump()}$('.call',bx).innerHTML=`<span>${r.ok?`${r.score} %, il éclate dans le ciel`:r.hint?'Tracé avec de l’aide, on y reviendra':`${r.score} %, on le reverra`}</span>`;i++;await wait(1500);if(!bx.isConnected)return;air.innerHTML='';$('#tb',bx).classList.remove('parti');if(i<n)return one();$('#tb',bx).innerHTML='';ft.innerHTML='';over(e,ft,got,n,`${got} signe${got>1?'s':''} sur ${n} ${got>1?'ont':'a'} illuminé la nuit.`)});
      tools(ft,()=>b)};one()},

  // ----- le masque intrus -----
  async masque(bx,ft,e){let i=0,got=0,clean=true,lock=false;const n=e.rs.length;
    await stage(bx,ft,'masque','<div class="hud"><span class="call"></span><span class="ser"></span></div><div class="etagere"></div>');
    if(!bx.isConnected)return;const E=$('.etagere',bx),A=$('.call',bx);
    const M=(k,c)=>`<svg viewBox="0 0 90 96" aria-hidden="true"><path d="M12 6l16 13q17-6 34 0L78 6l4 38c0 24-19 40-37 48C27 84 8 68 8 44z" fill="${c[0]}" stroke="#1a2230" stroke-width="3" stroke-linejoin="round"/><path d="M17 14l9 9-8 7zM73 14l-9 9 8 7z" fill="${c[1]}"/><path d="M12 60l14 3M12 68l14 0M78 60l-14 3M78 68l-14 0" stroke="${c[1]}" stroke-width="3" stroke-linecap="round"/><path d="M39 78h12l-6 7z" fill="#1a2230"/><path d="M20 38q8-8 15 0M55 38q8-8 15 0" fill="none" stroke="#1a2230" stroke-width="3" stroke-linecap="round"/></svg><span class="ja" lang="ja">${k}</span>`;
    const ask=()=>{clean=true;lock=false;const[k,x]=e.rs[i],N=i<2?6:i<4?9:12,at=Math.random()*N|0,c=[['#fbf8ef','#c9281c'],['#f3e3c4','#2f5f9a'],['#f7dfe2','#8d3b5e']][i%3];$('.ser',bx).textContent=`${i+1} sur ${n}`;A.innerHTML=`<span>Tous disent « <b>${rom(k)}</b> », sauf un</span>`;
      E.className='etagere n'+N;E.innerHTML=Array.from({length:N},(_,j)=>`<button class="mq" data-i="${j===at?1:0}" style="--r:${((j*37)%7-3)*.8}deg" aria-label="Masque ${j+1}">${M(j===at?x:k,c)}</button>`).join('');
      $$('.mq',E).forEach(b=>b.onclick=async()=>{if(lock||b.classList.contains('vu'))return;if(b.dataset.i==='1'){lock=true;b.classList.add('gagne');if(clean){got++}hit('r'+x,clean);hit('r'+k,clean);if(clean)bump('rd');wink();if(canHear())speak(x);A.innerHTML=`<span><span class="ja" lang="ja">${x}</span> se lit « ${rom(x)} », <span class="ja" lang="ja">${k}</span> se lit « ${rom(k)} »</span>`;i++;await wait(1900);if(!bx.isConnected)return;i<n?ask():over(e,ft,got,n,got===n?'Aucun intrus ne t’échappe.':`${got} intrus sur ${n} trouvé${got>1?'s':''} du premier coup.`)}
        else{clean=false;b.classList.add('vu','non')}})};
    ask()},

  // ----- le tapis à sushis -----
  async sushi(bx,ft,e){let m=0,u=0,got=0,clean=true,lock=false;const tous=e.mots.map(unites),n=tous.flat().length,calm=CALM();
    await stage(bx,ft,'sushi','<div class="hud"><span class="ser"></span><span class="mot2"></span></div><div class="ticket"></div><div class="tapis"><i class="mv"></i></div>');
    if(!bx.isConnected)return;const T=$('.tapis',bx),K=$('.ticket',bx),W=()=>T.clientWidth;let P=[],last=performance.now(),dep=3,num=0;
    const veut=()=>tous[m]?.[u];
    const ticket=()=>{const k=e.mots[m],w=e.vrais&&WBY[k];K.innerHTML=`${w&&PIC[k]?pic(k):'<svg class="pic" viewBox="0 0 100 100" aria-hidden="true"><path d="M20 30h60l-8 50H28z" fill="#fbf8ef" stroke="#1a2230" stroke-width="3"/><path d="M20 30q30-20 60 0" fill="#c9281c" stroke="#1a2230" stroke-width="3"/></svg>'}<div><small>${w?esc(w.fr):'Une commande'}</small><div class="cases">${tous[m].map((x,j)=>`<span class="${j<u?'ok':j===u?'ici':''}"><i>${moraRom(x)||'—'}</i><b class="ja" lang="ja">${j<u?x:''}</b></span>`).join('')}</div></div>`;$('.ser',bx).textContent=`Commande ${m+1} sur ${e.mots.length}`};
    const plat=(k,x)=>{const b=document.createElement('button');b.className='pla';b.setAttribute('aria-label','Assiette '+k);const c=['#2f5f9a','#c9281c','#5f8f56','#e0a03a'][num++%4];b.innerHTML=`<svg viewBox="0 0 96 96" aria-hidden="true"><ellipse cx="48" cy="56" rx="46" ry="34" fill="#0b1a33" opacity=".22"/><ellipse cx="48" cy="50" rx="45" ry="36" fill="${c}" stroke="#1a2230" stroke-width="2.500"/><ellipse cx="48" cy="48" rx="35" ry="27" fill="#fffdf5"/><circle cx="48" cy="44" r="27" fill="#fffef9" stroke="#17261f" stroke-width="7"/></svg><span class="ja" lang="ja">${k}</span>`;T.append(b);const f={b,k,x};b.onclick=()=>prend(f);P.push(f);b.style.transform=`translateX(${x}px)`;return f};
    const choisit=()=>{const v=veut(),vis=P.some(f=>f.k===v&&f.x>30);dep++;if(v&&!vis&&dep>1){dep=0;return v}const kt=k=>/[ァ-ヶ]/.test(k),o=shuf(e.pool.filter(k=>k!==v&&kt(k)===kt(v)&&moraRom(k)!==moraRom(v)));return o[0]||v};
    const pas=()=>Math.min(104,W()/3.4);
    const remplit=()=>{P.forEach(f=>f.b.remove());P=[];const p=pas();for(let x=0,c=0;x<W()+p;x+=p,c++)plat(c===1?veut():choisit(),x+8)};
    const roule=t=>{if(!bx.isConnected||!T.isConnected||m>=e.mots.length)return;const d=Math.min(.05,(t-last)/1000);last=t;if(!lock){const v=34+m*5;for(const f of P)f.x-=v*d;P=P.filter(f=>f.x>-104||(f.b.remove(),0));const dr=Math.max(...P.map(f=>f.x),0);if(dr<W())plat(choisit(),dr+pas());for(const f of P)f.b.style.transform=`translateX(${f.x}px)`}requestAnimationFrame(roule)};
    const prend=async f=>{if(lock||f.pris)return;const v=veut(),M2=$('.mot2',bx);
      if(f.k===v){f.pris=1;f.b.classList.add('pris');if(clean)got++;if(INFO[v])seen(v,clean);clean=true;u++;ticket();M2.textContent='';wink();setTimeout(()=>{f.b.remove();P=P.filter(x=>x!==f)},380);
        if(u>=tous[m].length){lock=true;const k=e.mots[m];if(e.vrais)trouveMot(k);else if(canHear())speak(k);M2.innerHTML=`<span class="ja" lang="ja">${k}</span>${e.vrais?', '+esc(WBY[k].fr):''}`;await wait(1700);if(!bx.isConnected)return;m++;u=0;if(m>=e.mots.length)return over(e,ft,got,n,got===n?'Toutes les commandes sont parties, sans une erreur.':`${got} assiettes sur ${n} attrapées du premier coup.`);M2.textContent='';ticket();remplit();lock=false;last=performance.now()}
        else if(calm)remplit()}
      else{clean=false;f.b.classList.add('non');setTimeout(()=>f.b.classList.remove('non'),450);M2.textContent=INFO[f.k]?`Ça, c’est « ${rom(f.k)} »`:'Pas celle-ci'}};
    ticket();remplit();if(!calm)requestAnimationFrame(roule)},

  // ----- les wagons -----
  async wagons(bx,ft,e){let m=0,got=0,clean=true,pris=[],lock=false;const n=e.mots.length,C=['#2f5f9a','#c9281c','#5f8f56','#e0a03a','#76507f'];
    await stage(bx,ft,'wagons','<div class="hud"><span class="call"></span><span class="ser"></span></div><div class="dessin"></div><div class="voie"></div><div class="depot"></div>');
    if(!bx.isConnected)return;const V=$('.voie',bx),D=$('.depot',bx);
    const W=(x,c)=>`<svg viewBox="0 0 80 78" preserveAspectRatio="none" aria-hidden="true"><path d="M5 12q0-7 7-7h56q7 0 7 7v46H5z" fill="${c}" stroke="#1a2230" stroke-width="3"/><path d="M12 14h56v34H12z" fill="#fffaf0" stroke="#1a2230" stroke-width="2"/><path d="M0 56h80" stroke="#1a2230" stroke-width="4"/><circle cx="21" cy="65" r="9" fill="#4a5563" stroke="#1a2230" stroke-width="3"/><circle cx="59" cy="65" r="9" fill="#4a5563" stroke="#1a2230" stroke-width="3"/></svg><span class="ja" lang="ja">${x}</span>`;
    const LOCO='<svg class="loco" viewBox="0 0 118 86" aria-hidden="true"><g class="puff"><path d="M24 16q-9-7-2-14 10-5 13 4 9 0 7 8z" fill="#e8ebe6" stroke="#1a2230" stroke-width="2"/></g><path d="M20 24h13l3 12H17z" fill="#33404f" stroke="#1a2230" stroke-width="3"/><path d="M8 36h64v28H8z" fill="#33404f" stroke="#1a2230" stroke-width="3"/><path d="M68 14h42v50H68z" fill="#c9281c" stroke="#1a2230" stroke-width="3"/><path d="M76 22h26v18H76z" fill="#ffe2a0" stroke="#1a2230" stroke-width="2.500"/><path d="M0 64h116" stroke="#1a2230" stroke-width="4"/><path d="M8 64L0 74h14z" fill="#e0a03a" stroke="#1a2230" stroke-width="2"/><circle cx="26" cy="72" r="10" fill="#4a5563" stroke="#1a2230" stroke-width="3"/><circle cx="54" cy="72" r="10" fill="#4a5563" stroke="#1a2230" stroke-width="3"/><circle cx="92" cy="71" r="12" fill="#4a5563" stroke="#1a2230" stroke-width="3"/></svg>';
    let U,O;const dess=()=>{V.innerHTML=`<div class="train" style="--n:${U.length}">${LOCO}${U.map((_,j)=>pris[j]!=null?`<button class="wag" data-v="${j}">${W(U[pris[j]],C[pris[j]%5])}</button>`:'<span class="wag vide"></span>').join('')}</div><i class="rail"></i>`;
      D.innerHTML=O.map(x=>`<button class="wag ${pris.includes(x)?'parti':''}" data-w2="${x}" ${pris.includes(x)?'disabled':''} aria-label="Wagon ${U[x]}">${W(U[x],C[x%5])}</button>`).join('');
      $$('[data-v]',V).forEach(b=>b.onclick=()=>{if(lock)return;pris.splice(+b.dataset.v);dess()});$$('[data-w2]',D).forEach(b=>b.onclick=()=>pose_(+b.dataset.w2))};
    const mot=()=>{const k=e.mots[m],w=WBY[k];U=unites(k);pris=[];clean=true;lock=false;const id=U.map((_,j)=>j);O=shuf(id);for(let t=0;t<9&&O.map(x=>U[x]).join('')===k;t++)O=shuf(id);$('.ser',bx).textContent=`${m+1} sur ${n}`;$('.call',bx).innerHTML=`${sbtn(w.say,'s')}<span><b>${phon(k)}</b></span>`;$('.dessin',bx).innerHTML=`${PIC[k]?pic(k):''}<small>${esc(w.fr)}</small>`;dess();if(canHear())speak(w.say)};
    const pose_=async x=>{if(lock)return;pris.push(x);dess();if(pris.length<U.length)return;lock=true;const k=e.mots[m];
      if(pris.map(j=>U[j]).join('')===k){if(clean)got++;U.forEach(c=>INFO[c]&&hit('r'+c,clean));trouveMot(k);wink();await wait(500);if(!bx.isConnected)return;$('.train',V).classList.add('part');AMB.thump();await wait(1500);if(!bx.isConnected)return;m++;m<n?mot():over(e,ft,got,n,got===n?'Tous les trains sont partis à l’heure.':`${got} train${got>1?'s':''} sur ${n} parti${got>1?'s':''} du premier coup.`)}
      else{clean=false;$('.train',V).classList.add('non');const bon=pris.findIndex((j,q)=>U[j]!==unites(k)[q]);await wait(750);if(!bx.isConnected)return;pris.splice(bon);lock=false;dess()}};
    mot()},

  // ----- le colis -----
  async colis(bx,ft,e){let i=0,got=0,clean=true,lock=false;const n=e.dem.length,C=['#c9281c','#2f5f9a','#5f8f56','#e0862a','#76507f'];
    await stage(bx,ft,'colis',`<div class="hud"><span class="call"></span><span class="ser"></span></div><div class="maisons">${e.noms.map((k,j)=>`<button class="mz" data-o="${k}" style="--c:${C[j%5]}" aria-label="Porte ${romaji(k)}"><svg viewBox="0 0 110 128" aria-hidden="true"><path d="M14 50h82v74H14z" fill="#f7ecd2" stroke="#1a2230" stroke-width="3"/><path d="M2 54Q14 48 24 16h62q10 32 22 38z" fill="${C[j%5]}" stroke="#1a2230" stroke-width="3" stroke-linejoin="round"/><path d="M30 24l-10 26M48 24l-5 27M66 24l3 27M82 24l9 26" stroke="#1a2230" stroke-width="1.500" opacity=".5"/><path class="porte" d="M38 74h34v50H38z" fill="#8a5a3c" stroke="#1a2230" stroke-width="3"/><path d="M20 78h12v18H20zM78 78h12v18H78z" fill="#ffe2a0" stroke="#1a2230" stroke-width="2.500"/></svg><b>${romaji(k)}</b></button>`).join('')}</div><div class="livre"></div>`);
    if(!bx.isConnected)return;const L=$('.livre',bx),A=$('.call',bx);
    const ask=()=>{clean=true;lock=false;A.innerHTML='<span>À qui est ce colis ?</span>';$('.ser',bx).textContent=`${i+1} sur ${n}`;L.innerHTML=`<svg class="boite" viewBox="0 0 220 130" aria-hidden="true"><path d="M14 40L40 12h140l26 28v78H14z" fill="#d6ab6c" stroke="#1a2230" stroke-width="3" stroke-linejoin="round"/><path d="M14 40h192" stroke="#1a2230" stroke-width="3"/><path d="M98 12l-6 28v78h36V40l-6-28z" fill="#c08f50" opacity=".6"/><path d="M42 54h136v50H42z" fill="#fffdf5" stroke="#1a2230" stroke-width="2.500"/></svg><span class="ja" lang="ja">${e.dem[i]}</span>`};ask();
    $$('.mz',bx).forEach(b=>b.onclick=async()=>{const k=e.dem[i];if(lock||!k)return;
      if(b.dataset.o===k){lock=true;b.classList.add('ouverte');if(clean)got++;unites(k).forEach(c=>INFO[c]&&hit('r'+c,clean));bump('rd');wink();if(e.vrais){trouveMot(k);A.innerHTML=`<span>${jp(k,true)}, ${esc(WBY[k].fr)}</span>`;if(PIC[k])L.innerHTML=`<div class="dedans">${pic(k,'encre')}</div>`}else{if(canHear())speak(k);A.innerHTML=`<span>Livré chez ${romaji(k)}. Merci !</span>`;L.classList.add('livre_')}
        i++;await wait(1800);if(!bx.isConnected)return;L.classList.remove('livre_');b.classList.remove('ouverte');i<n?ask():over(e,ft,got,n,got===n?'Tous les colis sont arrivés à la bonne porte.':`${got} colis sur ${n} livré${got>1?'s':''} du premier coup.`)}
      else{clean=false;b.classList.add('non');setTimeout(()=>b.classList.remove('non'),450);A.innerHTML=`<span>Ici, c’est chez « ${romaji(b.dataset.o)} »</span>`}})}
});
