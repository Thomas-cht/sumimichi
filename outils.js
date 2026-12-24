// Petits outils partagés par tous les écrans.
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
  if(clientsLeft()>2)L.push(`${clientsLeft()} clients attendent au salon de thé. Moi, je ne sais pas tenir un plateau.`);
  if(st.n>=2&&!S.stamps[day()])L.push(`${st.n} jours de suite. Une mission, et le tampon d’aujourd’hui est à toi.`);
  if(fragile().length>2)L.push(`${fragile().slice(0,3).join(', ')} te résistent encore. Je les ai mis à part dans l’album.`);
  if(KNOWN.has('ね')&&KNOWN.has('こ'))L.push('ねこ. C’est moi, et tu sais le lire.');
  if(S.loc.p&&!S.lost[S.loc.p])L.push(`Haru a laissé quelque chose à ${stopOf(S.loc.p).s[0]}. Je sais où, mais c’est toi qui cherches.`);
  L.push({nuit:'Il est tard. Un seul niveau, puis on éteint la lampe.',aube:'Le premier train est déjà parti. Le deuxième nous attend.',jour:go?`Le train s’arrête à ${LINES.find(l=>l.id===go.line).stages[go.stage][0]}. On descend ?`:'Toutes les gares sont à toi.',soir:'Les lanternes s’allument. Il reste du thé.'}[NOW.moment]);
  L.push({hiver:'Il neige sur les rails. Je garde la place près de la lampe.',printemps:'Un pétale est tombé dans l’encrier. Je n’y suis pour rien.',ete:'Trop chaud pour bouger. Trace, je te regarde.',automne:'J’ai couru après une feuille d’érable. Elle a gagné.'}[NOW.saison]);
  return L[(Date.now()/36e5|0)%L.length]}
const tick_=on=>`<svg class="tk ${on?'on':''}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7 12.5l3.5 3.5L17 9"/></svg>`;
const questList=()=>`<ul class="quests">${quests().map(q=>`<li class="${q.done?'ok':''}">${tick_(q.done)}<span>${q.txt}<small>${q.done?'Fait':`${q.n} sur ${q.g}`}</small></span>${q.done?'':`<button class="mini" data-q="${q.k}">${q.go}</button>`}</li>`).join('')}</ul>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b)goQuest(b.dataset.q)});
// Lance l'exercice qui fait avancer la mission, et rien d'autre
async function goQuest(k){refresh();const v=upNext(),n=signs().length,go=(id,q)=>run(newRun(id,q));
  if(k==='cl'||k==='rev')return servir();
  if(k==='gm')return void(location.hash='#fete');
  if(k==='wd'&&vocOf().length>4)return go('wd',buildWords());
  if(n>=5){if(k==='fix')return go('drill',buildDrill(weakest(4)));if(k==='tr')return go('tr',buildTrace());if(k==='rd')return go('rd',buildRead());
    if(k==='ear'){MUTE=false;await voiceReady();return go('ear',buildEar())}}
  if(v)k==='et'&&enCours(v.id)?start(v.id):allerA(v.line+v.stage)}
function petCat(){const c=$('#cat .cat'),b=$('.bub');if(!c)return;c.classList.remove('joy');void c.getBoundingClientRect();c.classList.add('joy');b.textContent=['Rrrr…','にゃあ. En japonais, je dis « nyaa ».','Derrière l’oreille. Voilà.','Attention, j’ai encore de l’encre sur les pattes.'][Math.random()*4|0]}
const lvCards=(vs,nx)=>vs.map(v=>`<button class="lv ${v.kind==='test'?'test':''} ${nx===v?'now':''}" data-lv="${v.id}" ${isOpen(v)?'':'disabled'}><span class="ja" lang="ja">${v.label}</span><b>${v.kind==='test'?'Épreuve':v.title}</b><small>${enCours(v.id)?`Étape ${partNo(v.id)}`:v.kind==='test'?'Tout mélangé':v.sub}${isOpen(v)?'':' · fermé'}</small>${isOpen(v)?dots(stars(v.id)):''}</button>`).join('');
// Fenêtre posée sur la page
function dlg(c=''){const d=document.createElement('dialog');d.className=c;document.body.append(d);d.onclose=()=>{hush();d.remove()};d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x],a[href^="#"],[data-lv]'))d.close()});return d}
document.addEventListener('click',e=>{const b=e.target.closest('[data-lv]');if(b&&!b.disabled)start(b.dataset.lv)});

