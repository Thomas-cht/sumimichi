// Les écrans : ligne, album, réglages, et le passage de l’un à l’autre.
function lineView(id){const l=LINES.find(x=>x.id===id);if(!l)return home();const nx=nextOf(id);
  app.innerHTML=`<div class="wrap" style="--c:var(--l${l.id})"><a href="#carte">Retour à la carte</a><h1 style="margin-top:14px">${l.name}</h1><p class="soft" style="margin-top:8px">${l.sub}. ${l.what}.${id==='h'||id==='k'?' Tu connais déjà une étape ? Passe directement son épreuve.':''}</p>
${l.stages.map((s,i)=>{const vs=inLine(id).filter(v=>v.stage===i),end=done(vs.at(-1).id),open=vs.some(isOpen);
  return`<section><div class="sign"><div class="nm"><span class="ja" lang="ja">${s[1]}</span><h2>${s[0]}</h2></div><div class="bd"><span>${l.stages[i-1]?.[0]||''}</span><i></i><span>${l.stages[i+1]?.[0]||''}</span></div></div>
${open||end?`<p class="tale">${s[3]}${end?' '+s[4]:''}</p>`:vs[0].req&&!done(vs[0].req)?`<p class="soft" style="padding-top:12px">S’ouvre après ${reqName(vs[0].req)}.</p>`:''}
<div class="lvs">${lvCards(vs,nx)}</div></section>`}).join('')}</div>`;
  const now=$('.lv.now');if(now&&nx!==inLine(id)[0])now.scrollIntoView({block:'center'})}

