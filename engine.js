// Règles du jeu : romaji, niveaux, mémoire espacée, sauvegarde, voix, fabrication des exercices.
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=a=>[...new Set(a)], day=(d=new Date())=>Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);

// ---------- romaji ----------
const toHira=s=>s.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)), toKata=s=>s.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+0x60));
const ROM={};
for(const r of[...HIRA_ROWS,...HIRA_EXTRA])if(r[0]!=='tt')for(const[k,v]of r[2])ROM[k]=v;
for(const[k,v]of Object.entries({き:'ky',ぎ:'gy',し:'sh',じ:'j',ち:'ch',に:'ny',ひ:'hy',び:'by',ぴ:'py',み:'my',り:'ry'}))for(const[y,w]of[['ゃ','a'],['ゅ','u'],['ょ','o']])ROM[k+y]=v+w;
Object.assign(ROM,{ふぁ:'fa',ふぃ:'fi',てぃ:'ti',でぃ:'di',しぇ:'she',ちぇ:'che'});
const MORA=/[っッ]?[ぁ-んァ-ヶ][ゃゅょぁぃぅぇぉャュョァィゥェォ]?ー?/g;
function moraRom(m){let h=toHira(m),pre='',long='';if(h[0]==='っ'){h=h.slice(1);pre='x'}if(h.endsWith('ー')){h=h.slice(0,-1);long='x'}
  let r=ROM[h]||'';if(pre)r=(r.startsWith('ch')?'t':r[0]||'')+r;return long?r+r.slice(-1):r}
// Un mot isolé は, を, へ est une particule : wa, o, e
const PART={は:'wa',へ:'e',を:'o'};
const romaji=s=>s.split(' ').map(w=>w.split('|').map(x=>PART[x]||(x.match(MORA)||[]).map(moraRom).join('')).join('')).join(' ');
const plain=s=>s.replace(/\|/g,'');

// ---------- niveaux ----------
const rowsOf=l=>l==='h'?[HIRA_ROWS,HIRA_EXTRA]:[KATA_ROWS,KATA_EXTRA];
const TIP={},INFO={};// INFO[kana]={r,line,row}
const LV=[],BY={};
const add=o=>{if(BY[o.id])throw Error('identifiant en double : '+o.id);LV.push(o);BY[o.id]=o};
for(const L of LINES){
  if(L.id==='h'||L.id==='k'){
    const[a,b]=rowsOf(L.id);const all=[...a,...b];
    for(const r of all)for(const[k,v,t]of r[2]){INFO[k]={r:v,line:L.id,row:r[0]};if(t)TIP[k]=t}
    let n=0;L.stages.forEach((s,si)=>{
      for(let q=0;q<s[2];q++){const r=all[n++],base={line:L.id,stage:si,row:r,label:r[2][0][0]};
        if(a.includes(r)){add({...base,id:`${L.id}-r${r[0]}1`,kind:'kanaA',title:r[1],sub:'Découvrir'});add({...base,id:`${L.id}-r${r[0]}2`,kind:'kanaB',label:r[2][1][0],title:r[1],sub:'Mélanger'})}
        else add({...base,id:`${L.id}-${r[0]}`,kind:'kanaX',title:r[1],sub:'Découvrir'})}
      add({id:`${L.id}-t${si+1}`,line:L.id,stage:si,kind:'test',label:'試',title:'Épreuve',sub:'Tout mélangé'})})
  }else{
    let n=0;L.stages.forEach((s,si)=>{
      for(let q=0;q<s[2];q++){const i=n++,src=L.id==='m'?WORD_SETS[i]:L.id==='p'?PHRASES[i]:TRAVEL[i],req=L.id==='m'?src[1]:L.req,label=L.id==='m'?src[2][0][0][0]:L.id==='p'?PHRASES[i][1][0]:TRAVEL[i][2][0][0][0];
        const S=L.id==='m'?['Découvrir','Écrire']:L.id==='p'?['Comprendre','Écrire']:['Écouter et répéter','La scène'];
        [1,2].forEach(x=>add({id:`${L.id}-${i+1}${'ab'[x-1]}`,line:L.id,stage:si,kind:L.id+x,set:i,label,title:src[0],sub:S[x-1],req}))}
      add({id:`${L.id}-t${si+1}`,line:L.id,stage:si,kind:'test',label:'試',title:'Épreuve',sub:'Tout mélangé'})})
  }}
const inLine=l=>LV.filter(v=>v.line===l);

