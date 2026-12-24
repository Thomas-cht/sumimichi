// Le salon de thé de Haru et le chemin de lanternes, repeints. La salle est la même toute l'année ; ce que l'on voit dehors change.
(()=>{
const{S,R,T,E,O,G,X,C,EL,at,mir,rg,f1,toit,bois,fen,shoji,noren,chochin,touffe,massif,pot,banc,vapeur}=DL,K=Kp,D=DECO;
const SAI=['printemps','ete','automne','hiver'],h=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))%9973,7);
const G0=-760,G1=1960;// largeur peinte, bien au-delà de la salle pour les grands écrans
// ---------- la salle (1200 sur 620), avec deux ouvertures : la porte et la fenêtre ronde ----------
const salle=()=>{let o=`<path class="f" fill-rule="evenodd" d="M${G0} -20H${G1}V410H${G0}zM38 128V404H202V128zM370 200a130 130 0 1 0 260 0a130 130 0 1 0-260 0z" fill="#f2e3c2" style="stroke-width:2"/>`;
  // poteaux, poutres et lambris
  o+=R(G0,-20,G1-G0,34,'#6c4830',2.6)+R(G0,14,G1-G0,12,'#96653f',2);
  o+=[-740,-500,-260,24,220,...[664,980,1220,1460,1700,1900]].filter(x=>x!==24).map(x=>R(x-8,26,16,378,'#96653f',2)+E(`M${x-2} 40v340`,.8)).join('');
  o+=bois(G0,344,28-G0,60,'#a8744a',{pas:18})+bois(212,344,G1-212,60,'#a8744a',{pas:18})+R(G0,336,28-G0,9,'#6c4830',1.8)+R(212,336,G1-212,9,'#6c4830',1.8);
  // porte coulissante et linteau
  o+=R(24,114,192,15,'#6c4830',2.4)+R(26,128,12,278,'#6c4830',2.2)+R(202,128,12,278,'#6c4830',2.2)+R(20,400,200,10,'#96653f',2)+shoji(-74,140,92,260,4,8,{c:'#6c4830'})+[0,1,2,3].map(i=>S(`M${41+i*40} 131h37q2 26-1 52-18 3-36 0-2-26 0-52z`,'#e9d6ad',1.7)).join('')+T('M38 131H202','#4a3226',5);
  // alcôve pour le rouleau et les fleurs
  o+=R(236,74,102,316,'#d9c49a',2.2)+O('M236 74h102v26H236z',.2)+O('M236 74h14v316h-14z',.14)+R(228,62,118,13,'#6c4830',2.4)+R(230,386,114,18,'#8a5a3c',2.4);
  // cercle de la fenêtre et son treillis
  o+=`<path class="f" fill-rule="evenodd" d="M354 200a146 146 0 1 0 292 0a146 146 0 1 0-292 0zM370 200a130 130 0 1 0 260 0a130 130 0 1 0-260 0z" fill="#7a5236" style="stroke-width:2.600"/>`+T('M500 70V330M370 200H630','#7a5236',7)+T('M435 88V312M565 88V312','#7a5236',3);
  // menus, étagères, pots
  o+=[[1010,'おちゃ'],[1036,'だんご'],[1062,'もち'],[1088,'すし']].map(([x,t],i)=>S(`M${x} 44h21v${96-(i%2)*8}h-21z`,'#fbf6ea',1.5)+[...t].map((c,j)=>X(x+10.5,64+j*22,c,17,'#2a2420')).join('')+T(`M${x+4} 40h13`,'#c9382b',3)).join('');
  o+=[[-640,130,150],[-640,230,150],[1250,130,170],[1250,226,170]].map(([x,y,w],k)=>R(x,y,w,9,'#96653f',2)+E(`M${x+14} ${y+9}l-8 14M${x+w-14} ${y+9}l8 14`,1.6)+[0,1,2,3].map(i=>{const a=x+16+i*(w-40)/3,c=['#5a9a9c','#d2473a','#e2ae48','#7ba266','#87678f','#3c6197'][(i+k*2)%6];return i%3===1?S(`M${a-10} ${y}q-8-18 2-30h20q10 12 2 30z`,c,1.6)+R(a-6,y-36,16,6,'#4a3226',1.2):S(`M${a-10} ${y}v-26h22v26z`,c,1.6)+R(a-12,y-31,26,6,'#4a3226',1.2)}).join('')).join('');
  o+=R(700,226,262,10,'#96653f',2.2)+R(700,290,262,9,'#96653f',2.2)+E('M714 236l-8 14M948 236l8 14M714 299l-8 12M948 299l8 12',1.6)+[['#7ba266',712],['#d2473a',738],['#e2ae48',846+30],['#5a9a9c',902]].map(([c,x])=>S(`M${x} 290v-26h22v26z`,c,1.6)+R(x-2,258,26,7,'#4a3226',1.3)).join('');
  // Haru derrière son comptoir
  o+=`<g transform="translate(784 394) scale(1.12)">${classe(person({h:1,hc:'#d8dde2',c:'#76507f',c2:'#e9b83c',o:'k',a:'lun'}),1.6)}</g>`;
  o+=bois(690,338,290,68,'#a56a3f',{sens:'h',pas:22,sw:2.4})+S('M672 326h326l8 14H664z','#c9955f',2.6)+R(700,394,270,12,'#6c4830',1.8)+S('M846 326v-20h30l-3 20z','#e6efe9',1.8)+vapeur(860,304,.5)+S('M912 326q-12-20 4-30h22q16 10 4 30z','#8f6a4a',2)+S('M716 326v-14h40v14z','#fbf6ea',1.6)+E('M722 319h28',1.2);
  // tatamis
  o+=S(`M${G0} 404H${G1}V640H${G0}z`,'#cfc68c',2.4);{let l='';const r=rg(8);for(let j=0;j<46;j++){const y=410+j*4.700;l+=`M${G0+10} ${f1(y)}H${G1-10}`}o+=T(l,'#bdb377',1)}
  o+=T(`M${G0} 470H${G1}M${G0} 566H${G1}`,'#5d7a5a',8)+E(`M${G0} 466H${G1}M${G0} 474H${G1}M${G0} 562H${G1}M${G0} 570H${G1}`,1)+Array.from({length:22},(_,i)=>{const a=600+(i-10.5)*170,b=600+(i-10.5)*345;return T(`M${a} 405L${f1(b)} 640`,'#5d7a5a',7)+E(`M${a-3} 405L${f1(b-4)} 640M${a+3} 405L${f1(b+4)} 640`,1)}).join('');
  // tapis
  o+=EL(500,566,424,52,'#c0463a',3)+EL(500,566,398,43,'#cf5a4a',1.4)+EL(500,566,330,32,'#c0463a',1.4)+Array.from({length:30},(_,i)=>{const a=i/30*6.283;return C(f1(500+Math.cos(a)*364),f1(566+Math.sin(a)*37.500),4,'#f2d9a0',.8)}).join('');
  return o};
