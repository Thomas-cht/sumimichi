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
let S={levels:{},cards:{},days:{},log:{},stamps:{},quest:{},cat:{n:'',t:0}}, SET={voice:true,romaji:false,rate:.85,strict:1,amb:false}, sync='local';
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}}, keep=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
Object.assign(S,read('sm-state')||{});Object.assign(SET,read('sm-set')||{});
// première ouverture de la version 2 : les jours déjà étudiés gardent leur tampon
const backfill=()=>{if(!Object.keys(S.stamps).length)for(const[d,v]of Object.entries(S.days))if(+d<day()&&Object.values(v).reduce((a,b)=>a+b,0)>=180)S.stamps[d]=1};
const canon=o=>o&&typeof o==='object'?'{'+Object.keys(o).sort().map(k=>JSON.stringify(k)+':'+canon(o[k])).join()+'}':JSON.stringify(o)??'null';
const num=v=>Number.isFinite(+v)?+v:0;
function merge(a,b={}){// réunit deux appareils : meilleure note, carte la plus récente, temps par appareil
  const o={levels:{},cards:{},days:{},log:{},stamps:{},quest:{},cat:{n:'',t:0}};
  for(const src of[a,b]){
    for(const[k,v]of Object.entries(src.stamps||{}))if(+k>19e3)o.stamps[k]=Math.max(o.stamps[k]||0,Math.min(2,num(v)));
    for(const[k,v]of Object.entries(src.quest||{}))if(+k>=day()-1&&Array.isArray(v?.l)&&(!o.quest[k]||num(v.t)<o.quest[k].t))o.quest[k]={t:num(v.t),l:v.l.map(String).filter(x=>QUEST[x.split(':')[0]])};
    if(num(src.cat?.t)>o.cat.t)o.cat={n:String(src.cat.n||'').slice(0,14),t:num(src.cat.t)};
    for(const[k,v]of Object.entries(src.log||{}))if(+k>=day()-14){const c=o.log[k]||={};for(const[d,m]of Object.entries(v)){const e=c[d]||={};for(const[x,n]of Object.entries(m))e[x]=Math.max(e[x]||0,num(n))}}
    for(const[k,v]of Object.entries(src.levels||{}))if(BY[k]){const c=o.levels[k]||{s:0,v:0};o.levels[k]={s:Math.max(c.s,num(v.s)),v:Math.max(c.v,num(v.v))}}
    for(const[k,v]of Object.entries(src.cards||{})){const c=o.cards[k];if(!c||num(v.t)>c.t)o.cards[k]={b:num(v.b),d:num(v.d),t:num(v.t),x:num(v.x)}}
    for(const[k,v]of Object.entries(src.days||{}))if(+k>day()-60){const c=o.days[k]||={};for(const[d,s]of Object.entries(v))c[d]=Math.max(c[d]||0,num(s))}}
  return o}
let ref=null,remote=null,busy=false,timer=0;backfill();
function save(){keep('sm-state',S);push()}
function push(){if(!ref||remote===null)return;clearTimeout(timer);timer=setTimeout(async()=>{
  if(busy)return push();const c=canon(S);if(c===remote)return;busy=true;
  try{await ref.set(JSON.parse(JSON.stringify(S)));remote=c;setSync('ok')}catch(e){setSync('err');if(e?.code==='unavailable'||e?.code==='resource_exhausted')setTimeout(push,8000+Math.random()*4000)}busy=false},900)}
function setSync(s){sync=s;const e=$('#sync');if(e)e.textContent=syncText()}
const syncText=()=>({local:'Progression enregistrée sur cet appareil seulement.',wait:'Connexion à ta sauvegarde…',ok:'Progression synchronisée entre tes appareils.',err:'Synchronisation interrompue. Ta progression reste enregistrée sur cet appareil.'})[sync];
async function connect(onChange){
  if(!window.claude?.use)return;setSync('wait');
  try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);const id=await user?.id();if(!db||!id)return setSync('local');
    const slow=setTimeout(()=>setSync('err'),10000);ref=db.doc(`data/users/${id}/progress`);
    ref.onSnapshot(s=>{if(s.metadata.hasPendingWrites)return;const d=s.exists?s.data():{},before=canon(S);S=merge(S,d);backfill();keep('sm-state',S);
      if(!s.metadata.fromCache){clearTimeout(slow);remote=s.exists?canon(d):'';setSync('ok');if(canon(S)!==remote)push()}
      if(canon(S)!==before)onChange()},()=>{clearTimeout(slow);ref=null;setSync('err')})
  }catch{setSync('local')}}