// ---------- état et sauvegarde ----------
const DEV=(()=>{try{let d=localStorage.getItem('sm-dev');if(!d)localStorage.setItem('sm-dev',d=Math.random().toString(36).slice(2,8));return d}catch{return'x'}})();
// sk = réussites par signe (étoiles), coin = pièces gagnées par appareil, own/put = objets achetés/posés, gift = cadeaux ouverts, lost = souvenirs trouvés, rec = records, pic = imagier, loc = ville où l'on est
const blank=()=>({levels:{},cards:{},days:{},log:{},stamps:{},quest:{},cat:{n:'',t:0},sk:{},coin:{},own:{},put:{},gift:{},lost:{},rec:{},pic:{},loc:{p:'',t:0},part:{},pace:{m:0,t:0}});
let S=blank(), SET={voice:true,romaji:false,rate:.85,strict:1,amb:false,train:true}, sync='local';
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}, keep=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
Object.assign(S,read('sm-state')||{});Object.assign(SET,read('sm-set')||{});
// première ouverture de la version 2 : les jours déjà étudiés gardent leur tampon
const backfill=()=>{if(!Object.keys(S.stamps).length)for(const[d,v]of Object.entries(S.days))if(+d<day()&&Object.values(v).reduce((a,b)=>a+b,0)>=180)S.stamps[d]=1};
const canon=o=>o&&typeof o==='object'?'{'+Object.keys(o).sort().map(k=>JSON.stringify(k)+':'+canon(o[k])).join()+'}':JSON.stringify(o)??'null';
const num=v=>Number.isFinite(+v)?+v:0;
function merge(a,b={}){// réunit deux appareils : meilleure note, carte la plus récente, temps par appareil
  const o=blank();
  for(const src of[a,b]){
    for(const[k,v]of Object.entries(src.stamps||{}))if(+k>19e3)o.stamps[k]=Math.max(o.stamps[k]||0,Math.min(2,num(v)));
    for(const[k,v]of Object.entries(src.quest||{}))if(+k>=day()-1&&Array.isArray(v?.l)&&(!o.quest[k]||num(v.t)<o.quest[k].t))o.quest[k]={t:num(v.t),l:v.l.map(String).filter(x=>QUEST[x.split(':')[0]])};
    for(const[k,v]of Object.entries(src.sk||{}))if((k[0]==='k'?INFO:WBY)[k.slice(1)]){const c=o.sk[k]||={r:0,w:0,j:[]};c.r=Math.max(c.r,num(v.r));c.w=Math.max(c.w,num(v.w));c.j=uniq([...c.j,...(Array.isArray(v.j)?v.j:[]).map(num)]).sort((x,y)=>x-y).slice(0,3)}
    for(const f of['coin','rec'])for(const[k,v]of Object.entries(src[f]||{}))o[f][k]=Math.max(o[f][k]||0,num(v));
    for(const f of['own','gift','lost','pic'])for(const k of Object.keys(src[f]||{}))o[f][k]=1;
    for(const[k,v]of Object.entries(src.put||{}))if(Array.isArray(v)&&(!o.put[k]||num(v[1])>o.put[k][1]))o.put[k]=[v[0]?1:0,num(v[1])];
    if(num(src.loc?.t)>o.loc.t)o.loc={p:String(src.loc.p||''),t:num(src.loc.t)};
    if(num(src.pace?.t)>o.pace.t&&PACE[src.pace.m])o.pace={m:+src.pace.m,t:num(src.pace.t)};
    for(const[k,v]of Object.entries(src.part||{}))if(BY[k]&&num(v?.t)>num(o.part[k]?.t))o.part[k]=v;
    if(num(src.cat?.t)>o.cat.t)o.cat={n:String(src.cat.n||'').slice(0,14),t:num(src.cat.t)};
    for(const[k,v]of Object.entries(src.log||{}))if(+k>=day()-14){const c=o.log[k]||={};for(const[d,m]of Object.entries(v)){const e=c[d]||={};for(const[x,n]of Object.entries(m))e[x]=Math.max(e[x]||0,num(n))}}
    for(const[k,v]of Object.entries(src.levels||{}))if(BY[k]){const c=o.levels[k]||{s:0,v:0};o.levels[k]={s:Math.max(c.s,num(v.s)),v:Math.max(c.v,num(v.v))}}
    for(const[k,v]of Object.entries(src.cards||{})){const c=o.cards[k];if(!c||num(v.t)>c.t)o.cards[k]={b:num(v.b),d:num(v.d),t:num(v.t),x:num(v.x)}}
    for(const[k,v]of Object.entries(src.days||{}))if(+k>day()-60){const c=o.days[k]||={};for(const[d,s]of Object.entries(v))c[d]=Math.max(c[d]||0,num(s))}}
  return o}
// première ouverture de la version 3 : les cartes déjà apprises deviennent des étoiles
function seed(){for(const[id,c]of Object.entries(S.cards)){const t=id[0],k=id.slice(1),key='rw'.includes(t)&&INFO[k]?'k'+k:'me'.includes(t)&&WBY[k]?'m'+k:'';if(!key||S.sk[key])continue;
  const[a,b]=key[0]==='k'?['r','w']:['m','e'],r=S.cards[a+k],w=S.cards[b+k],top=Math.max(r?.b||0,w?.b||0),d=day(new Date(Math.max(r?.t||0,w?.t||0)||Date.now()));
  S.sk[key]={r:r?Math.max(1,r.b):0,w:w?Math.max(1,w.b):0,j:Array.from({length:Math.max(1,Math.min(3,top))},(_,i)=>d-i).reverse()}}}
// ---------- le temps que l'on veut passer chaque jour ----------
// e = durée visée d'une étape (secondes), cl = clients par jour (au moins, au plus), g = longueur des missions, d = premières missions (tracer, lire)
const PACE={5:{e:130,cl:[1,3],g:4,d:[3,4],n:'Une tasse de thé'},10:{e:240,cl:[2,4],g:6,d:[4,7],n:'Un trajet de métro'},20:{e:520,cl:[3,6],g:8,d:[5,10],n:'Une page d’écriture'},30:{e:1e9,cl:[4,8],g:10,et:2,d:[5,10],n:'Une soirée tranquille'}};
const pace=()=>PACE[S.pace.m]||PACE[20];
let ref=null,remote=null,busy=false,timer=0,arret=null;
function save(){keep('sm-state',S);push()}
function push(vite){if(!ref||remote===null)return;clearTimeout(timer);timer=setTimeout(async()=>{
  if(busy)return push();const c=canon(S);if(c===remote)return;busy=true;
  try{await ref.set(JSON.parse(JSON.stringify(S)));remote=c;setSync('ok')}catch(e){setSync('err');if(e?.code==='unavailable'||e?.code==='resource_exhausted')setTimeout(push,8000+Math.random()*4000)}busy=false},vite===true?0:900)}
