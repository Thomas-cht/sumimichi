// Les décors peints (dossier img) : le voyage en train, une voiture par ligne, et les villes où l'on descend.
// Chaque image existe de jour ; certaines ont une version du soir (_s), de nuit (_n) et sous la neige (_neige). Sinon, un filtre CSS les accorde à l'heure.
const PV={f:'jsn',b:'jn',g:'jsn',q:'jsn',p:'jn'};
function peint(nom,vars=PV[nom[0]]||'j',neige){const m=NOW.moment,s=m==='nuit'&&vars.includes('n')?'_n':m==='soir'&&vars.includes('s')?'_s':'';return[`img/${nom}${neige&&NOW.saison==='hiver'?'_neige':''}${s}.webp`,s?'v'+s[1]:'']}
const im=(nom,o={})=>{const[u,c]=peint(nom,o.v,o.n);return`<img class="im ${c} ${o.c||''}" src="${u}" alt="" ${o.s?`style="${o.s}"`:''} draggable="false">`};
const fondim=(nom,o={})=>{const[u,c]=peint(nom,o.v,o.n);return`<div class="im ${c} ${o.c||''}" style="background-image:url(${u});${o.s||''}"></div>`};
// attend que des images soient prêtes, sans jamais bloquer plus de ms
const pretes=(urls,ms)=>Promise.race([Promise.all(urls.map(u=>{const i=new Image();i.src=u;return i.decode().catch(()=>{})})),wait(ms)]);

// ---------- le voyage ----------
const VOITURE={h:'shin',k:'metro',m:'bois',p:'bois',v:'mer'};
// w, h : taille du dessin ; f : fenêtre ; p : panneau de la gare ; c : chat (pied, échelle)
const PLAN={shin:{L:{w:1600,h:900,f:[170,104,1130,478],p:[800,40,560],c:[360,644,2.5]},P:{w:800,h:1560,f:[70,180,660,690],p:[400,96,560],c:[210,932,2.6]}},
 metro:{L:{w:1600,h:900,f:[110,236,1380,300],p:[800,58,560],c:[560,716,2.5]},P:{w:800,h:1560,f:[70,400,660,430],p:[400,214,620],c:[270,1068,3.4]}},
 bois:{L:{w:1600,h:900,f:[300,150,1000,400],p:[800,602,600],c:[1318,704,2.7]},P:{w:800,h:1560,f:[110,300,580,560],p:[400,246,520],c:[662,1254,3.1]}},
 mer:{L:{w:1600,h:900,f:[90,150,1420,370],p:[800,46,480],c:[420,730,2.6]},P:{w:800,h:1560,f:[60,270,680,560],p:[400,236,560],c:[250,1260,3.5]}}};