// ce que l'on voit dehors (fenêtre et porte), 0..660 sur 60..412
const dehors=s=>{const c={printemps:['#a9cf8a','#8cb86e'],ete:['#8fc17a','#6fa35c'],automne:['#dcc685','#bfa062'],hiver:['#f6f9f9','#dfe9ec']}[s],n=s==='hiver';
  return`<defs><linearGradient id="z2" x2="0" y2="1"><stop offset="0" stop-color="#a3cadb"/><stop offset="1" stop-color="#eef0df"/></linearGradient></defs><path class="s" d="M0 40H680V420H0z" fill="url(#z2)"/><circle class="s" cx="585" cy="120" r="26" fill="#dc5544"/>`+
  S('M-10 262Q120 180 240 236T470 214 690 250V430H-10z','#b4cbd2',1.4)+S('M-10 296Q160 250 330 284T690 270V430H-10z',n?'#e6eef0':'#9cbd9c',1.6)+at(470,300,.62,FACA.temple())+S('M-10 316Q200 292 400 312T690 304V430H-10z',c[0],1.8)+S('M88 430L112 312h22l28 118z','#d9ccac',1.8)+at(60,322,.62,D.pin(s))+at(196,326,.56,D.arbre(s,4))+at(414,336,.78,D.arbre(s,n?6:5))+at(604,334,.62,D.pin(s,3))+at(520,340,.55,D.buisson(s,4))+at(360,342,.5,D.buisson(s,7))};