// on quitte la page : ce qui attend part tout de suite, pour le retrouver sur l'autre appareil
document.addEventListener('visibilitychange',()=>{if(document.hidden)push(true)});
function setSync(s){sync=s;const e=$('#sync');if(e)e.textContent=syncText()}
const syncText=()=>({local:'Progression enregistrée sur cet appareil seulement.',wait:'Connexion à ta sauvegarde…',ok:'Progression synchronisée entre tes appareils.',err:'Synchronisation interrompue. Ta progression reste enregistrée sur cet appareil.'})[sync];
// Suit une sauvegarde en ligne : on réunit ce qui arrive avec l'appareil, puis on renvoie le tout
function suivre(doc,onChange){lacher();const slow=setTimeout(()=>setSync('err'),10000);ref=doc;setSync('wait');
  const a=ref.onSnapshot(s=>{if(ref!==doc||s.metadata.hasPendingWrites)return;const d=s.exists?s.data():{},before=canon(S);S=merge(S,d);backfill();seed();keep('sm-state',S);
      if(!s.metadata.fromCache){clearTimeout(slow);remote=s.exists?canon(d):'';setSync('ok');if(canon(S)!==remote)push()}
      if(canon(S)!==before)onChange()},()=>{clearTimeout(slow);if(ref===doc){ref=null;setSync('err')}});arret=()=>{clearTimeout(slow);if(typeof a==='function')a()}}
function lacher(){arret?.();clearTimeout(timer);arret=ref=remote=null;setSync('local')}
async function connect(onChange){
  if(!window.claude?.use)return NUAGE.ecoute(doc=>doc?suivre(doc,onChange):lacher());setSync('wait');
  try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);const id=await user?.id();if(!db||!id)return setSync('local');
    suivre(db.doc(`data/users/${id}/progress`),onChange)
  }catch{setSync('local')}}

const stars=id=>S.levels[id]?.s||0, done=id=>stars(id)>0;
function isOpen(v){const l=inLine(v.line),i=l.indexOf(v);
  const need=v.req||(v.kind==='test'?l.filter(x=>x.stage===v.stage).at(-2)?.req:null);if(need&&!done(need))return false;
  if(i===0)return true;const first=l.find(x=>x.stage===v.stage);
  if(v.kind==='test'&&(v.line==='h'||v.line==='k'))return first===l[0]||done(l[l.indexOf(first)-1].id);
  return done(l[i-1].id)}
const nextOf=l=>inLine(l).find(v=>!done(v.id)&&isOpen(v)&&!(v.kind==='test'&&inLine(l).some(x=>x.stage===v.stage&&x.kind!=='test'&&!done(x.id))))||null;
// Signes déjà appris : niveaux réussis, ou étape validée par son épreuve
function learned(line){const out=[];for(const v of LV){if(!v.row||(line&&v.line!==line)||v.kind==='kanaB')continue;if(done(v.id)||done(`${v.line}-t${v.stage+1}`))out.push(...v.row[2].map(x=>x[0]));
  else out.push(...v.row[2].map(x=>x[0]).filter(k=>S.sk['k'+k]?.r&&S.sk['k'+k]?.w))}return out}// un signe déjà lu et déjà écrit compte aussi, même si son niveau n'est pas fini
let KNOWN=new Set();
function refresh(){KNOWN=new Set(learned().join(''));if([...KNOWN].length&&KNOWN.has('ガ'))KNOWN.add('ー')}

// ---------- mémoire espacée ----------
const GAP=[0,1,3,7,16,35,90];
function grade(id,ok,drill){const t=day(),c=S.cards[id]||{b:0,d:t,x:0,t:0};
  if(ok&&drill&&c.b===0&&t<c.d)return void(S.cards[id]={b:1,d:t+1,x:c.x,t:Date.now()});// un signe retombé à zéro se rattrape dès l'entraînement
  if(!ok)S.cards[id]={b:Math.max(0,c.b-2),d:t+1,x:c.x+1,t:Date.now()};
  else if(t>=c.d){const b=Math.min(6,c.b+1);S.cards[id]={b,d:t+GAP[b],x:c.x,t:Date.now()}}}
const due=(t=day())=>Object.keys(S.cards).filter(k=>S.cards[k].d<=t&&cardOf(k)).sort((a,b)=>S.cards[a].d-S.cards[b].d||S.cards[a].b-S.cards[b].b);
const mastery=k=>{const r=S.cards['r'+k],w=S.cards['w'+k];return r||w?((r?.b||0)+(w?w.b:r.b))/12:0};
// Étoiles : cinq preuves, une étoile chacune. Une étoile gagnée ne se perd jamais.
const PROOF=[['Lu une fois',c=>c.r>0],['Écrit une fois',c=>c.w>0],['Quatre réussites en tout',c=>c.r+c.w>=4],['Réussi un deuxième jour',c=>c.j.length>1],['Réussi un troisième jour',c=>c.j.length>2]];
const NIL={r:0,w:0,j:[]}, starOf=key=>PROOF.filter(p=>p[1](S.sk[key]||NIL)).length;
const star5=k=>starOf('k'+k), word5=w=>starOf('m'+w.k);
let onStar=()=>{};// rempli par app.js
function win(id){const t=id[0],k=id.slice(1),key='rw'.includes(t)&&INFO[k]?'k'+k:'me'.includes(t)&&WBY[k]?'m'+k:'';if(!key)return;
  const c=S.sk[key]||={r:0,w:0,j:[]},was=starOf(key),f=t==='r'||t==='m'?'r':'w',d=day();if(c[f]<9)c[f]++;if(c.j.length<3&&!c.j.includes(d))c.j.push(d);const n=starOf(key);if(n>was)onStar(key,n,n-was)}