const stars=id=>S.levels[id]?.s||0, done=id=>stars(id)>0;
function isOpen(v){const l=inLine(v.line),i=l.indexOf(v);
  const need=v.req||(v.kind==='test'?l.filter(x=>x.stage===v.stage).at(-2)?.req:null);if(need&&!done(need))return false;
  if(i===0)return true;const first=l.find(x=>x.stage===v.stage);
  if(v.kind==='test'&&(v.line==='h'||v.line==='k'))return first===l[0]||done(l[l.indexOf(first)-1].id);
  return done(l[i-1].id)}
const nextOf=l=>inLine(l).find(v=>!done(v.id)&&isOpen(v)&&!(v.kind==='test'&&inLine(l).some(x=>x.stage===v.stage&&x.kind!=='test'&&!done(x.id))))||null;
// Signes déjà appris : niveaux réussis, ou étape validée par son épreuve
function learned(line){const out=[];for(const v of LV){if(!v.row||(line&&v.line!==line)||v.kind==='kanaB')continue;if(done(v.id)||done(`${v.line}-t${v.stage+1}`))out.push(...v.row[2].map(x=>x[0]))}return out}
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
// Étoiles : 0 à 5, moitié lecture, moitié écriture
const five=(a,b)=>{const r=S.cards[a],w=S.cards[b];return r||w?Math.floor(((r?Math.min(5,r.b):0)+(w?Math.min(5,w.b):0))/2):0};
const star5=k=>five('r'+k,'w'+k), word5=w=>five('m'+w.k,'e'+w.k);
const signs=l=>learned(l).filter(k=>INFO[k].row!=='tt');
const isDue=k=>['r'+k,'w'+k].some(c=>S.cards[c]&&S.cards[c].d<=day());
const errs=k=>(S.cards['r'+k]?.x||0)+(S.cards['w'+k]?.x||0);
// À retravailler : signes déjà ratés et encore à 0 ou 1 étoile, les plus fragiles d'abord
const fragile=l=>signs(l).filter(k=>errs(k)&&star5(k)<=1).sort((a,b)=>star5(a)-star5(b)||errs(b)-errs(a));
const weakest=n=>uniq([...fragile(),...signs().sort((a,b)=>star5(a)-star5(b)||errs(b)-errs(a))]).slice(0,n);
const WORDS=WORD_SETS.flatMap((s,i)=>s[2].map(w=>({k:w[0],fr:w[1],say:w[2]||w[0],set:i}))), WBY=Object.fromEntries(WORDS.map(w=>[w.k,w]));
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
const canHear=()=>SET.voice&&!!(VOICE||TTS);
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
const mk=(o,good,bad)=>{const opts=shuf([good,...bad]);return{t:'choose',...o,opts,a:opts.indexOf(good)}};
const X={
  read:(k,pool)=>mk({ask:'Comment se lit ce signe ?',big:k,ja:1,say:k,cards:['r'+k]},rom(k),decoys(k,pool,3,rom).map(rom)),
  find:(k,pool)=>mk({ask:'Quel signe se lit ainsi ?',big:rom(k),optJa:1,say:k,after:1,cards:['r'+k]},k,decoys(k,pool,3,x=>x).filter(x=>rom(x)!==rom(k))),
  hear:(k,pool)=>canHear()?mk({ask:'Quel signe entends-tu ?',snd:k,optJa:1,cards:['r'+k]},k,decoys(k,pool,3,x=>x).filter(x=>rom(x)!==rom(k))):X.find(k,pool),
  trace:k=>k.length>1?{t:'write',ask:'Écris ce son de mémoire',big:rom(k),k,say:k,dict:1,cards:['w'+k]}:{t:'trace',mode:'mem',k,cards:['w'+k]},
  pairs:(ks)=>({t:'pairs',items:ks.map(k=>[k,rom(k)])}),
  twin:(k)=>{const h=toHira(k);return mk({ask:'Quel hiragana a le même son ?',big:k,ja:1,optJa:1,say:k,cards:['r'+k]},h,decoys(h,learned('h').filter(x=>x.length===h.length),3,rom))},
  spell:(w)=>{const all=WORDS.filter(x=>x.k!==w.k&&romaji(x.k)!==romaji(w.k));const near2=all.sort((a,b)=>Math.abs(a.k.length-w.k.length)-Math.abs(b.k.length-w.k.length)||(b.k[0]===w.k[0])-(a.k[0]===w.k[0])).slice(0,8);
    return mk({ask:'Déchiffre ce mot',big:w.k,ja:1,md:1,say:w.say,note:`C’est le mot « ${w.fr} ».`,cards:[]},romaji(w.k),shuf(near2).slice(0,3).map(x=>romaji(x.k)))},
  mean:(p,pool)=>mk({ask:'Que veut dire ceci ?',big:p.jp||p.k,ja:1,md:1,aid:1,say:p.say,one:1,cards:[p.id||'m'+p.k]},p.fr,frs(p,pool)),
  hearM:(p,pool)=>canHear()?mk({ask:'Écoute. Qu’est-ce que cela veut dire ?',snd:p.say,one:1,reveal:p.jp||p.k,cards:[p.id||'m'+p.k]},p.fr,frs(p,pool)):X.mean(p,pool),
  toJp:(p,pool)=>mk({ask:'Comment le dit-on ?',big:p.fr,sm:1,optJa:1,mid:1,aid:1,one:!!p.jp,say:p.say,after:1,cards:[p.id||'m'+p.k]},p.jp||p.k,shuf(pool.filter(x=>x.fr!==p.fr)).slice(0,3).map(x=>x.jp||x.k)),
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
const readable=()=>WORDS.filter(w=>[...w.k].every(c=>KNOWN.has(c)));
function chunks(a){const o=[];let c=[];const last=a.at(-1)==='か'?a.length-2:a.length-1;
  a.forEach((x,i)=>{c.push(x);const adv=/^(あした|きのう)$/.test(x);if((/^[はがをにでも]$/.test(x)||adv)&&i<last){o.push(c.join(''));c=[]}});return{head:o.sort().join(),tail:c.join('')}}
function sameSentence(a,b){if(a.join()===b.join())return true;if(/^(はい|いいえ)$/.test(b[0]))return false;const x=chunks(a),y=chunks(b);return x.head===y.head&&x.tail===y.tail}

function build(v){
  const K=v.row?.[2].map(x=>x[0]),q=[],prevK=()=>learned(v.line).filter(k=>!K.includes(k)),r='r',id=k=>'r'+k,wid=k=>'w'+k;
  if(v.kind==='kanaA'){const seen=[];
    q.push({t:'lesson',title:v.title,html:v.row[3]});
    K.forEach((k,i)=>{seen.push(k);q.push({t:'intro',k});if(i&&(i%2||i===K.length-1))q.push(X.read(seen[i%2?i-1:i],seen),X.find(k,seen))});
    q.push(...shuf(K).map(k=>X.hear(k,K)),...shuf(K).map(X.trace),X.pairs(shuf(K)),...shuf(K).map(k=>X.read(k,K)))}
  if(v.kind==='kanaB'){const P=prevK(),pool=[...P,...K];
    q.push(...inter(K.map(k=>X.hear(k,pool)),K.map(X.trace),P.length?[]:K.map(k=>X.read(k,pool)),pick(P,5,id).map((k,i)=>i%2?X.read(k,pool):X.find(k,pool)),pick(P,4,wid).map(X.trace),
      v.line==='k'?K.filter(k=>learned('h').includes(toHira(k))).slice(0,3).map(X.twin):[],shuf(readable().filter(w=>/[ァ-ヶ]/.test(w.k)===(v.line==='k'))).slice(0,3).map(X.spell)));
    q.splice(q.length>>1,0,X.pairs(uniq([...shuf(K).slice(0,3),...shuf(P)]).filter((k,i,a)=>a.findIndex(x=>rom(x)===rom(k))===i).slice(0,5)))}
  if(v.kind==='kanaX'){const P=prevK(),pool=v.row[0]==='tt'?K:[...P,...K];
    q.push({t:'set',title:v.title,html:v.row[3],ks:K},...shuf(K).map(k=>X.read(k,pool)),...inter(K.map(k=>X.hear(k,pool)),shuf(K).filter(k=>k.length<4).slice(0,4).map(X.trace),pick(P,4,id).map(k=>X.read(k,P)),pick(P,3,wid).map(X.trace),shuf(readable()).slice(0,2).map(X.spell)))}
  if(v.kind==='test'&&(v.line==='h'||v.line==='k')){const upto=inLine(v.line).filter(x=>x.row&&x.stage<=v.stage&&x.kind!=='kanaB'),P=uniq(upto.flatMap(x=>x.row[2].map(y=>y[0]))),now=uniq(upto.filter(x=>x.stage===v.stage).flatMap(x=>x.row[2].map(y=>y[0]))),big=v.stage>=4;
    const mix=n=>uniq([...pick(now,Math.ceil(n*.6),id),...pick(P,n,id)]).slice(0,n);
    q.push({t:'sprint',items:mix(big?20:14).map(k=>{const e=X.read(k,P);return{k,opts:e.opts,a:e.a}})},...inter(mix(big?8:6).filter(k=>k.length<4).map(X.trace),mix(5).map(k=>X.hear(k,P)),shuf(readable()).slice(0,2).map(X.spell)))}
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
  return q}
function buildReview(n=20){
  return due().slice(0,n).map(id=>{const c=cardOf(id),h=Math.random()<.5;
    if(c.t==='r'){const l=uniq([...learned(INFO[c.k].line),...rowOf(c.k)]);return h?X.read(c.k,l):X.hear(c.k,l)}
    if(c.t==='w')return X.trace(c.k);
    if(c.t==='m')return h?X.hearM(c.w,WORDS):X.toJp(c.w,WORDS);if(c.t==='e')return h?X.write(c.w):X.build(c.w);
    const pool=phrs(c.t,c.p.i);return h&&c.p.jp.includes(' ')?X.order(c.p):X.hearM(c.p,pool)}).sort(()=>Math.random()-.5)}
const rowOf=k=>rowsOf(INFO[k].line).flat().find(r=>r[0]===INFO[k].row)[2].map(x=>x[0]);
// Entraînement ciblé : chaque signe est tracé, lu, entendu puis tracé à nouveau
function buildDrill(ks){const pool=uniq([...signs(),...ks.flatMap(rowOf)]);
  return[...shuf(ks).map(X.trace),...inter(ks.map(k=>X.read(k,pool.filter(x=>INFO[x].line===INFO[k].line))),ks.map(k=>X.hear(k,pool.filter(x=>INFO[x].line===INFO[k].line)))),...shuf(ks).map(X.trace)]}
const buildTrace=()=>uniq([...pick(signs(),10,k=>'w'+k)]).map(X.trace);
const buildEar=()=>{const p=signs();return pick(p,10,k=>'r'+k).map(k=>X[canHear()?'hear':'find'](k,p.filter(x=>INFO[x].line===INFO[k].line)))};

// ---------- chaque jour : missions, tampon, série ----------
const QUEST={
  rev:{t:n=>`Arroser le jardin : ${n} carte${n>1?'s':''} à revoir`,go:'Arroser'},
  fix:{t:n=>`Retravailler ${n} signes fragiles`,go:'S’entraîner'},
  tr:{t:n=>`Tracer ${n} signes de mémoire`,go:'Tracer'},
  ear:{t:n=>`Reconnaître ${n} sons à l’oreille`,go:'Écouter'},
  rd:{t:n=>`Lire ${n} signes sans erreur`,go:'Lire'},
  lv:{t:n=>n>1?`Réussir ${n} niveaux`:'Réussir un niveau',go:'Partir'}};
const logSum=(k,t=day())=>Object.values(S.log[t]||{}).reduce((s,d)=>s+(d[k]||0),0);
function bump(k,n=1){const d=(S.log[day()]||={})[DEV]||={};d[k]=(d[k]||0)+n}
function quests(){const t=day();
  if(!S.quest[t]){const n=signs().length,d=due().length,l=[];
    if(n<5)l.push('lv:2','tr:5',canHear()?'ear:5':'rd:10');
    else{if(d>=3)l.push(`rev:${Math.min(15,d)}`);l.push('fix:3');if(l.length<2)l.push(t%2&&canHear()?'ear:8':'tr:8');l.push('lv:1')}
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
const strictOf=(k,test)=>Math.max(0,Math.min(1,.15+.13*Math.min(5,S.cards['w'+k]?.b||0)+(test?.25:0)+(SET.strict-1)*.3));