// un client à sa petite table
const client=c=>`<g transform="translate(0 -6)">${classe(person(c[1]),1.6)}</g>`+EL(0,3,50,13,'#3c6197',2)+S('M-26-26h52q16 5 14 21-40 11-80 0-2-16 14-21z',c[1].o==='k'?c[1].c:c[1].c2||'#26334d',2)+S('M-88-42H88l4 9H-92z','#c9955f',2.2)+S('M-86-33H86v7H-86z','#96653f',1.8)+R(-74,-26,13,36,'#7a5236',1.8)+R(61,-26,13,36,'#7a5236',1.8);
FAB.salon=async()=>{await peint('salle',salle(),{x:G0,y:0,w:G1-G0,h:622,ech:1.35,gros:2.6,fleur:.3,lavis:.75,q:.78,graine:12});
  for(const s of SAI){const o={x:0,y:50,w:660,h:366,ech:1.5,q:.78,graine:h(s)};await peint('e_'+s,dehors(s),{...o,var:['j','s']});await peint('e_'+s,dehors(s).replace(/<circle class="s" cx="585"[^>]*>/,'<circle class="g" cx="585" cy="116" r="22" fill="#fff" style="--lit:#fff2c9;stroke-width:.01"/>'),{...o,var:['n']})}
  for(const[i,c]of CLIENT.entries())await peint('i_'+i,client(c),{x:-98,y:-168,w:196,h:186,ech:2,trem:.7,gros:.9,lavis:.55,fleur:.2,graine:i+2,q:.82});
  await peint('o_coussins3',classe(ART.coussins.d(),1.5),{x:-344,y:-28,w:688,h:56,ech:1.8,trem:.6,gros:.7,lavis:.7,fleur:.3,q:.82});for(const[k,a]of Object.entries(ART)){if(a.chat||k==='poissons')continue;const[x,y,w,H]=a.b;await peint('o_'+k,classe(a.d(),1.5),{x:x-4,y:y-4,w:w+8,h:H+8,ech:2,trem:.6,gros:.7,lavis:.7,fleur:.3,graine:h(k),q:.82})}};
// ---------- le chemin (1500 sur 560) ----------
const chemin_=s=>{const n=s==='hiver',c={printemps:['#b5d497','#93bb74'],ete:['#9cc985','#74a563'],automne:['#e0cb88','#c2a463'],hiver:['#f7fafa','#dce7ea']}[s],A=-760,B=2260;
  let o=S(`M${A} 330C-400 170 -160 250 0 240T360 170 700 210 1000 120 1400 150 1800 90 ${B} 200V570H${A}z`,'#b0c7d2',1.6)+S(`M${A} 400C-300 320 60 340 300 262S700 180 940 190 1500 110 1900 150 2100 170 ${B} 170V570H${A}z`,n?'#e6eef0':'#a3c39a',1.8)+S(`M${A} 570V460C-200 440 120 420 260 330S420 246 640 238 1000 250 1090 190 1330 150 1500 168 2000 220 ${B} 200V570z`,c[0],2)+`<path class="s" d="M${A} 570V500Q200 470 700 540T1500 480 ${B} 520V570z" fill="${c[1]}" opacity=".6"/>`;
  const L=[[-600,470,1],[-470,455,1.2],[-330,462,1],[-180,450,1.1],[-60,446,1],[150,404,.72],[232,380,.62],[330,330,.56],[640,236,.5],[720,240,.56],[820,240,.5],[930,234,.44],[1330,240,.7],[1400,280,.84],[1450,230,.76],[1300,330,.76],[1390,380,.9],[640,330,.68],[760,336,.62],[880,334,.68],[1000,332,.62],[560,452,.74],[680,446,.68],[820,442,.74],[960,446,.68],[180,470,.62],[330,462,.68],[1560,330,1],[1700,360,1.1],[1840,340,1],[1990,370,1.2],[2130,350,1]];
  o+=`<path class="l" d="${CHEM}" fill="none" stroke="#1f2a3a" stroke-width="41" stroke-linecap="round"/><path class="l" d="${CHEM}" fill="none" stroke="#e6d9b8" stroke-width="35" stroke-linecap="round"/><path class="l" d="${CHEM}" fill="none" stroke="#c9b78c" stroke-width="7" stroke-dasharray="3 26" stroke-linecap="round"/>`;
  L.sort((a,b)=>a[1]-b[1]).forEach(([x,y,z],i)=>o+=at(x,y,z,i%4===1?D.pin(s,i):i%4===3?D.buisson(s,i):D.arbre(s,n?4+i%4:i+2)));
  return o+at(1236,240,1.02,FACA.temple())};
FAB.chemin=async()=>{for(const s of SAI)await peint('chemin_'+s,chemin_(s),{x:-760,y:0,w:3020,h:562,ech:1.15,var:['j','s','n'],gros:2,fleur:.6,q:.74,graine:h(s)})};
})();