const signs=l=>learned(l).filter(k=>INFO[k].row!=='tt');
const isDue=k=>['r'+k,'w'+k].some(c=>S.cards[c]&&S.cards[c].d<=day());
const errs=k=>(S.cards['r'+k]?.x||0)+(S.cards['w'+k]?.x||0);
// À retravailler : signes ratés dernièrement, pas encore rattrapés
const shaky=k=>['r','w'].some(t=>{const c=S.cards[t+k];return c&&c.x>0&&(c.b===0||c.x>2&&c.b===1)});
const fragile=l=>signs(l).filter(shaky).sort((a,b)=>star5(a)-star5(b)||errs(b)-errs(a));
const weakest=n=>uniq([...fragile(),...signs().sort((a,b)=>star5(a)-star5(b)||errs(b)-errs(a))]).slice(0,n);
const WORDS=WORD_SETS.flatMap((s,i)=>s[2].map(w=>({k:w[0],fr:w[1],say:w[2]||w[0],set:i}))), WBY=Object.fromEntries([...VOC,...WORDS].map(w=>[w.k,w]));
backfill();seed();
const phr=(l,i,j)=>{const p=(l==='p'?PHRASES[i][3]:TRAVEL[i][2])[j];return p&&{id:`${l}${i}.${j}`,jp:p[0],fr:p[1],say:p[2],l,i}};
const phrs=(l,i)=>(l==='p'?PHRASES[i][3]:TRAVEL[i][2]).map((_,j)=>phr(l,i,j));
function cardOf(id){const t=id[0],r=id.slice(1);if(t==='r'||t==='w')return INFO[r]&&{t,k:r};if(t==='m'||t==='e')return WBY[r]&&{t,w:WBY[r]};
  if(t==='p'||t==='v'){const[i,j]=r.split('.').map(Number);return(t==='p'?PHRASES:TRAVEL)[i]?phr(t,i,j)&&{t,p:phr(t,i,j)}:null}return null}
const weak=(id)=>{const c=S.cards[id];return c?(1+Math.min(c.x,6)*.6)/(1+c.b):1};
function pick(list,n,id){const a=[...list],o=[];while(a.length&&o.length<n){const w=a.map(x=>weak(id(x)));let r=Math.random()*w.reduce((s,x)=>s+x,0),i=0;while(i<a.length-1&&(r-=w[i])>0)i++;o.push(a.splice(i,1)[0])}return o}

// ---------- voix ----------
let VOICE=null,TTS=null;
const loadVoice=()=>{try{const v=speechSynthesis.getVoices().filter(x=>/^ja/i.test(x.lang));VOICE=v.find(x=>/natural|online|google|premium|enhanced/i.test(x.name))||v[0]||null}catch{}};
loadVoice();try{speechSynthesis.addEventListener('voiceschanged',loadVoice)}catch{}
window.claude?.use?.('tts').then(t=>TTS=t,()=>{});
let MUTE=false;// « je ne peux pas écouter maintenant » : seulement jusqu'à la prochaine ouverture
const canHear=()=>SET.voice&&!MUTE&&!!(VOICE||TTS);
const voiceReady=async()=>{for(let i=0;i<15&&!(VOICE||TTS);i++){loadVoice();await new Promise(k=>setTimeout(k,100))}return canHear()};
// La voix ne passe jamais avant la réponse, sauf si l'écoute EST la question. speak() se résout quand la lecture est finie.
let voiceNo=0;
function hush(){voiceNo++;try{speechSynthesis.cancel()}catch{}try{Promise.resolve(TTS?.stop?.()).catch(()=>{})}catch{}duck(false)}
function speak(t){t=plain(t).replace(/ /g,'');if([...t].length<=2&&INFO[t])t=toKata(t);
  voiceNo++;try{speechSynthesis.cancel()}catch{}const me=voiceNo,end=()=>{if(me===voiceNo)duck(false)};duck(true);
  if(VOICE)return new Promise(ok=>{try{const u=new SpeechSynthesisUtterance(t);u.voice=VOICE;u.lang='ja-JP';u.rate=SET.rate;u.onend=u.onerror=()=>{end();ok()};speechSynthesis.speak(u)}catch{end();ok()}});
  if(!TTS){end();return Promise.resolve()}
  return TTS.speak(t,{language:'ja',rate:Math.max(.7,SET.rate)}).catch(e=>{if(e?.code==='not_granted')TTS=null}).then(end)}
let duck=()=>{};// remplacé par ambient.js : baisse l'ambiance pendant la voix
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let micOff=!SR;
const norm=s=>toHira(s).replace(/[\s、。？！!?.,|]/g,'');
function near(a,b){a=[...norm(a)];b=[...norm(b)];let p=b.map((_,i)=>i+1);p.unshift(0);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}return 1-p[b.length]/Math.max(a.length,b.length,1)}

// ---------- fabrication des exercices ----------
const rom=k=>INFO[k].r;
function decoys(k,pool,n,key){// d'abord les signes qui se ressemblent, puis la même rangée, puis le reste
  const mates=CONFUSE.filter(g=>g.includes(k)).join('');const same=pool.filter(x=>x!==k&&key(x)!==key(k)&&INFO[x].line===INFO[k].line);
  const a=shuf(same.filter(x=>mates.includes(x))).slice(0,2),b=shuf(same.filter(x=>INFO[x].row===INFO[k].row)),c=shuf(same);
  const o=[],seen=new Set([key(k)]);for(const x of[...a,...b.slice(0,1),...c,...b])if(o.length<n&&!seen.has(key(x))){seen.add(key(x));o.push(x)}return o}