const BANDE={mod:'ville',neon:'neon',port:'mer',trad:'trad',champ:'the',atelier:'foret',village:'neige'},ROUTE={riz:'riz',mer:'mer',the:'the',lac:'lac',foret:'foret',neige:'neige',ville:'ville'};
const bande=b=>'b_'+b+(/ville|neon/.test(b)?'':'_'+NOW.saison);
let TRIP=0;
// Joue le trajet puis appelle fin(). La ville est déjà affichée dessous, prête à apparaître derrière les portes.
async function voyage(from,to,fin){const t=stopOf(to),o=TOWN[to],f=from&&stopOf(from),me=++TRIP,type=VOITURE[t.l.id],vw=innerWidth,vh=innerHeight,fo=vw/vh<.66?'P':'L',D=PLAN[type][fo],s=Math.max(vw/D.w,vh/D.h),ox=(vw-D.w*s)/2,oy=(vh-D.h*s)/2;
  const v=document.createElement('div');v.className='voyage v-'+type+' v'+fo;v.setAttribute('role','dialog');v.setAttribute('aria-label','Voyage en train vers '+t.s[0]);document.body.classList.add('trajet');
  const[fx,fy,fl,fh]=D.f,W=fl*s,H=fh*s,X=x=>ox+x*s,Y=y=>oy+y*s,fuji=t.l.id==='h'&&t.i<5;
  // vitesses : le proche file, les collines glissent, les montagnes bougent à peine
  const V=Math.max(900,Math.min(1500,W*1.5)),DP=V*5.6,DM=DP*.17,DL=DP*.035,mh=H*(type==='shin'?.82:.88),mt=2400*mh/470,ph=H*.98,pt=2400*ph/414,qh=H*1.04,qw=1800*qh/464,lh=H*.74,lt=2400*lh/362;
  const route=ROUTE[o.route],arr=BANDE[o.style],villeP=route==='ville'||type==='metro',tun=type==='metro'?[0,DP*.52]:type==='bois'?[DP*.5,W*2.2]:null;
  const quai=(k,nom,l,sous)=>`<div class="quai ${k}" style="width:${qw}px;height:${qh}px;left:${W/2-qw/2}px"><div class="im ${peint('q_quai')[1]}" style="background-image:url(${peint('q_quai')[0]})"></div>${nom?`<div class="pancarte" style="--c:var(--l${l});font-size:${qh*.112}px"><b class="ja" lang="ja" style="font-size:${Math.min(1,5.4/[...nom].length).toFixed(2)}em">${nom}</b><i></i><small>${sous}</small></div>`:''}</div>`;
  v.innerHTML=`<div class="vue" style="left:${X(fx)-6}px;top:${Y(fy)-6}px;width:${W+12}px;height:${H+12}px">${im('c_'+NOW.moment,{c:'ciel_ vn vs'})}
${fondim(fuji?'l_fuji':'l_monts',{v:'jn',c:'cou lo',s:`width:${W+DL+lt*.1}px;height:${lh}px;bottom:${H*.1}px;background-size:${lt}px 100%;background-position-x:${fuji?-lt*.30:0}px`})}
${fondim(bande(route),{c:'cou mi',s:`width:${W+DM+40}px;height:${mh}px;bottom:${H*.06}px;background-size:${mt}px 100%`})}
${bande(arr)===bande(route)?'':fondim(bande(arr),{c:'cou mi ar_',s:`width:${W*1.35}px;left:${DM-W*.25}px;height:${mh}px;bottom:${H*.06}px;background-size:${mt}px 100%;background-position-x:${-mt*.12}px`})}
${fondim(villeP?'p_ville':'p_champ_'+NOW.saison,{c:'cou pr',s:`width:${DP+W*2}px;height:${ph}px;bottom:0;background-size:${pt}px 100%`})}
${type==='shin'?'<div class="croise"><i></i></div>':''}${type==='mer'?[0,1].map(i=>`<svg class="goel g${i}" viewBox="-40 -24 80 40" aria-hidden="true"><path class="ail" d="M-2 0Q-16-22-36-14-22-8-12 6zM2 0Q18-22 38-12 22-8 12 6z" fill="#fffdf6" stroke="#26303d" stroke-width="2.200" stroke-linejoin="round"/><path d="M-16 4Q0-8 20 0l8 3-9 3Q0 14-16 4z" fill="#fffdf6" stroke="#26303d" stroke-width="2.200" stroke-linejoin="round"/><path d="M27 2l7 2-7 2z" fill="#e0862a"/><circle cx="19" cy="1" r="1.700" fill="#26303d"/></svg>`).join(''):''}
${quai('q0',f?TOWN[from].kana:'えき',f?f.l.id:'h',f?f.s[0]:'La gare')}${quai('q1',o.kana,t.l.id,t.s[0])}
${tun?`<div class="cou tun im vn vs" style="left:${tun[0]}px;width:${tun[1]}px;height:${H*1.02}px;bottom:0;background-image:url(img/p_tunnel.webp);background-size:${pt*1.05}px 100%"></div>`:''}${FX()}<div class="reflet"></div></div>
<div class="wag_" style="left:${ox}px;top:${oy}px;width:${D.w*s}px;height:${D.h*s}px">${im(`w_${type}_${fo}${NOW.moment==='soir'||NOW.moment==='nuit'&&type==='bois'?'_s':''}`,{v:'j',c:'vn vs'})}${type==='metro'?`<div class="sang" style="${fo==='P'?'top:12.82%;height:16.67%':'top:13.33%;height:16.67%'}">${im('w_sangles_'+fo,{v:'j'})}</div>`:''}
<div class="tcat" style="left:${D.c[0]/D.w*100}%;top:${D.c[1]/D.h*100}%;width:${96*D.c[2]/D.w*100}%">${catSvg()}</div><div class="rayon_"></div></div>
<div class="led" aria-live="polite" style="left:${X(D.p[0])}px;top:${Math.max(30,Y(D.p[1]))}px;max-width:${Math.min(vw-24,D.p[2]*s*1.15)}px"><span><span lang="ja" class="ja">つぎは ${o.kana}</span> <b>Prochain arrêt&nbsp;: ${t.s[0]}</b></span></div>
<button class="alt passer">Passer</button><div class="portes" aria-hidden="true"><i style="background-image:url(img/d_${type}.webp)"></i><i style="background-image:url(img/d_${type}.webp)"></i></div>`;
  document.body.append(v);const $v=q=>v.querySelector(q);let over_=false;
  // le chat reste visible même quand le dessin est rogné sur les côtés
  {const c=$v('.tcat'),r=c.getBoundingClientRect(),d=r.left<10?10-r.left:r.right>vw-10?vw-10-r.right:0;if(d)c.style.marginLeft=d+'px'}
  const end=()=>{if(over_)return;over_=true;v.classList.add('part');document.body.classList.remove('trajet');AMB.set('air');fin();setTimeout(()=>v.remove(),500)};
  $v('.passer').onclick=e=>{e.stopPropagation();end()};v.onclick=end;const esc_=e=>{if(!v.isConnected)return removeEventListener('keydown',esc_);if(e.key==='Escape'||e.key==='Enter'||e.key===' '){e.preventDefault();end()}};addEventListener('keydown',esc_);
  await pretes([...v.querySelectorAll('img')].map(i=>i.src).concat([...v.querySelectorAll('.im,.portes i')].map(e=>e.style.backgroundImage.slice(5,-2)).filter(Boolean)),2600);
  if(over_||me!==TRIP||!v.isConnected)return;v.classList.add('pret_');AMB.set('train');
  const q=(...c)=>c.map($v),[lo,mi,ar,pr,q0,q1,tu]=q('.lo','.mi','.ar_','.pr','.q0','.q1','.tun'),t0=performance.now(),mv=(e,x)=>{if(e)e.style.transform=`translate3d(${x.toFixed(1)}px,0,0)`};
  const pos=s=>{const a=1.4,b=5.2,c=7.4;return s<a?s*s/(2*a):s<b?a/2+(s-a):s<c?a/2+(b-a)+(s-b)-(s-b)**2/(2*(c-b)):a/2+(b-a)+(c-b)/2},T=pos(9),sh=new Set(),once=(n,f)=>{if(!sh.has(n)){sh.add(n);f()}};
  (function go(now){if(over_||me!==TRIP||!v.isConnected)return;const s=Math.max(0,(now-t0)/862),p=pos(s)/T,x=p*DP;
    mv(lo,-p*DL);mv(mi,-p*DM);mv(ar,-p*DM);mv(pr,-x-W*.4);mv(q0,-x);mv(q1,DP-x);if(tu)mv(tu,-x+(type==='metro'?W*.0:W));
    pr.style.opacity=Math.min(1,Math.max(0,Math.min((x-W*.5)/(W*.5),(DP-W*.8-x)/(W*.5)))).toFixed(2);
    if(tu){const a=tun[0]-x+(type==='metro'?0:W),b=a+tun[1],dans=a<W*.5&&b>W*.5;v.classList.toggle('noir',dans)}
    if(s>.3&&s<7.2)v.style.setProperty('--b',(Math.sin(s*9)*Math.min(1,s)*1.5).toFixed(2)+'px');
    if(s>3)once('cr',()=>v.classList.add('crois'));
    if(s>5.4)once('gong',()=>{AMB.gong?.();$v('.led').classList.add('ar');$v('.led span').innerHTML=`<span lang="ja" class="ja">${o.kana}</span> <b>${/[hk]/.test(t.l.id)?'Arrivée à':'Arrivée\u00a0:'} ${t.s[0]}</b>`});
    if(s>7.5)once('lev',()=>v.classList.add('leve'));if(s>8.1)once('ouv',()=>v.classList.add('ouvre'));if(s>9.1)return end();requestAnimationFrame(go)})(t0)}