// ---------- album : plaquettes, imagier, souvenirs ----------
let tab='h';
const tilt=k=>((k.charCodeAt(0)*37+(k.charCodeAt(1)||0))%7-3)*.55;
const ema=(k,n,o={})=>`<button class="ema ${o.un?'un':''} ${o.flag?'flag':''}" ${o.word?`data-w="${k}"`:`data-k="${k}"`} style="--q:${tilt(k)}deg;--e:${(tilt(k)+2).toFixed(1)}s" aria-label="${o.r}, ${o.un?'pas encore appris':n+' étoiles sur 5'}${o.flag?', à retravailler':''}"><span class="pl"><span class="ja" lang="ja">${k}</span><small>${o.r}</small>${o.un?'':`<span class="stars" style="--n:${n};--m:5"></span>`}</span></button>`;
function album(){
  const kana=tab==='h'||tab==='k',known=new Set(signs()),[a,b]=kana?rowsOf(tab):[[],[]],bad=kana?fragile(tab).slice(0,10):[],fl=new Set(bad),one=([k,r])=>ema(k,star5(k),{r,un:!known.has(k),flag:fl.has(k)});
  const got=WORDS.filter(w=>S.sk['m'+w.k]&&!PIC[w.k]),drawn=VOC.filter(w=>S.pic[w.k]),soon=VOC.filter(w=>!S.pic[w.k]&&[...w.k].every(c=>KNOWN.has(c))).slice(0,6),all=[...a,...b].filter(r=>r[0]!=='tt').flatMap(r=>r[2]),have=all.filter(x=>known.has(x[0])),sum=have.reduce((s,x)=>s+star5(x[0]),0),lost=Object.keys(S.lost).length;
  const sub={h:`${have.length} signe${have.length>1?'s':''} sur ${all.length}, ${sum} étoile${sum>1?'s':''}`,m:`${drawn.length} dessin${drawn.length>1?'s':''} sur ${VOC.length}`,s:`${lost} souvenir${lost>1?'s':''} de Haru sur ${STOPS.length}`};sub.k=sub.h;
  app.innerHTML=`<section class="wall"><header class="scene">${shrine()}${FX()}<div class="ttl"><h1>L’album</h1><p>${sub[tab]}</p></div></header>${kana?edge('l',7)+edge('r',7):''}
<div class="wrap"><div class="tabs">${[['h','Hiragana'],['k','Katakana'],['m','Imagier'],['s','Souvenirs']].map(([i,n])=>`<button data-tab="${i}" aria-pressed="${tab===i}">${n}</button>`).join('')}</div>
${bad.length?`<section class="rack first"><div class="rt"><h2>À retravailler en priorité</h2><button class="big" id="drill">M’entraîner sur ces signes</button></div><div class="hang">${bad.slice(0,5).map(k=>ema(k,star5(k),{r:rom(k),flag:1})).join('')}</div></section>`:have.length&&kana?'<p class="note">Aucun signe fragile en ce moment. Les prochaines erreurs apparaîtront ici.</p>':''}
${tab==='m'?`<div class="imagier">${drawn.map(w=>`<button class="vig" data-w="${w.k}" aria-label="${w.k}, ${esc(w.fr)}">${pic(w.k)}<span class="ja" lang="ja">${w.k}</span><small>${esc(w.fr)}</small>${starStrip(word5(w),5)}</button>`).join('')}${soon.map(w=>`<div class="vig un"><b>?</b><span class="ja" lang="ja">${w.k}</span><small>Tu sais déjà le lire</small></div>`).join('')}</div>${soon.length?'<p><button class="big" data-q="wd">Faire apparaître des dessins</button></p>':drawn.length?'':'<p class="note">Les premiers dessins arrivent avec les premiers petits mots, dès la rangée des voyelles.</p>'}${got.length?`<section class="rack"><h2>Les mots de la ligne « Les mots »</h2><div class="hang wide">${got.map(w=>ema(w.k,word5(w),{r:esc(w.fr),word:1})).join('')}</div></section>`:''}`
  :tab==='s'?`<p class="note">Un objet de Haru est caché dans chaque ville. Rien ne t’oblige à les chercher : ils t’attendent, et tu peux revenir quand tu veux.</p><div class="vitrine">${STOPS.map(s=>{const L=TOWN[s.id].lost;return S.lost[s.id]?`<button class="vig" data-s="${s.id}">${pic(L[0])}<span class="ja" lang="ja">${L[0]}</span><b>${L[1]}</b><small>${s.s[0]}</small></button>`:`<div class="vig un"><b>?</b><small>${stageState(s.l.id,s.i)==='off'?'Une ville pas encore ouverte':'Caché à '+s.s[0]}</small></div>`}).join('')}</div>`
  :[...a,...b.filter(r=>r[0]!=='tt')].map(r=>`<section class="rack"><h2>${r[1]}</h2><div class="hang ${r[2].length>5?'six':''}">${r[2].map(one).join('')}</div></section>`).join('')}
${kana?'<p class="soft">Cinq étoiles, cinq preuves : lire le signe, l’écrire, le réussir quatre fois, puis le réussir deux autres jours. Trois étoiles sont possibles dès aujourd’hui, et une étoile gagnée ne se perd jamais.</p>':''}</div></section>`;
  $$('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;album()});$$('[data-k]').forEach(b=>b.onclick=()=>sheet(b.dataset.k));$$('[data-w]').forEach(b=>b.onclick=()=>speak(WBY[b.dataset.w].say));
  $$('[data-s]').forEach(b=>b.onclick=()=>{const L=TOWN[b.dataset.s].lost,d=dlg('souvenir');d.innerHTML=`<div class="cadre">${pic(L[0],'encre')}</div><h2>${L[1]}</h2><p>${jp(L[0],true)}, ${WBY[L[0]].fr}</p><p>${L[2]}</p><div class="row mid"><button class="alt" data-ville="${b.dataset.s}">Retourner à ${stopOf(b.dataset.s).s[0]}</button><button class="big" data-x>Fermer</button></div>`;d.showModal()});
  $('#drill')?.addEventListener('click',()=>run(newRun('drill',buildDrill(bad.slice(0,5)))))}
function sheet(k){const d=dlg('fiche'),known=signs().includes(k),c=S.sk['k'+k]||NIL;
  const draw=mode=>{d.innerHTML=`<div class="in"><div class="row"><span class="ja big1" lang="ja">${k}</span><span class="rom">${INFO[k].r}</span>${sbtn(k,'s')}</div>${known||starOf('k'+k)?`<ul class="preuves">${PROOF.map(p=>`<li class="${p[1](c)?'ok':''}">${tick_(p[1](c))}<span>${p[0]}</span></li>`).join('')}</ul>`:'<p class="soft">Pas encore appris.</p>'}${TIP[k]?`<p>${TIP[k]}</p>`:''}<div class="washi"><div id="tb"></div></div><div class="row mid"><button class="alt" id="dm">Voir le tracé</button><button class="alt" id="md">${mode==='guide'?'De mémoire':'Avec modèle'}</button><button class="big" data-x>Fermer</button></div></div>`;
    let i=0,box;const step=()=>{box=traceBox($('#tb',d),k[i],{mode,s:strictOf(k),onInk:AMB.brush},r=>{i++;if(i<k.length)step();else $('.tip',d).textContent=`${r.alike?`Cela ressemble plutôt à ${r.alike}. `:''}Précision : ${r.score} %`})};step();
    $('#dm',d).onclick=()=>box.demo();$('#md',d).onclick=()=>draw(mode==='guide'?'mem':'guide')};
  d.showModal();draw('guide')}

function settings(){app.innerHTML=`<div class="wrap"><h1>Réglages</h1><div class="set">
<label>Exercices avec le son<input type="checkbox" id="s-voice" ${SET.voice?'checked':''}></label>
<label>Toujours afficher le romaji<input type="checkbox" id="s-rom" ${SET.romaji?'checked':''}></label>
<label>Vitesse de la voix<input type="range" id="s-rate" min=".6" max="1.1" step=".05" value="${SET.rate}"></label>
<label>Sons d’ambiance<input type="checkbox" id="s-amb" ${SET.amb?'checked':''}></label>
<fieldset><legend>Temps par jour</legend><div class="seg quatre">${[5,10,20,30].map(m=>`<label><input type="radio" name="pace" value="${m}" ${(S.pace.m||20)===m?'checked':''}><span>${m} min</span></label>`).join('')}</div><p class="soft">Les niveaux trop longs pour ton temps sont coupés en étapes. Rien n’est sauté : tu reprends exactement où tu t’es arrêté.</p></fieldset>
<fieldset><legend>Exigence du tracé</legend><div class="seg">${['Souple','Normale','Stricte'].map((n,i)=>`<label><input type="radio" name="strict" id="s-st${i}" value="${i}" ${SET.strict===i?'checked':''}><span>${n}</span></label>`).join('')}</div><p class="soft">Souple convient au doigt sur un téléphone. Normale demande un peu plus de soin. Stricte vise une belle écriture. Le 100 % est possible dans les trois.</p></fieldset>
<label>Voyage en train entre deux villes<input type="checkbox" id="s-train" ${SET.train!==false?'checked':''}></label>
<label>Nom du chat<input type="text" id="s-cat" maxlength="14" value="${esc(catName())}"></label></div>
<div class="row" style="margin-top:20px"><button class="alt" id="s-try">Tester la voix</button><span class="soft">${VOICE?'Voix japonaise de ton appareil.':TTS?'Voix de Claude, faute de voix japonaise sur cet appareil.':'Aucune voix japonaise trouvée : les exercices d’écoute deviennent des exercices de lecture.'}</span></div>
<h2 style="margin:34px 0 8px">Sauvegarde</h2><p id="sync">${syncText()}</p><div id="nuage" class="nuage">${nuageHtml()}</div><div class="row" style="margin-top:12px"><button class="alt" id="s-exp">Exporter ma progression</button><button class="alt" id="s-imp">Importer</button></div>
<h2 style="margin:34px 0 8px">Micro</h2><p>${micOff?'La reconnaissance vocale n’est pas disponible ici. Tu répètes à voix haute et tu t’évalues toi-même. Pour l’essayer, ouvre cette page dans Chrome.':'Dans les exercices oraux, l’appli peut écouter ta prononciation. C’est expérimental et cela ne compte jamais dans ta note.'}</p>
<h2 style="margin:34px 0 8px">Crédits</h2><p>Tracés des kana : <a href="https://kanjivg.tagaini.net">KanjiVG</a>, © Ulrich Apel, licence <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>, extraits du fichier d’origine.</p></div>`;
  const u=()=>{SET.voice=$('#s-voice').checked;SET.romaji=$('#s-rom').checked;SET.rate=+$('#s-rate').value;SET.train=$('#s-train').checked;SET.strict=+($('[name=strict]:checked')?.value??1);keep('sm-set',SET);if(SET.amb!==$('#s-amb').checked)toggleAmb();const m=+$('[name=pace]:checked')?.value;if(m&&m!==S.pace.m)reglerTemps(m);const n=$('#s-cat').value.trim().slice(0,14);if(n&&n!==catName()){S.cat={n,t:Date.now()};save()}};$$('.set input').forEach(e=>e.onchange=u);$('#s-try').onclick=()=>{u();speak('こんにちは')};$('#s-exp').onclick=exporter;$('#s-imp').onclick=importer}

// ---------- combien de temps par jour ? ----------
function reglerTemps(m){S.pace={m,t:Date.now()};if(!Object.keys(S.log[day()]||{}).length)delete S.quest[day()];save()}
function choisirTemps(){if($('dialog'))return;const d=dlg('choix'),I={5:'おちゃ',10:'でんしゃ',20:'えんぴつ',30:'つき'};
  d.innerHTML=`<h2>Combien de temps par jour ?</h2><p>Les niveaux trop longs seront coupés en étapes. Rien n’est sauté, tu avances seulement à ton rythme.</p><div class="temps4">${[5,10,20,30].map(m=>`<button data-m="${m}">${pic(I[m])}<b>${m} minutes</b><small>${PACE[m].n}</small></button>`).join('')}</div><p class="soft">Tu peux changer quand tu veux dans les réglages.</p>${window.claude?.use?'':'<button class="alt" id="deja">J’ai déjà une progression</button><p class="tip dit" aria-live="polite"></p>'}`;
  $$('[data-m]',d).forEach(b=>b.onclick=()=>{reglerTemps(+b.dataset.m);d.close();route()});const j=$('#deja',d);if(j)j.onclick=()=>{if(NUAGE.possible)return NUAGE.entrer();d.close();importer()};d.showModal()}
// On attend un instant la sauvegarde en ligne : le choix a peut-être déjà été fait sur un autre appareil
const demanderTemps=()=>setTimeout(()=>{if(!S.pace.m&&!RUN&&$('.home')&&!$('.voyage'))choisirTemps()},sync==='wait'?2200:350);
function toggleAmb(){SET.amb=!SET.amb;keep('sm-set',SET);SET.amb?AMB.start():AMB.stop();ambBtn()}
function ambBtn(){const b=$('#amb');b.setAttribute('aria-pressed',SET.amb);b.title=SET.amb?'Couper les sons d’ambiance':'Allumer les sons d’ambiance'}
$('#amb').onclick=toggleAmb;ambBtn();
function route(){RUN=null;hush();TRIP++;$$('.voyage').forEach(x=>x.remove());document.body.classList.remove('trajet');setNow();setDesk(false);keys=null;refresh();$$('dialog').forEach(d=>d.close());const h=location.hash.slice(1)||'carte',[p,x]=h.split('-');
  $$('nav a').forEach(a=>{const on=a.hash.slice(1)===(/^(ligne|ville|fete)/.test(p)?'carte':p);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  const v={album,reviser:salon,reglages:settings,fete}[p];document.body.className=p==='ligne'?'':p==='ville'&&stopOf(x)?'ville':v?p:'carte';AMB.set({reviser:'salon',fete:'fete'}[p]||'air');scrollTo(0,0);
  if(p==='ligne')return lineView(x);if(p==='ville'&&stopOf(x))return arrive(x);(v||home)();if(!v)demanderTemps()}
addEventListener('hashchange',()=>{MAPX=null;route()});route();
{const r=read('sm-run');if(r&&!r.pt)keep('sm-run',null);else if(r&&r.i>0&&Date.now()-(read('sm-at')||0)<45e3)run(r);setInterval(()=>{if(RUN&&!document.hidden)keep('sm-at',Date.now())},5000)}
connect(()=>{if(S.pace.m)$('dialog.choix')?.close();if(!RUN&&!$('.end')&&!$('dialog')&&!$('.voyage')&&!$('.sert'))route();else refresh()});