// Mauvaises réponses d'un mot à lire : même longueur, à l'œil et en lettres, avec des signes communs
function nearWords(w,list){const r=romaji(w.k),d=x=>3*Math.abs(x.k.length-w.k.length)+2*Math.abs(romaji(x.k).length-r.length)-2*[...x.k].filter(c=>w.k.includes(c)).length+Math.random();
  const seen=new Set([r]),l=list.map(x=>[d(x),romaji(x.k)]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).filter(x=>!seen.has(x)&&seen.add(x));return shuf(l.slice(0,6)).slice(0,3)}
const mk=(o,good,bad)=>{const opts=shuf([good,...bad]);return{t:'choose',...o,opts,a:opts.indexOf(good)}};
const X={
  read:(k,pool)=>mk({ask:'Comment se lit ce signe ?',big:k,ja:1,say:k,cards:['r'+k]},rom(k),decoys(k,pool,3,rom).map(rom)),
  find:(k,pool)=>mk({ask:'Quel signe se lit ainsi ?',big:rom(k),optJa:1,say:k,after:1,cards:['r'+k]},k,decoys(k,pool,3,x=>x).filter(x=>rom(x)!==rom(k))),
  hear:(k,pool)=>canHear()?mk({ask:'Quel signe entends-tu ?',snd:k,optJa:1,cards:['r'+k]},k,decoys(k,pool,3,x=>x).filter(x=>rom(x)!==rom(k))):X.find(k,pool),
  trace:k=>k.length>1?{t:'write',ask:'Écris ce son de mémoire',big:rom(k),k,say:k,dict:1,cards:['w'+k]}:{t:'trace',mode:'mem',k,cards:['w'+k]},
  pairs:(ks)=>({t:'pairs',items:ks.map(k=>[k,rom(k)])}),
  twin:(k)=>{const h=toHira(k);return mk({ask:'Quel hiragana a le même son ?',big:k,ja:1,optJa:1,say:k,cards:['r'+k]},h,decoys(h,learned('h').filter(x=>x.length===h.length),3,rom))},
  spell:w=>mk({ask:'Déchiffre ce mot',big:w.k,ja:1,md:1,say:w.say,note:`C’est le mot « ${w.fr} ».`,cards:[]},romaji(w.k),nearWords(w,WORDS)),
  // un petit mot à lire, à composer ou à écrire ; son dessin apparaît à l'encre
  vivid:(w,how='read')=>{const base={t:'vivid',how,k:w.k,star:['m'+w.k,...[...w.k].filter(c=>INFO[c]).map(c=>'r'+c)]};
    if(how==='write')return{...base,star:['e'+w.k,...[...w.k].filter(c=>INFO[c]).map(c=>'w'+c)]};
    if(how==='build')return{...base,star:['e'+w.k],tiles:X.build(w).tiles};
    const good=romaji(w.k),opts=shuf([good,...nearWords(w,[...VOC,...WORDS].filter(x=>/[ァ-ヶ]/.test(x.k)===/[ァ-ヶ]/.test(w.k)))]);return{...base,opts,a:opts.indexOf(good)}},
  mean:(p,pool)=>mk({ask:'Que veut dire ceci ?',big:p.jp||p.k,ja:1,md:1,aid:1,say:p.say,one:1,cards:[p.id||'m'+p.k]},p.fr,frs(p,pool)),
  hearM:(p,pool)=>canHear()?mk({ask:'Écoute. Qu’est-ce que cela veut dire ?',snd:p.say,one:1,reveal:p.jp||p.k,cards:[p.id||'m'+p.k]},p.fr,frs(p,pool)):X.mean(p,pool),
  toJp:(p,pool)=>mk({ask:'Comment le dit-on ?',big:p.fr,sm:1,optJa:1,mid:1,aid:1,one:!!p.jp,mot:p.jp?'':p.k,say:p.say,after:1,cards:[p.id||'m'+p.k]},p.jp||p.k,shuf(pool.filter(x=>x.fr!==p.fr)).slice(0,3).map(x=>x.jp||x.k)),
  build:w=>{const c=[...w.k];const kata=/[ァ-ヶ]/.test(c[0]);const src=uniq(CONFUSE.filter(g=>c.some(x=>g.includes(x))).join('')+(kata?'アイスン':'あいのか')).filter(x=>!c.includes(x)&&/[ァ-ヶ]/.test(x)===kata);
    return{t:'build',ask:'Compose le mot',fr:w.fr,say:w.say,tiles:shuf([...c,...shuf(src).slice(0,3)]),ans:c,cards:['e'+w.k]}},
  write:w=>({t:'write',ask:'Écris le mot de mémoire',big:w.fr,k:w.k,say:w.say,cards:['e'+w.k]}),
  order:p=>{const a=p.jp.split(' ');let t=shuf(a);if(t.join()===a.join())t=[...a].reverse();return{t:'build',ask:'Remets la phrase dans l’ordre',fr:p.fr,say:p.say,tiles:t,ans:a,sent:1,cards:[p.id]}},
  cloze:p=>{const a=p.jp.split(' '),ix=a.map((x,i)=>BAD[x]&&i?i:-1).filter(i=>i>0);if(!ix.length)return X.order(p);const i=shuf(ix)[0];
    return mk({ask:`« ${p.fr} »`,big:a.map((x,j)=>j===i?'＿':x).join(' '),ja:1,md:1,aid:1,optJa:1,say:p.say,after:1,cards:[p.id]},a[i],BAD[a[i]])}
};
const BAD={は:['を','に','で'],も:['を','に','で'],が:['を','で','の'],を:['に','で','の'],に:['を','が','の'],で:['を','が','か'],の:['を','に','で'],か:['を','に','が']};
const frs=(p,pool)=>shuf(uniq(pool.map(x=>x.fr).filter(f=>f!==p.fr))).slice(0,3);
const inter=(...ls)=>shuf(ls.flat().filter(Boolean));
// mots de l'imagier lisibles avec ces signes ; kata = true, false ou rien (les deux)
const vocOf=(set=KNOWN,kata)=>VOC.filter(w=>[...w.k].every(c=>set.has(c))&&(kata==null||/[ァ-ヶ]/.test(w.k)===kata));
// d'abord les mots qui contiennent un signe du niveau, puis les moins connus
const someVoc=(n,set,kata,K=[])=>shuf(vocOf(set,kata)).sort((a,b)=>K.some(k=>b.k.includes(k))-K.some(k=>a.k.includes(k))||starOf('m'+a.k)-starOf('m'+b.k)).slice(0,n);
const vivids=(n,set,kata,K)=>someVoc(n,set,kata,K).map((w,i)=>X.vivid(w,starOf('m'+w.k)<1?'read':starOf('m'+w.k)<2?(i%2?'build':'write'):['write','read','build'][i%3]));
const readable=()=>WORDS.filter(w=>[...w.k].every(c=>KNOWN.has(c)));
function chunks(a){const o=[];let c=[];const last=a.at(-1)==='か'?a.length-2:a.length-1;
  a.forEach((x,i)=>{c.push(x);const adv=/^(あした|きのう)$/.test(x);if((/^[はがをにでも]$/.test(x)||adv)&&i<last){o.push(c.join(''));c=[]}});return{head:o.sort().join(),tail:c.join('')}}