// ---------- une ville : la rue ----------
const vieOf=id=>{const s=stopOf(id),lv=stageLv(s.l.id,s.i),d=lv.filter(v=>done(v.id)).length;return lv.every(v=>stars(v.id)===3)?4:stageDone(s.l.id,s.i)?3:d>=lv.length/2?2:d?1:0};
const VIE=['La rue dort encore. Réussis un niveau pour allumer les lanternes.','Les lanternes sont allumées. Encore quelques niveaux et les passants arrivent.','Les passants sont là. Réussis l’épreuve pour sortir les bannières.','La rue est en fête. Trois étoiles partout, et le ciel s’illumine.','Toute la ville est à toi. Feu d’artifice tous les soirs.'];
const FACADES={mod:['immeuble','epi','cafe','livre'],port:['brique','cafe','epi','immeuble'],trad:['the','livre','auberge','atelier'],champ:['chaume','the','atelier','auberge'],neon:['ramen','crabe','epi','immeuble'],atelier:['atelier','the','livre','sento'],village:['chaume','sento','the','auberge']};
const HAUT={the:200,livre:268,auberge:262,atelier:198,chaume:250,ramen:206,cafe:234,epi:242,immeuble:284,temple:196,brique:240,crabe:246,sento:190};// hauteur du toit, pour poser l'enseigne
const SOL={mod:'ville',neon:'ville',port:'pave',trad:'pave',atelier:'pave',champ:'terre',village:'terre'};
let STREETX={};
function ville(id){const s=stopOf(id);if(!s||stageState(s.l.id,s.i)==='off'){location.hash='#carte';return}
  refresh();const o=TOWN[id],lvs=stageLv(s.l.id,s.i),nx=nextOf(s.l.id),vie=vieOf(id),[a,b]=starsIn(s.l.id,s.i),ST=o.style;
  const G=372,X0=430,H=600,Y=468,W=X0+lvs.length*G+40,kinds=FACADES[ST],props=[...STREET[ST]],hiver=NOW.saison==='hiver';if(hiver)props[3]='bonhomme';else if(NOW.saison!=='automne')props[5]='carpes';
  const n=lvs.length,cache=(id.charCodeAt(0)*3+id.charCodeAt(1)*5)%n,found=!!S.lost[id],px=x=>pct(x,W),py=y=>pct(y,H),dec=(id.charCodeAt(0)+id.charCodeAt(1))%4;
  // objets entre deux maisons, habitants devant les façades : personne ne cache plus un objet
  const things=Array.from({length:n},(_,i)=>({k:props[i%props.length],x:X0+G/2+i*G,y:Y+36,hide:i===cache}));
  const people=o.gens.map((g,i)=>({g,i,x:X0+Math.min(n-1,Math.round((i?.62:.1)*n))*G+92,y:Y+88}));
  const neige=k=>!/chaton|bonhomme|mouette|carpes/.test(k),lit=k=>/lampion|toro|distri/.test(k)?'jn':'j';
  const tablette=(v,i,k,now,open,st)=>`<span class="ens" style="bottom:${pct(HAUT[k]+12,310)}"><span class="lg"><b class="ja" lang="ja">${v.label}</b>${open?dots(st):''}</span><span class="ti_">${v.kind==='test'?'L’épreuve':v.title}</span><small>${!open?'fermé':enCours(v.id)?`Étape ${partNo(v.id)} sur ${nbParts(S.part[v.id])}`:v.sub}</small></span>`;
  app.innerHTML=`<section class="rue2 vie${vie} st-${ST}" style="--c:var(--l${s.l.id})"><h1 class="vh">${s.s[0]}</h1>${im('c_'+NOW.moment,{c:'cielv vn vs'})}${vie===4?feux():''}<div class="oiseaux" aria-hidden="true">${[0,1,2].map(i=>`<svg style="--i:${i}" viewBox="-12 -8 24 14"><path d="M-11-3Q-5-8 0 1 5-8 11-3" fill="none" stroke="#26303d" stroke-width="2" stroke-linecap="round"/></svg>`).join('')}</div>
<div class="sc" tabindex="0" aria-label="Rue à faire défiler"><div class="bande" style="aspect-ratio:${W}/${H}">
${fondim(bande(BANDE[ST]),{c:'fondv',s:`height:${pct(400,H)};top:${pct(Y-392,H)};background-position-x:${-dec*310}px`})}
<div class="monu" style="left:${px(W*.5)};top:${py(Y+4)};width:${px(640)}">${im('m_'+id,{n:1})}</div>
${Array.from({length:n+1},(_,i)=>{const k=(i+dec)%3===2?'pin':'arbre',z=k==='pin'?1.32:1.38;return`<div class="arb" style="left:${px(X0-G/2+i*G+((i*37)%26-13))};top:${py(Y+7)};width:${px((k==='pin'?184:210)*z)}">${im(`a_${k}_${NOW.saison}`)}</div>`}).join('')}
${fondim('g_'+SOL[ST],{c:'solb',s:`top:${py(Y)};height:${pct(H-Y+2,H)}`})}${hiver?fondim('g_neige',{v:'jn',c:'solb',s:`top:${py(Y-22)};height:${pct(H-Y+24,H)}`}):''}
<div class="gare" style="left:${px(152)};top:${py(Y+4)};width:${px(300)}">${im(ST==='mod'||ST==='neon'?'f_gare_mod':'f_gare_trad',{n:1})}<b class="ja ${ST==='mod'||ST==='neon'?'':'bois'}" lang="ja">${o.kana.length>8?'えき':o.kana+(o.kana.length<6?' えき':'')}</b></div>
${lvs.map((v,i)=>{const x=X0+i*G,open=isOpen(v),k=v.kind==='test'?'temple':kinds[(i+dec)%kinds.length],now=nx===v,st=stars(v.id);return`<button class="bat ${open?'':'off'} ${st?'fait':''} ${now?'now':''}" style="left:${px(x)};top:${py(Y+5)};width:${px(300)}" ${open?`data-porte="${v.id}"`:'disabled'} aria-label="${v.kind==='test'?'Épreuve':v.title}, ${v.sub}${open?`, ${st} étoile${st>1?'s':''} sur 3`:', fermé'}">${im('f_'+k,{n:1})}<i class="flaque"></i>${tablette(v,i,k,now,open,st)}</button>`}).join('')}
${Array.from({length:n},(_,i)=>`<div class="arb" style="left:${px(X0-G/2+i*G+58)};top:${py(Y+14)};width:${px(112)}">${im('a_buisson_'+NOW.saison)}</div>`).filter((_,i)=>i&&i%2===dec%2).join('')}
${vie?guirlande(W,n,G,X0):''}
${things.map(t=>`<button class="tch ${t.hide&&!found?'secret':''}" data-ch="${t.k}" style="left:${px(t.x)};top:${py(t.y)};width:${px(150)}" aria-label="${esc(CHOSE[t.k][1])}">${t.hide&&!found?`<span class="cache">${pic(o.lost[0])}</span>`:''}${im('t_'+t.k,{v:lit(t.k),n:neige(t.k)})}</button>`).join('')}
${people.map(({g,i,x,y})=>`<button class="hab" data-hab="${i}" style="left:${px(x)};top:${py(y)};width:${px(108*(g[1].s||1)**.2)}" aria-label="Parler à ${esc(g[0])}">${im('h_'+id+i)}</button>`).join('')}
${vie>1?[0,1,2].map(i=>`<div class="pas" style="top:${py(Y+112+i*7)};width:${px(100)};--w:-${i*13}s;--d:${34+i*9}s" aria-hidden="true">${im('h_pas'+i)}</div>`).join(''):''}
${vie>2?`<svg class="fil ban" viewBox="0 0 ${W} ${H}" aria-hidden="true">${Array.from({length:n},(_,i)=>{const x=X0-G/2+i*G+92;return`<g class="vent" stroke="#1f2a3a" stroke-width="2.200" stroke-linejoin="round"><path d="M${x-3} ${Y+18}V262h6V${Y+18}z" fill="#8a5a3c"/><path d="M${x+3} 268q18-4 36 1l-2 66 2 62q-9 5-18 2t-18 0z" fill="${['#d2473a','#3c6197','#e2ae48'][i%3]}"/><path d="M${x} 268h42" stroke-width="3.500"/><text x="${x+21}" y="306" font-size="25" text-anchor="middle" fill="#fbf4e2" stroke="none" lang="ja" font-weight="700">ま</text><text x="${x+21}" y="342" font-size="25" text-anchor="middle" fill="#fbf4e2" stroke="none" lang="ja" font-weight="700">つ</text><text x="${x+21}" y="378" font-size="25" text-anchor="middle" fill="#fbf4e2" stroke="none" lang="ja" font-weight="700">り</text></g>`}).join('')}</svg>`:''}
<div class="vcat" style="left:${px(292)};top:${py(Y+100)};width:${px(100)}">${catSvg()}</div></div></div>
${im('z_'+NOW.saison,{c:'avant'})}${FX()}
<header class="bar2"><a class="alt" href="#carte">Carte</a><div><span class="ja" lang="ja">${o.kana}</span><b>${s.s[0]}</b></div><span class="tot2">${dots(3)}<b>${a}/${b}</b></span></header>
<footer class="pied"><div class="vieb" aria-hidden="true">${[1,2,3,4].map(i=>`<i class="${vie>=i?'on':''}"></i>`).join('')}</div><p aria-live="polite" id="dit">${vie||done(lvs[0].id)?VIE[vie]:s.s[3]}</p><span class="sou ${found?'on':''}" title="Souvenir de Haru">${found?pic(o.lost[0]):'?'}<small>${found?'Souvenir trouvé':'Souvenir caché'}</small></span></footer></section>`;
  const sc=$('.sc'),mo=$('.monu'),fo=$('.fondv'),av=$('.avant'),bd=$('.bande');
  const mesure=()=>{if(!bd.isConnected)return removeEventListener('resize',mesure);bd.style.setProperty('--u',bd.clientHeight/H+'px')};mesure();addEventListener('resize',mesure);
  const par=()=>{const x=sc.scrollLeft,m=(sc.scrollWidth-sc.clientWidth)/2;STREETX[id]=x;mo.style.transform=`translate3d(calc(-50% + ${((x-m)*.42).toFixed(1)}px),-100%,0)`;fo.style.transform=`translate3d(${(x*.3).toFixed(1)}px,0,0)`;av.style.transform=`translate3d(${(-x*.35).toFixed(1)}px,0,0)`};
  const cible=lvs.includes(nx)?X0+lvs.indexOf(nx)*G:0,vers=(d,sm)=>setTimeout(()=>{if(sc.isConnected&&cible&&!document.body.classList.contains('trajet'))sc.scrollTo({left:cible/W*sc.scrollWidth-sc.clientWidth/2,behavior:sm&&!CALM()?'smooth':'auto'})},d);
  sc.scrollLeft=STREETX[id]??0;par();sc.addEventListener('scroll',()=>requestAnimationFrame(par),{passive:true});if(!STREETX[id])vers(700,1);
  sc.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&!e.ctrlKey){e.preventDefault();sc.scrollLeft+=e.deltaY}},{passive:false});glisse(sc);
  // entrer dans un bâtiment : on s'approche de la porte
  $$('[data-porte]').forEach(p=>p.onclick=()=>{fermeBulles();const R=p.getBoundingClientRect(),q=$('.rue2');if(CALM())return start(p.dataset.porte);q.style.transformOrigin=`${R.left+R.width/2}px ${R.top+R.height*.86}px`;q.classList.add('entre');setTimeout(()=>start(p.dataset.porte),420)});
  const told={};$$('[data-hab]').forEach(h=>h.onclick=()=>{const g=o.gens[+h.dataset.hab],i=told[h.dataset.hab]||0;told[h.dataset.hab]=i+1;fermeBulles();h.classList.remove('hop');void h.offsetWidth;h.classList.add('hop');const u=document.createElement('p');u.className='paro';u.innerHTML=`<b>${esc(g[0])}</b>${g[2][i%g[2].length].replace(/[ぁ-んァ-ヶー]{2,}/g,m=>`<span lang="ja" class="ja">${m}</span>`)}`;bd.append(u);u.style.left=h.style.left;u.style.top=h.style.top;u.style.marginTop=-h.offsetHeight-4+'px';cadre(u)});
  const sec=$('.tch.secret');if(sec)sec.addEventListener('click',()=>{if(!sec.classList.contains('ouvert')){sec.classList.add('ouvert');$('#dit').textContent='Quelque chose dépasse… Touche-le encore pour le prendre.';return}
    S.lost[id]=1;gagne(10);save();sec.classList.remove('secret','ouvert');$('.cache',sec)?.remove();fermeBulles();const d=dlg('souvenir');d.innerHTML=`<p class="soft">Souvenir de Haru, ${Object.keys(S.lost).length} sur ${STOPS.length}</p><div class="cadre">${pic(o.lost[0],'encre')}</div><h2>${o.lost[1]}</h2><p>${jp(o.lost[0],true)}, ${WBY[o.lost[0]].fr}</p><p>${o.lost[2]}</p><p class="soft">Il est rangé dans ton album, avec 10 pièces en prime.</p><button class="big" data-x>Le garder</button>`;d.showModal();const z=$('.sou');z.classList.add('on');z.innerHTML=pic(o.lost[0])+'<small>Souvenir trouvé</small>'});
  ville.vers=vers}
