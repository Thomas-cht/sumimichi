// Les quatre voitures vues de la place assise. Chaque fonction rend { w, h, d (dessin), f (fenêtre : x, y, l, h), p (panneau), c (chat : x, y pied, échelle) }.
(()=>{
const{S,R,T,E,O,G,X,C,EL,at,mir,rg,f1,bois,fen,chochin,touffe,vapeur}=DL,K=Kp;
const rr=(x,y,w,h,r)=>`M${x+r} ${y}h${w-2*r}q${r} 0 ${r} ${r}v${h-2*r}q0 ${r} ${-r} ${r}h${2*r-w}q${-r} 0 ${-r} ${-r}v${2*r-h}q0 ${-r} ${r} ${-r}z`;
const trou=(w,h,tr,c,sw=3)=>`<path class="f" fill-rule="evenodd" d="M-20-20H${w+20}V${h+20}H-20z${tr}" fill="${c}" style="stroke-width:${sw}"/>`;
const anneau=(d1,d2,c,sw=3)=>`<path class="f" fill-rule="evenodd" d="${d1}${d2}" fill="${c}" style="stroke-width:${sw}"/>`;
const ombre=(d,op=.18)=>O(d,op);
// ---------- petites choses posées ----------
const carnet=(x,y,s=1,q=-8)=>`<g transform="translate(${x} ${y}) rotate(${q}) scale(${s})">${S('M-64-6l14-40h108l-12 40z','#34588c',3)}${S('M-54-10l12-32h92l-10 32z','#fdf9ee',2)}${E('M-34-34h26M-38-24h26M8-34h26M4-24h26M-4-42l-6 32',1.2)}</g>`;
const pinceau=(x,y,s=1,q=20)=>`<g transform="translate(${x} ${y}) rotate(${q}) scale(${s})">${S('M0-4h84v8H0z','#d0a266',2.4)}${S('M0-5q-16-4-30 5 14 9 30 5z','#26303d',2)}${S('M78-5h10v10h-10z',K.rouge,1.6)}</g>`;
const bento=(x,y,s=1)=>at(x,y,s,S('M-92 0l10-44h164l10 44q0 8-8 8h-168q-8 0-8-8z','#3a2a28',3)+S('M-78-6l7-32h66v32z','#fdfbf4',1.8)+[-60,-46,-32,-18].map(a=>`<path class="f" d="M${a}-24a3 3 0 1 0 .1 0z" fill="#26303d" style="stroke-width:.5"/>`).join('')+C(-38,-20,7,K.rouge,1.6)+S('M2-38h36v15H2z','#f3cf62',1.6)+S('M2-19h36v13H2z','#e98f6a',1.6)+S('M44-38h28l5 32H44z','#9dc07c',1.6)+S('M50-32q12-8 20 2-8 10-20-2z','#e9a08a',1.4)+E('M8-34v7M16-34v7M24-34v7',.9));
const baguettes=(x,y,s=1)=>at(x,y,s,T('M-60 4L56-6M-60 12L58 2','#a8764b',4.5)+E('M-60 4L56-6M-60 12L58 2',.8));
const bouteille=(x,y,s=1)=>at(x,y,s,S('M-20 0v-74q0-14 10-20v-14h20v14q10 6 10 20V0z','#a9c97c',2.8)+S('M-20-62h40v34h-40z','#fdfbf4',1.8)+X(0,-38,'茶',22,'#4c7a45')+S('M-11-122h22v14h-22z','#f7f3e6',2)+T('M-12-22v14','#d7e8b8',4));
const theiere=(x,y,s=1)=>at(x,y,s,S('M-34 0q-14-22 4-44h60q18 22 4 44z',K.brique,2.8)+S('M34-34l22-14 4 6-20 24z',K.brique,2.4)+S('M-22-44h44l-6-10h-32z','#8f4636',2.2)+C(0,-58,5,'#8f4636',1.8)+T('M-24-50q24-44 48 0','#4a3226',4)+S('M-60 0h24l3-20h-30z','#fdfbf4',2.2)+S('M-61-14h26l1-6h-28z','#b5cf8a',1.2));
const mandarines=(x,y,s=1)=>at(x,y,s,[[-22,-12],[2,-12],[26,-12],[-10,-30],[14,-30],[2,-47]].map(([a,b])=>C(a,b,13,'#eb9a45',2.2)+S(`M${a-4} ${b-11}q4-6 9 0-4 4-9 0z`,K.vertf,1)).join(''));
const valise=(x,y,s,c,c2='#4a3226')=>at(x,y,s,S('M-18-66q0-14 18-14t18 14','none',.1)+T('M-16-62q0-14 16-14t16 14',c2,5)+R(-62,-62,124,62,c,3)+R(-62,-62,124,62,c,.1)+T('M-36-62V0M36-62V0',c2,6)+R(-41,-38,11,9,K.ocre,1.4)+R(30,-38,11,9,K.ocre,1.4)+E('M-60-54h120M-60-8h120',.8));
const furoshiki=(x,y,s,c,c2)=>at(x,y,s,S('M-54 0q-10-44 26-54h56q36 10 26 54z',c,3)+S('M-26-50q-26-6-36-26 26-4 44 18zM26-50q26-6 36-26-26-4-44 18z',c,2.4)+C(0,-52,11,c,2.4)+[[-30,-20],[-4,-26],[22,-16],[38,-32],[-14,-8]].map(([a,b])=>C(a,b,5.5,c2,1)).join('')+E('M-14-46q-16 12-22 40M14-46q16 12 22 40',.9));
const chapeau=(x,y,s)=>at(x,y,s,EL(0,0,50,11,'#e6c98a',2.6)+S('M-26-3q0-30 26-30t26 30q-26 8-52 0z','#e6c98a',2.4)+S('M-26-6q26 9 52 0v-7q-26 8-52 0z',K.rouge,1.4)+E('M-40 2q40 8 80 0M-18-22q18-6 36 0',.8));
const seau=(x,y,s)=>at(x,y,s,T('M-34-44q34-40 68 0','#5b6b7a',3.5)+S('M-36-46h72L28 0h-56z','#8fb4c2',2.8)+EL(0,-46,36,8,'#5b8fa5',2.2)+S('M-10-52q14-16 30-4 10-8 12 2-14 8-20 6-12 4-22-4z','#aebfc7',1.8));
const canne=(x,y,s)=>at(x,y,s,T('M0 0L70-330','#a8764b',7)+E('M0 0L70-330',1)+C(12,-52,10,'#5b6b7a',2.2)+T('M70-330q34 60 10 150','#5b6b7a',1.4));
const affiche=(x,y,w,h,c,t,c2='#fff8e6',ic='')=>T(`M${x+14} ${y-16}v18M${x+w-14} ${y-16}v18`,'#5b6b7a',2.6)+R(x,y,w,h,c,2.6)+ic+[...t].map((k,i)=>X(f1(x+w*(i+.5)/t.length*(ic?.62:1)+(ic?w*.36:0)),f1(y+h*.68),k,f1(Math.min(h*.6,w/t.length*(ic?.55:.8))),c2)).join('');
const sangle=(x,y,s=1)=>at(x,y,s,T('M0 0V46','#c9c2ae',7)+E('M-3.500 0V46M3.500 0V46',1)+R(-9,-8,18,12,'#8d989a',1.6)+`<path class="f" fill-rule="evenodd" d="M-22 70a22 22 0 1 0 44 0a22 22 0 1 0-44 0zM-14 70a14 14 0 1 0 28 0a14 14 0 1 0-28 0z" fill="#fbf8ee" style="stroke-width:2.200"/>`);
// quelqu'un d'assis, de face (origine : au sol entre les pieds)
const assis=(o,x,y,s,g=0)=>{const c=o.o==='m'?o.c2:o.c;return at(x,y,s,`<g transform="translate(0 6) ${g?`rotate(${g} 0 -60)`:''}">${classe(person(o),1.5)}</g>`+S('M-25-36h50q8 2 7 14l-5 24h-22l-5-18-5 18h-22l-5-24q-1-12 7-14z',c,1.8)+(o.o==='m'?R(-24,0,17,22,c,1.6)+R(7,0,17,22,c,1.6):S('M-24 0h48l-4 22h-40z',c,1.6))+S('M-27 22h21v7h-23zM6 22h21l2 7H6z','#26303d',1.4)+E('M0-30v26',1))};
// rideau noué
const rideau=(x,y,h,c,sens=1)=>`<g transform="translate(${x} ${y}) scale(${sens} 1)">${S(`M0 0h110q-6 ${h*.3}-52 ${h*.6}L46 ${h*.66} 70 ${h}H0z`,c,3)}${E(`M22 0q0 ${h*.4} 8 ${h*.62}M50 0q-4 ${h*.34}-14 ${h*.62}M80 0q-10 ${h*.34}-34 ${h*.61}M14 ${h*.7}v${h*.28}M34 ${h*.7}l8 ${h*.28}`,1.2)}${S(`M0 ${h*.6}h54v14H0z`,K.ocre,1.8)}</g>`;
const TR={};
// ---------- 1. Shinkansen ----------
TR.shin=P=>{const w=P?800:1600,h=P?1560:900,f=P?{x:70,y:180,l:660,h:690}:{x:170,y:104,l:1130,h:478},r=P?70:70,F=rr(f.x,f.y,f.l,f.h,r),B=rr(f.x-46,f.y-46,f.l+92,f.h+92,r+34),B2=rr(f.x-14,f.y-14,f.l+28,f.h+28,r+10),y2=f.y+f.h+46;
  let d=trou(w,h,F,'#f1eada')+ombre(`M-20 ${y2+30}H${w+20}V${h+20}H-20z`,.08)+E(`M-20 ${f.y-78}H${w+20}M-20 ${y2+46}H${w+20}`,1.2)+T(`M-20 ${y2+58}H${w+20}`,'#5b84b5',9)+T(`M-20 ${y2+74}H${w+20}`,'#d9b25a',4)+anneau(B,F,'#e2d9c4')+anneau(B2,F,'#fdfaf1',2.4)+
    // store à demi baissé
    S(`M${f.x-4} ${f.y+2}H${f.x+f.l+4}V${f.y+66}H${f.x-4}z`,'#f0e3c2',2.4)+E(Array.from({length:4},(_,i)=>`M${f.x} ${f.y+14+i*13}H${f.x+f.l}`).join(''),.8)+R(f.x-4,f.y+62,f.l+8,10,'#d9c79c',1.8)+R(f.x+f.l/2-22,f.y+72,44,9,'#fdfaf1',1.6);
  // filets, bouche d'air, prise, plaque de la place
  d+=E(`M-20 ${y2+150}H${w+20}`,1)+R(P?40:60,y2+96,P?250:330,30,'#ddd3bd',1.8)+E(Array.from({length:P?15:20},(_,i)=>`M${(P?54:76)+i*16} ${y2+102}v18`).join(''),1.2)+(P?'':R(60,y2+180,86,56,'#fdfaf1',2)+C(88,y2+208,10,'#8d989a',1.4)+C(120,y2+208,10,'#8d989a',1.4)+R(24,150,84,120,'#fdfaf1',2.2)+R(24,150,84,34,'#34588c',1.6)+X(66,176,'5号車',22,'#fff')+X(66,226,'12 A',28,'#26303d')+E('M40 246h52',1.6))+
    // la lumière qui entre
    `<path class="s" d="M${f.x+f.l*.18} ${y2+30}h${f.l*.34}l-120 ${h-y2}h${-f.l*.34}z" fill="#fffdf2" opacity=".42"/>`;
  // rebord de fenêtre
  d+=S(`M${f.x-70} ${y2}H${f.x+f.l+70}l14 30H${f.x-84}z`,'#fbf6e8',2.8)+ombre(`M${f.x-84} ${y2+30}H${f.x+f.l+84}v16H${f.x-84}z`,.2);
  // crochet et petit sac
  const cx=P?w-66:f.x+f.l+92;d+=R(cx-7,f.y+40,14,12,'#8d989a',1.6)+T(`M${cx} ${f.y+52}q-24 40-22 84M${cx} ${f.y+52}q22 40 20 84`,'#7a5540',3)+S(`M${cx-34} ${f.y+134}h66l6 84h-78z`,'#c98a5a',2.6)+C(cx-1,f.y+172,10,'#fbf6e8',1.6);
  // dossier du siège devant, avec sa tablette
  const sx=P?w-176:w-316,sy=P?h-600:h-560;
  d+=S(`M${sx} ${h+20}V${sy+60}q0-66 70-66h${w-sx-20}V${h+20}z`,'#44679b',3.4)+S(`M${sx+26} ${sy+190}V${sy+26}q4-26 50-26h${w-sx-40}v${190}z`,'#fbf8ee',2.6)+E(`M${sx+40} ${sy+178}H${w+20}`,1)+T(`M${sx+34} ${sy+250}H${w+20}M${sx+34} ${sy+330}H${w+20}`,'#36557f',5)+Array.from({length:9},(_,i)=>T(`M${sx+50+i*34} ${sy+346}l24 60M${sx+74+i*34} ${sy+346}l-24 60`,'#2f4c74',2)).join('');
  const ty=P?h-250:h-168,tx0=P?56:400,tx1=P?w-96:w-226;
  d+=ombre(`M${tx0+30} ${ty+58}H${tx1+30}l-10 30H${tx0+50}z`,.22)+S(`M${tx0+50} ${ty-30}H${tx1}l40 74H${tx0}z`,'#e9e1cf',3.2)+S(`M${tx0} ${ty+44}H${tx1+40}v14H${tx0}z`,'#cfc6b1',2.6)+
    bento(P?tx0+210:tx0+300,ty+18,P?1.3:1.55)+baguettes(P?tx0+210:tx0+300,ty+36,P?1.2:1.5)+carnet(P?tx0+474:tx0+660,ty+24,P?1.2:1.5)+pinceau(P?tx0+426:tx0+600,ty+36,P?1.05:1.35,-6)+bouteille(P?tx1-8:tx1-66,ty+10,P?1.25:1.45)+(P?'':mandarines(tx0+470,ty+8,1.1));
  return{w,h,d,f,p:P?{x:400,y:96,l:560}:{x:800,y:40,l:640},c:P?{x:210,y:y2+16,s:2.6}:{x:360,y:y2+16,s:2.5}}};
// ---------- 2. Métro d'Osaka ----------
TR.metro=P=>{const w=P?800:1600,h=P?1560:900,f=P?{x:70,y:400,l:660,h:430}:{x:110,y:236,l:1380,h:300},r=26,hx=P?[[70,660]]:[[110,660],[830,660]],F=hx.map(([x,l])=>rr(x,f.y,l,f.h,r)).join(''),by=f.y+f.h;
  let d=trou(w,h,F,'#e6e4da')+ombre(`M-20-20H${w+20}V${P?210:120}H-20z`,.10)+E(`M-20 ${P?214:122}H${w+20}`,1.4)+hx.map(([x,l])=>anneau(rr(x-20,f.y-20,l+40,f.h+40,r+14),rr(x,f.y,l,f.h,r),'#c3cac8')+anneau(rr(x-6,f.y-6,l+12,f.h+12,r+4),rr(x,f.y,l,f.h,r),'#8d989a',2)+T(`M${x} ${f.y+f.h*.34}h${l}`,'#8d989a',6)+E(`M${x} ${f.y+f.h*.34-3}h${l}M${x} ${f.y+f.h*.34+3}h${l}`,1)).join('');
  // plan de ligne et autocollants
  d+=P?'':R(792,f.y+20,16,f.h-60,'#d5dad6',1.8);
  // banquette
  const sy=by+34,bh=P?170:116,as=sy+bh;d+=ombre(`M-20 ${sy-12}H${w+20}v14H-20z`,.2)+S(`M${P?20:46} ${as+8}V${sy+24}q0-24 26-24H${w-(P?46:72)}q26 0 26 24V${as+8}z`,'#8a5a86',3.2)+(()=>{const g=rg(9);let o='';for(let i=0;i<(P?60:120);i++)o+=T(`M${f1((P?40:64)+g()*(w-(P?80:128)))} ${f1(sy+12+g()*(bh-20))}l${f1(g()*8-4)} ${f1(4+g()*5)}`,g()<.5?'#d8a5c8':'#6b4370',2.4);return o})()+E(Array.from({length:P?3:7},(_,i)=>`M${f1(w*(i+1)/(P?4:8))} ${sy+4}v${bh}`).join(''),1.2)+
    S(`M${P?10:36} ${as}H${w-(P?10:36)}l10 50H${P?0:26}z`,'#9d6a98',3.2)+E(`M${P?0:26} ${as+50}H${w-(P?0:26)}`,2)+S(`M${P?0:26} ${as+50}H${w-(P?0:26)}v26H${P?0:26}z`,'#6b4370',2.4)+S(`M${P?20:46} ${as+76}H${w-(P?20:46)}V${h-(P?120:44)}H${P?20:46}z`,'#b9c0bb',2.4)+E(Array.from({length:P?14:30},(_,i)=>`M${40+i*52} ${as+88}v${P?50:26}`).join(''),1);
  const fy=h-(P?120:44);d+=S(`M-20 ${fy}H${w+20}V${h+20}H-20z`,'#c9c3b2',2.4)+(()=>{const g=rg(4);let o='';for(let i=0;i<70;i++)o+=C(f1(g()*w),f1(fy+8+g()*(h-fy)),f1(1.5+g()*2.5),['#a8a08c','#e5dfcf','#8d989a'][g()*3|0],.5);return o})();
  // barres
  d+=(P?[34,w-34]:[24,800,w-24]).map(x=>T(`M${x}-20V${as+50}`,'#aeb7b5',12)+E(`M${x-6}-20V${as+50}M${x+6}-20V${as+50}`,1.3)+T(`M${x-2}-20V${as+50}`,'#eef2f0',2.4)).join('')+T(`M-20 ${P?250:150}H${w+20}`,'#aeb7b5',10)+E(`M-20 ${P?245:145}H${w+20}M-20 ${P?255:155}H${w+20}`,1.3);
  // affiches suspendues
  d+=(P?[[60,70,320,110,'#d2473a','アイス'],[420,70,320,110,'#34588c','ホテル']]:[[50,14,224,86,'#d2473a','アイス'],[304,14,160,86,'#e2ae48','パン'],[1130,14,200,86,'#5a9a9c','カメラ'],[1356,14,200,86,'#87678f','ピアノ']]).map(([x,y,l,H,c,t])=>affiche(x,y,l,H,c,t)).join('');
  // voyageurs
  const pers=P?[[{h:0,c:'#5b6b7a',c2:'#33404f',o:'m',a:'sac'},640,1.0,9]]:[[{h:0,c:'#5b6b7a',c2:'#33404f',o:'m',a:'sac'},1010,1.0,9],[{h:4,c:'#e9d9b8',c2:'#34588c',o:'m',a:''},1190,.98,0],[{h:1,hc:'#c9ced1',c:'#87678f',c2:'#e2ae48',o:'k',a:'lun'},1392,.94,-3]],ps=P?3.3:2.4;
  d+=pers.map(([o,x,s,g])=>assis(o,x,as+(P?96:72),ps*s,g)).join('')+furoshiki(P?640:1392,as+(P?20:14),P?1.0:.74,'#d2473a','#fbf0d6')+(P?'':S('M1166 '+(as-150)+'q24-34 48 0','none',.1)+T(`M1158 ${as-196}q32-44 64 0`,'#d2473a',8)+C(1158,as-190,11,'#d2473a',2)+C(1222,as-190,11,'#d2473a',2));
  return{w,h,d,f,p:P?{x:400,y:318,l:560}:{x:800,y:190,l:560},c:P?{x:270,y:as+34,s:3.4}:{x:560,y:as+30,s:2.5},sangles:(P?[130,270,410,550,690]:[90,200,310,420,530,640,900,1010,1120,1230,1340,1450]).map(x=>sangle(x,P?250:150,P?1.5:1)).join('')}};
// ---------- 3. Le vieux train en bois ----------
TR.bois=P=>{const w=P?800:1600,h=P?1560:900,f=P?{x:110,y:300,l:580,h:560}:{x:300,y:150,l:1000,h:400},hx=P?[[110,580]]:[[300,480],[820,480]],arc=(x,l,e=0)=>`M${x-e} ${f.y+f.h+e}V${f.y+56}Q${x-e} ${f.y-e} ${x+60} ${f.y-e}H${x+l-60}Q${x+l+e} ${f.y-e} ${x+l+e} ${f.y+56}V${f.y+f.h+e}z`,F=hx.map(([x,l])=>arc(x,l)).join(''),by=f.y+f.h;
  let d=trou(w,h,F,'#a56a3f')+(()=>{const g=rg(6);let e='',o='';for(let x=-10;x<w+20;x+=46)e+=`M${x} ${by+70}V${h}`;for(let i=0;i<90;i++){const y=g()*h;if(y>f.y-44&&y<by+44)continue;o+=T(`M${f1(g()*w)} ${f1(y)}q30-4 60 0t${f1(20+g()*50)} 2`,'#8a5430',2)}return o+E(e,1.3)})()+
    S(`M-20 ${by+44}H${w+20}v26H-20z`,'#7f4d2c',2.6)+ombre(`M-20 ${by+70}H${w+20}v16H-20z`,.25)+hx.map(([x,l])=>anneau(arc(x,l,30),arc(x,l),'#7f4d2c',3.2)+anneau(arc(x,l,10),arc(x,l),'#c08a55',2.2)+T(`M${x} ${f.y+f.h*.46}h${l}`,'#7f4d2c',13)+E(`M${x} ${f.y+f.h*.46-6}h${l}M${x} ${f.y+f.h*.46+7}h${l}`,1.2)+R(x+l/2-17,f.y+f.h*.46-9,34,18,K.ocre,1.8)).join('');
  // porte-bagages en filet
  const ry=P?176:96;d+=T(`M-20 ${ry}H${w+20}`,K.ocre,8)+E(`M-20 ${ry-4}H${w+20}M-20 ${ry+4}H${w+20}`,1.2)+(P?[[190,1.15,'#b98556'],[560,1.05,'#6f8f83']]:[[190,1.15,'#b98556'],[1380,1.2,'#8a5a3c'],[560,.95,'#6f8f83']]).map(([x,s,c])=>valise(x,ry-4,s,c)).join('')+furoshiki(P?390:360,ry-4,P?.95:1,'#34588c','#f2c14e')+(P?'':furoshiki(1190,ry-4,.95,K.rouge,'#fbf0d6')+chapeau(780,ry-6,1.1))+Array.from({length:Math.ceil(w/40)},(_,i)=>T(`M${i*40} ${ry}l20 30 20-30`,'#d9c79c',2.4)).join('')+T(`M-20 ${ry+30}H${w+20}`,'#d9c79c',2.4);
  // rideaux et lampe
  d+=hx.map(([x,l])=>rideau(x-34,f.y-12,f.h+30,'#5f8568')+rideau(x+l+34,f.y-12,f.h+30,'#5f8568',-1)+T(`M${x-46} ${f.y-14}h${l+92}`,K.ocre,7)+E(`M${x-46} ${f.y-18}h${l+92}M${x-46} ${f.y-10}h${l+92}`,1)).join('');
  const lx=P?400:800,ly=P?f.y-46:f.y+66;d+=P?'':S(`M${lx-9} ${ly-52}h18v20h-18z`,K.ocre,2)+S(`M${lx-34} ${ly+6}q0-40 34-40t34 40z`,K.ocre,2.6)+G(`M${lx-26} ${ly+6}h52q-4 46-26 46t-26-46z`,'#fbf0cf','#ffdc92',2.2)+S(`M${lx-6} ${ly+50}h12v10h-12z`,K.ocre,1.6);
  // sièges de velours, face à face
  const sy=P?h-640:h-440,sg=P?150:250;d+=[1,-1].map(q=>`<g transform="${q<0?`translate(${w} 0) scale(-1 1)`:''}">${S(`M-20 ${h+20}V${sy}q40-30 ${sg*.5}-18t${sg*.42} 60l14 ${h-sy}z`,'#4f7a5c',3.4)}${S(`M-20 ${sy+12}q36-22 ${sg*.42}-12 q16 6 18 18l-6 60H-20z`,'#fbf6e8',2.4)}${E(`M${sg*.3} ${sy+110}q10 ${(h-sy)*.4} 6 ${h-sy-120}M${sg*.62} ${sy+90}q14 ${(h-sy)*.4} 12 ${h-sy-120}`,1.4)}${[0,1,2,3].map(i=>C(sg*.46+i*4,sy+150+i*80,5,'#3a5f47',1.4)).join('')}${S(`M${sg*.7} ${h-(P?300:190)}h${P?56:120}q18 0 18 18v18h${P?-74:-138}z`,'#8a5430',2.8)}</g>`).join('');
  // tablette sous la fenêtre
  const ty=P?h-300:h-206,a=P?150:420,b=P?650:1180;d+=ombre(`M${a} ${ty+60}H${b}l-20 24H${a+20}z`,.25)+S(`M${a+40} ${ty-26}H${b-40}L${b} ${ty+44}H${a}z`,'#c08a55',3.2)+S(`M${a} ${ty+44}H${b}v15H${a}z`,'#8a5430',2.6)+E(`M${a+30} ${ty-6}H${b-28}M${a+16} ${ty+20}H${b-14}`,1)+S(`M${(a+b)/2-14} ${ty+59}h28V${h+20}h-28z`,'#7f4d2c',2.6)+
    (P?theiere(a+100,ty+16,1.15)+bento(a+286,ty+26,1.05):theiere(a+130,ty+14,1.1)+bento(a+350,ty+24,1.05)+baguettes(a+350,ty+38,1)+mandarines(b-250,ty+14,1)+carnet(b-122,ty+24,1.05));
  return{w,h,d,f,p:P?{x:400,y:246,l:420}:{x:800,y:f.y+f.h-56,l:200,haut:1},c:P?{x:662,y:h-306,s:3.1}:{x:1318,y:h-196,s:2.7}}};
// ---------- 4. Le petit train du bord de mer ----------
TR.mer=P=>{const w=P?800:1600,h=P?1560:900,f=P?{x:60,y:270,l:680,h:560}:{x:90,y:150,l:1420,h:370},n=P?2:4,g0=P?26:34,lw=(f.l-(n-1)*g0)/n,hx=Array.from({length:n},(_,i)=>[f.x+i*(lw+g0),lw]),F=hx.map(([x,l])=>rr(x,f.y,l,f.h,18)).join(''),by=f.y+f.h;
  let d=trou(w,h,F,'#f3ead2')+S(`M-20 ${by+36}H${w+20}V${h+20}H-20z`,'#5e9a86',3)+S(`M-20 ${by+30}H${w+20}v14H-20z`,'#d9b25a',2)+E(Array.from({length:Math.ceil(w/70)},(_,i)=>`M${i*70} ${by+44}V${h}`).join(''),1)+hx.map(([x,l])=>anneau(rr(x-16,f.y-16,l+32,f.h+32,28),rr(x,f.y,l,f.h,18),'#c08a55',3)+T(`M${x} ${f.y+f.h*.36}h${l}`,'#c08a55',12)+E(`M${x} ${f.y+f.h*.36-6}h${l}M${x} ${f.y+f.h*.36+6}h${l}`,1.2)+S(`M${x+2} ${f.y+4}h${l-4}v${f.h*.36-12}h${4-l}z`,'#dcecec',.01).replace('class="f"','class="s" opacity=".35"')).join('');
  const ry=P?206:104;d+=T(`M-20 ${ry}H${w+20}`,'#d9b25a',9)+E(`M-20 ${ry-4.500}H${w+20}M-20 ${ry+4.500}H${w+20}`,1.2);
  // affiche de plage, plan
  d+=P?affiche(60,60,250,100,'#5a9a9c','うみ')+affiche(490,60,250,100,'#e98f6a','なつ'):affiche(70,8,220,74,'#5a9a9c','うみ')+affiche(1310,8,220,74,'#e98f6a','なつ');
  // banquette de bois et coussins
  const as=P?h-330:h-196;d+=bois(P?20:50,by+66,w-(P?40:100),as-by-66,'#c9955f',{sens:'h',pas:P?44:30,sw:3})+(P?[60,430]:[90,460,830,1200]).map((x,i)=>S(rr(x,by+84,310,as-by-92,26),['#5b84b5','#7fa9c4'][i%2],2.8)+T(`M${x+20} ${by+104}h270M${x+20} ${as-30}h270`,'#fbf6e8',4)).join('')+S(`M${P?0:30} ${as}H${w-(P?0:30)}l12 44H${P?-12:18}z`,'#b98556',3.2)+S(`M${P?-12:18} ${as+44}H${w-(P?-12:18)}v18H${P?-12:18}z`,'#8a5a3c',2.6)+[P?70:130,w-(P?70:130),...(P?[]:[800])].map(x=>S(`M${x-12} ${as+62}h24V${h+20}h-24z`,'#6c4830',2.4)).join('');
  const fy=h-(P?120:50);d+=S(`M-20 ${fy}H${w+20}V${h+20}H-20z`,'#c9a06a',2.6)+E(`M-20 ${fy+24}H${w+20}`+Array.from({length:Math.ceil(w/160)},(_,i)=>`M${i*160+60} ${fy}v24M${i*160+130} ${fy+24}v40`).join(''),1.2);
  // carillon, pêcheur, seau, canne, chapeau
  const kx=P?400:800;d+=T(`M${kx} ${ry}v28`,'#5b6b7a',2)+S(`M${kx-26} ${ry+66}q0-40 26-40t26 40z`,'#bfe0e6',2.6)+S(`M${kx-14} ${ry+52}q6-10 16-6 0 10-16 6z`,K.rouge,1)+T(`M${kx} ${ry+66}v26`,'#5b6b7a',2)+S(`M${kx-10} ${ry+92}h20v46h-20z`,'#fdfaf1',1.8);
  d+=(P?assis({h:3,hc:'#8d99a6',c:'#5b84b5',c2:'#8a5a3c',o:'m',a:'cha'},628,as+110,3.3,-6)+seau(470,fy+34,1.25)+canne(740,fy+10,1.9):assis({h:3,hc:'#8d99a6',c:'#5b84b5',c2:'#8a5a3c',o:'m',a:'cha'},1240,as+78,2.5,-6)+assis({h:2,c:'#fbf6e8',c2:'#5a9a9c',o:'m',a:''},1050,as+78,2.4,0)+seau(1390,fy+22,1.05)+canne(1470,fy+10,1.65)+chapeau(880,as+12,1.25)+mandarines(720,as+12,.8));
  return{w,h,d,f,p:P?{x:400,y:0,l:0,bas:1}:{x:800,y:44,l:430},c:P?{x:250,y:as+30,s:3.5}:{x:420,y:as+26,s:2.6}}};
window.TRAIN=TR;window.FAB||={};
})();
// ---------- les portes : battant gauche, bord intérieur à droite (560 sur 1000) ----------
(()=>{const{S,R,T,E,O,X,C,rg,f1,bois}=DL,K=Kp,rr=(x,y,w,h,r)=>`M${x+r} ${y}h${w-2*r}q${r} 0 ${r} ${r}v${h-2*r}q0 ${r} ${-r} ${r}h${2*r-w}q${-r} 0 ${-r} ${-r}v${2*r-h}q0 ${-r} ${r} ${-r}z`;
const vitre=(x,y,w,h,r,c)=>S(rr(x-22,y-22,w+44,h+44,r+16),c,3.4)+S(rr(x,y,w,h,r),'#cfe2e4',2.8)+`<path class="s" d="M${x+w*.2} ${y+h-20}L${x+w*.62} ${y+16}h${w*.18}L${x+w*.38} ${y+h-20}z" fill="#fff" opacity=".5"/>`;
const joint=c=>S('M536-10h34V1010h-34z',c,2.6)+E('M546-10V1010',1.2);
window.PORTES={shin:()=>S('M-10-10H570V1010H-10z','#f1eada',2)+S('M-10 640H570v44H-10z','#4a74a8',2.6)+S('M-10 700H570v12H-10z','#d9b25a',1.6)+vitre(170,170,250,330,60,'#ddd3bd')+S(rr(470,520,40,110,14),'#aeb7b5',2.4)+joint('#5b6b7a')+E('M60-10V1010',1.2),
 metro:()=>S('M-10-10H570V1010H-10z','#d9ddd8',2)+S('M-10 690H570v36H-10z','#c9382b',2.6)+vitre(120,150,330,450,26,'#b9c0bb')+S('M200 640h170v36H200z','#f2d25a',2)+X(285,667,'ドア に ごちゅうい',20,'#26303d')+joint('#33404f'),
 bois:()=>bois(-10,-10,580,1020,'#a56a3f',{pas:58,sw:2})+S('M40 640H510V950H40z','#96603a',3)+S('M80 680H470V910H80z','#a97146',2.6)+vitre(100,120,340,430,18,'#7f4d2c')+T('M270 120V550M100 335H440','#7f4d2c',13)+E('M263 120V550M277 120V550M100 328H440M100 342H440',1.2)+S(rr(470,560,34,90,10),K.ocre,2.4)+C(487,690,15,K.ocre,2.4)+joint('#6c4830'),
 mer:()=>S('M-10-10H570V560H-10z','#f3ead2',2)+S('M-10 560H570V1010H-10z','#5e9a86',2.6)+S('M-10 548H570v18H-10z','#d9b25a',2)+vitre(100,130,340,340,20,'#c08a55')+E('M130 600V1000M250 600V1000M370 600V1000',1.4)+S(rr(462,470,40,96,12),K.ocre,2.4)+joint('#7a5540')};
FAB.portes=async()=>{for(const k in PORTES)await peint('d_'+k,PORTES[k](),{x:0,y:0,w:560,h:1000,ech:1.25,graine:k.length*3,gros:2.2,fleur:.3,lavis:.75,q:.78})}})();