function sameSentence(a,b){if(a.join()===b.join())return true;if(/^(はい|いいえ)$/.test(b[0]))return false;const x=chunks(a),y=chunks(b);return x.head===y.head&&x.tail===y.tail}

function build(v){
  const K=v.row?.[2].map(x=>x[0]),kata=v.line==='k',all=new Set([...KNOWN,...(K||[]).join('')]),q=[],prevK=()=>learned(v.line).filter(k=>!K.includes(k)),r='r',id=k=>'r'+k,wid=k=>'w'+k;
  // une rangée s'apprend en deux petits groupes : on les découvre, on les entend, on les trace, puis on mélange tout
  if(v.kind==='kanaA'){const seen=[],G=K.length>3?[K.slice(0,3),K.slice(3)]:[K];
    q.push({t:'lesson',title:v.title,html:v.row[3]});
    for(const g of G){const a=q.length;g.forEach((k,i)=>{seen.push(k);q.push({t:'intro',k});if(seen.length>1&&(i%2||i===g.length-1))q.push(X.read(i?g[i-1]:k,[...seen]),X.find(k,[...seen]))});
      q.push(...shuf(g).map(k=>X.hear(k,[...seen])),...shuf(g).map(X.trace));if(a>1)q[a].br=1}
    const a=q.length;q.push(...shuf(K).slice(0,3).map(k=>X.read(k,K)),...vivids(3,all,kata,K));q[a].br=1}
  if(v.kind==='kanaB'){const P=prevK(),pool=[...P,...K];
    q.push(...inter(K.map(k=>X.hear(k,pool)),K.map(X.trace),P.length?[]:K.map(k=>X.read(k,pool)),pick(P,5,id).map((k,i)=>i%2?X.read(k,pool):X.find(k,pool)),pick(P,4,wid).map(X.trace),
      v.line==='k'?K.filter(k=>learned('h').includes(toHira(k))).slice(0,3).map(X.twin):[],vivids(3,all,kata,K)));
    q.splice(q.length>>1,0,X.pairs(uniq([...shuf(K).slice(0,3),...shuf(P)]).filter((k,i,a)=>a.findIndex(x=>rom(x)===rom(k))===i).slice(0,5)))}
  if(v.kind==='kanaX'){const P=prevK(),pool=v.row[0]==='tt'?K:[...P,...K];
    q.push({t:'set',title:v.title,html:v.row[3],ks:K},...shuf(K).map(k=>X.read(k,pool)),...inter(K.map(k=>X.hear(k,pool)),shuf(K).filter(k=>k.length<4).slice(0,4).map(X.trace),pick(P,4,id).map(k=>X.read(k,P)),pick(P,3,wid).map(X.trace),vivids(2,all,kata,K)))}
  if(v.kind==='test'&&(v.line==='h'||v.line==='k')){const upto=inLine(v.line).filter(x=>x.row&&x.stage<=v.stage&&x.kind!=='kanaB'),P=uniq(upto.flatMap(x=>x.row[2].map(y=>y[0]))),now=uniq(upto.filter(x=>x.stage===v.stage).flatMap(x=>x.row[2].map(y=>y[0]))),big=v.stage>=4;
    const mix=n=>uniq([...pick(now,Math.ceil(n*.6),id),...pick(P,n,id)]).slice(0,n);
    q.push({t:'sprint',items:mix(big?20:14).map(k=>{const e=X.read(k,P);return{k,opts:e.opts,a:e.a}})},...inter(mix(big?8:6).filter(k=>k.length<4).map(X.trace),mix(5).map(k=>X.hear(k,P)),vivids(2,all,kata,now)))}
  const W=i=>WORDS.filter(w=>w.set===i),mid=w=>'m'+w.k,eid=w=>'e'+w.k;
  if(v.kind==='m1'||v.kind==='m2'){const all=W(v.set),n=v.kind==='m1'?all.slice(0,5):all.slice(5),P=[...WORDS.filter(w=>w.set<v.set),...(v.kind==='m2'?all.slice(0,5):[])],pool=uniq([...all,...P]);
    n.forEach((w,i)=>{q.push({t:'meet',jp:w.k,fr:w.fr,say:w.say});if(i%2)q.push(X.mean(n[i-1],all),X.toJp(w,all))});
    q.push(...inter(n.map(w=>X.hearM(w,pool)),n.map(X.build),shuf(n).slice(0,4).map(X.write),pick(P,3,mid).map(w=>X.toJp(w,pool)),pick(P,2,eid).map(X.write)))}
  const same=l=>i=>phrs(l,i);
  if(v.kind==='p1'||v.kind==='v1'){const l=v.line,A=phrs(l,v.set),d=l==='p'?PHRASES[v.set]:TRAVEL[v.set];
    q.push({t:'lesson',title:l==='p'?d[1]:d[0],ja:l==='p',html:l==='p'?d[2]:esc(d[1])+' Écoute chaque phrase, puis répète-la à voix haute.'});
    for(const g of[A.slice(0,3),A.slice(3)]){g.forEach(p=>q.push(l==='p'?{t:'meet',jp:p.jp,fr:p.fr,say:p.say}:{t:'speak',jp:p.jp,fr:p.fr,say:p.say}));
      q.push(...shuf(g).map(p=>X.mean(p,A)),...shuf(g).map(l==='p'?X.order:p=>X.toJp(p,A)))}
    q.push(...shuf(A).slice(0,l==='p'?3:4).map(l==='p'?X.cloze:p=>X.hearM(p,A)))}
  if(v.kind==='p2'||v.kind==='v2'){const l=v.line,A=phrs(l,v.set),P=Array.from({length:v.set},(_,i)=>phrs(l,i)).flat(),all=[...A,...P];
    if(l==='v')q.push({t:'dialog',i:v.set});
    q.push(...inter(l==='p'?A.map(X.order):shuf(A.filter(p=>p.jp.includes(' '))).slice(0,3).map(X.order),shuf(A).slice(0,4).map(p=>X.hearM(p,all)),l==='p'?shuf(A).slice(0,3).map(X.cloze):shuf(A).slice(0,2).map(p=>({t:'speak',jp:p.jp,fr:p.fr,say:p.say})),
      pick(P,4,p=>p.id).map((p,i)=>i%2&&p.jp.includes(' ')?X.order(p):X.mean(p,all)),l==='p'?pick(readable().filter(w=>S.cards['m'+w.k]),2,eid).map(X.write):[]))}
  if(v.kind==='test'&&v.line==='m'){const P=WORDS.filter(w=>w.set<(v.stage+1)*3),N=P.filter(w=>w.set>=v.stage*3);
    q.push(...inter(pick(N,6,mid).map(w=>X.toJp(w,P)),pick(P,5,mid).map(w=>X.hearM(w,P)),pick(N,4,eid).map(X.build),pick(P,5,eid).map(X.write)))}
  if(v.kind==='test'&&(v.line==='p'||v.line==='v')){const l=v.line,A=Array.from({length:(v.stage+1)*4},(_,i)=>phrs(l,i)).flat(),pid=p=>p.id;
    if(l==='v')q.push({t:'dialog',i:v.stage*4+(Math.random()*4|0)});
    q.push(...inter(pick(A.filter(p=>p.jp.includes(' ')),l==='p'?8:4,pid).map(X.order),pick(A,5,pid).map(p=>X.hearM(p,A)),l==='p'?pick(A,5,pid).map(X.cloze):pick(A,5,pid).map(p=>X.toJp(p,A))))}
  return etapes(v,q,K)}