// Guirlande de lanternes tendue au-dessus de la rue
const guirlande=(W,n,G,X0)=>`<svg class="fil" viewBox="0 0 ${W} 600" aria-hidden="true"><path d="M${X0-G/2-60} 92${Array.from({length:n*2+1},()=>`q${G/4} 40 ${G/2} 0`).join('')}" fill="none" stroke="#1f2a3a" stroke-width="2.600"/>${Array.from({length:n*4+2},(_,i)=>{const x=X0-G/2-60+G/8+i*G/4,y=122+(i%2)*2,c=i%3===1?'#f6dfae':'#d9503f';return`<g class="lum" transform="translate(${x} ${y})" stroke="#1f2a3a" stroke-width="1.800"><path d="M-6-14H6v4H-6zM-6 15H6v4H-6z" fill="#4a3226"/><path class="pap" d="M-8-10H8q10 12 0 25H-8q-10-13 0-25z" fill="${c}"/><path d="M-11-4q11 3 22 0M-12.500 2q12.500 3 25 0M-11.500 9q11.500 3 23 0" fill="none" stroke-width="1"/><path d="M0 19v7" stroke="#c9382b" stroke-width="2.500"/></g>`}).join('')}</svg>`;
// Arrivée dans une ville : trajet si on change de ville, puis la rue
function arrive(id){const s=stopOf(id);if(!s||stageState(s.l.id,s.i)==='off')return void(location.hash='#carte');const from=S.loc.p;
  if(from!==id){S.loc={p:id,t:Date.now()};save();delete STREETX[id]}
  if(from===id||SET.train===false||CALM())return ville(id);
  document.body.classList.add('trajet');ville(id);voyage(from,id,()=>{const sc=$('.sc');if(sc){sc.dispatchEvent(new Event('scroll'));ville.vers?.(900,1)}})}