// Durée estimée d'un exercice, en secondes
const SEC={lesson:10,set:16,intro:42,choose:7,trace:15,pairs:24,sprint:50,meet:8,build:11,speak:10,dialog:60};
const secs=e=>e.how==='write'||e.t==='write'?6+13*[...e.k].length:e.t==='vivid'?10:SEC[e.t]||50;
// Coupe un niveau en étapes selon le temps choisi (rien n'est retiré), puis termine chaque étape par un jeu
function etapes(v,q,K){const T=q.map(secs),tot=T.reduce((a,b)=>a+b,0),n=Math.max(1,Math.min(4,Math.round((tot+(v.kind==='test'?0:100))/(pace().e+50)))),cum=[0];T.forEach(x=>cum.push(cum.at(-1)+x));
  const cuts=[];for(let j=1;j<n;j++){let b=0,low=1e9;for(let i=(cuts.at(-1)||0)+3;i<q.length-2;i++){if(/^(intro|meet|speak|lesson|set)$/.test(q[i-1].t))continue;const c=Math.abs(cum[i]-j*tot/n)-(q[i].br?45:0);if(c<low){low=c;b=i}}if(b)cuts.push(b)}
  if(v.kind!=='test'){const deux=/^[hkm]$/.test(v.line),mid=q.findIndex((e,i)=>e.br&&i>q.length*.35),at=cuts.length?[...cuts,q.length]:deux?[mid>0?mid:Math.ceil(q.length*.55),q.length]:[Math.ceil(q.length*.6)],games=levelGames(v,K,at.map(i=>q.slice(0,i)));
    at.map((i,j)=>[i,games[j]]).reverse().forEach(([i,g])=>{if(!g)return;q.splice(i,0,g);for(let c=0;c<cuts.length;c++)if(cuts[c]>=i)cuts[c]++})}
  cuts.forEach((i,j)=>q[i].part=j+2);return q}
const ask=id=>{const c=cardOf(id),h=Math.random()<.5;
    if(c.t==='r'){const l=uniq([...learned(INFO[c.k].line),...rowOf(c.k)]);return h?X.read(c.k,l):X.hear(c.k,l)}
    if(c.t==='w')return X.trace(c.k);
    if(c.t==='m')return h?X.hearM(c.w,WORDS):X.toJp(c.w,WORDS);if(c.t==='e')return h?X.write(c.w):X.build(c.w);
    const pool=phrs(c.t,c.p.i);return h&&c.p.jp.includes(' ')?X.order(c.p):X.hearM(c.p,pool)};
function buildReview(n=20){return shuf(due().slice(0,n).map(ask))}
const rowOf=k=>rowsOf(INFO[k].line).flat().find(r=>r[0]===INFO[k].row)[2].map(x=>x[0]);
// Entraînement ciblé : chaque signe est tracé, lu, entendu puis tracé à nouveau
function buildDrill(ks){const pool=uniq([...signs(),...ks.flatMap(rowOf)]);
  return[...shuf(ks).map(X.trace),...inter(ks.map(k=>X.read(k,pool.filter(x=>INFO[x].line===INFO[k].line))),ks.map(k=>X.hear(k,pool.filter(x=>INFO[x].line===INFO[k].line)))),...shuf(ks).map(X.trace)]}
const buildTrace=()=>ten('w').map(a=>X.trace(a[0]));
// Toujours deux questions de plus que la mission du jour, même avec cinq signes connus ou si la durée vient de changer : sinon elle ne pourrait pas se finir
const assez=()=>2+Math.max(pace().g,...(S.quest[day()]?.l||[]).map(q=>q.split(':')).filter(q=>/^(ear|tr|rd|wd)$/.test(q[0])).map(q=>+q[1]));
const ten=(t='r')=>{const p=signs();let o=[];const m=assez();while(p.length&&o.length<m)o=[...o,...pick(p,m-o.length,k=>t+k)];return o.map(k=>[k,p.filter(x=>INFO[x].line===INFO[k].line)])};
const buildEar=()=>ten().map(a=>X[canHear()?'hear':'find'](...a));
const buildRead=()=>ten().map((a,i)=>X[i%2?'find':'read'](...a));
const buildWords=()=>vivids(assez(),KNOWN);

// ---------- chaque jour : missions, tampon, série ----------
const QUEST={
  cl:{t:n=>`Servir ${n} client${n>1?'s':''} au salon de thé`,go:'Servir'},
  rev:{t:n=>`Réviser ${n} carte${n>1?'s':''} au salon de thé`,go:'Servir'},
  gm:{t:()=>'Jouer à un jeu de la fête',go:'Jouer'},
  wd:{t:n=>`Lire ou écrire ${n} petits mots`,go:'Lire'},
  fix:{t:n=>`Lire et tracer ${n} signes à renforcer`,go:'S’entraîner'},
  tr:{t:n=>`Tracer ${n} signes de mémoire`,go:'Tracer'},
  ear:{t:n=>`Reconnaître ${n} sons à l’oreille`,go:'Écouter'},
  rd:{t:n=>`Lire ${n} signes`,go:'Lire'},
  et:{t:n=>n>1?`Terminer ${n} étapes de niveau`:'Terminer une étape d’un niveau',go:'Partir'},
  lv:{t:n=>n>1?`Réussir ${n} niveaux`:'Réussir un niveau',go:'Partir'}};
const logSum=(k,t=day())=>Object.values(S.log[t]||{}).reduce((s,d)=>s+(d[k]||0),0);
let onQuest=()=>{};// rempli par app.js : montre l'avancée tout de suite
function bump(k,n=1){if(!n)return;const d=(S.log[day()]||={})[DEV]||={},was=logSum(k);d[k]=(d[k]||0)+n;const g=S.quest[day()]?.l.map(q=>q.split(':')).find(q=>q[0]===k);if(g&&was<+g[1])onQuest(k,Math.min(+g[1],was+n),+g[1])}
function quests(){const t=day();
  if(!S.quest[t]){const n=signs().length,d=due().length,l=[];
    const w=vocOf().length>4,go=LINES.some(x=>nextOf(x.id));
    const P=pace(),g=P.g;
    if(n<5)l.push('et:1','tr:'+P.d[0],'rd:'+P.d[1]);
    // une mission au salon, une d'entraînement qui change chaque jour, une pour avancer ou jouer
    else{l.push(`cl:${Math.max(1,Math.min(P.cl[0],3,Math.ceil(d/3)||1))}`);l.push(['ear:'+g,'tr:'+g,w?'wd:'+Math.ceil(g*.6):'rd:'+g,'fix:'+Math.min(3,g>>1)][t%4]);l.push(go&&t%3?'et:'+(P.et||1):'gm:1')}
    S.quest={[t]:{t:Date.now(),l}}}
  return S.quest[t].l.map(q=>{const[k,g]=q.split(':');return{k,g:+g,n:Math.min(+g,logSum(k)),done:logSum(k)>=+g,txt:QUEST[k].t(+g),go:QUEST[k].go}})}
// Donne le tampon du jour (1), puis le tampon doré (2) ; renvoie le nouveau tampon, sinon 0
function stampDay(){const q=quests(),n=q.filter(x=>x.done).length,v=n===q.length?2:n?1:0,t=day();if(v>(S.stamps[t]||0)){S.stamps[t]=v;return v}return 0}
// Série : un jour de repos gagné tous les 7 jours (2 en réserve au plus), dépensé tout seul
function streak(){const t=day(),ds=Object.keys(S.stamps).map(Number).filter(d=>d<=t),used=new Set(),at={};let n=0,rest=0,best=0;
  if(ds.length)for(let d=Math.min(...ds);d<=t;d++){if(S.stamps[d]){n++;at[d]=n;if(n%7===0)rest=Math.min(2,rest+1);best=Math.max(best,n)}
    else if(d<t){if(n&&rest){rest--;used.add(d)}else n=0}}
  return{n,rest,best,used,at,total:ds.length}}
const RARE={7:'七',30:'月',100:'百'};
// Exigence du tracé : monte avec la mémoire du signe, décalée par le réglage (0 souple, 1 normal, 2 strict)
const strictOf=(k,test)=>[-.4,.1,.55][SET.strict??1]+[.04,.06,.09][SET.strict??1]*star5(k)+(test?.08:0);
