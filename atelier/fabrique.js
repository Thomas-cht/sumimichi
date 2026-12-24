// Fabrique toutes les images de l'application. Chaque lot est indépendant.
(()=>{
const SAI=['printemps','ete','automne','hiver'],L={};const h=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))%9973,7);
const FV={x:-150,y:-300,w:300,h:310,ech:2.1},TV={x:-72,y:-160,w:144,h:168,ech:2.2},HV={x:-52,y:-154,w:104,h:162,ech:2.2},MV={x:-128,y:-182,w:256,h:190,ech:3.2};
L.facades=async()=>{for(const k of Object.keys(FACA)){await peint('f_'+k,FACA[k](),{...FV,graine:h(k),var:['j','s','n'],q:.78});await peint('f_'+k+'_neige',FACA[k](),{...FV,graine:h(k),neige:1,var:['j','s','n'],q:.78})}};
L.objets=async()=>{for(const k of Object.keys(THING)){if(k==='arbre')continue;const v=/lampion|toro|distri/.test(k)?['j','n']:['j'];await peint('t_'+k,classe(THING[k](),1.8),{...TV,graine:h(k),var:v,q:.8});if(!/chaton|bonhomme|mouette|carpes/.test(k))await peint('t_'+k+'_neige',classe(THING[k](),1.8),{...TV,graine:h(k),neige:.8,var:v,q:.8})}};
L.arbres=async()=>{for(const s of SAI){await peint('a_arbre_'+s,DECO.arbre(s,s==='hiver'?5:3),{x:-105,y:-214,w:210,h:221,ech:2,q:.8});await peint('a_pin_'+s,DECO.pin(s),{x:-92,y:-202,w:184,h:209,ech:2,q:.8});await peint('a_buisson_'+s,DECO.buisson(s),{x:-62,y:-56,w:124,h:62,ech:2,q:.8});await peint('z_'+s,DECO.branche(s),{x:-10,y:-64,w:560,h:236,ech:1.6,q:.8})}};
L.monuments=async()=>{for(const k of Object.keys(SPOT)){await peint('m_'+k,classe(SPOT[k](),.9),{...MV,graine:h(k),trem:.45,gros:.6,q:.78});await peint('m_'+k+'_neige',classe(SPOT[k](),.9),{...MV,graine:h(k),trem:.45,gros:.6,neige:.55,q:.78})}};
const BV={x:0,y:-460,w:2400,h:470,ech:1.2,tuile:1,var:['j','n'],q:.72,fleur:.7,gros:1.5};
L.bandes=async(l)=>{for(const k of l||Object.keys(DECO.bandes))for(const s of /ville|neon/.test(k)?['']:SAI)await peint('b_'+k+(s?'_'+s:''),DECO.bandes[k](s),{...BV,graine:h(k)})};
L.sols=async()=>{for(const k of Object.keys(DECO.sols))await peint('g_'+k,DECO.sols[k](),{x:0,y:0,w:1200,h:150,ech:1.4,tuile:1,var:['j','s','n'],fleur:.35,gros:1.4,q:.74,graine:h(k)});
  const r=DL.rg(5);let d='M0 -6';for(let x=0;x<1200;x+=60)d+=`Q${x+30} ${-14-r()*8} ${x+60} -6`;d+='V20';for(let x=1200;x>0;x-=80)d+=`Q${x-40} ${26+r()*26} ${x-80} ${14+(x>80?r()*10:6)}`;const tas=[0,1,2,3,4,5,6,7].map(()=>{const x=60+r()*1040,y=50+r()*70,a=40+r()*60;return DL.S(`M${x-a} ${y}q${a*.4} ${-12} ${a} ${-10}t${a} 10q${-a*.5} 10 ${-a} 9t${-a}-9z`,'#f7fafb',1)}).join('');
  await peint('g_neige',DL.S(d+'z','#f9fbfc',1.4)+tas,{x:0,y:-26,w:1200,h:170,ech:1.4,tuile:1,var:['j','n'],q:.76})};
L.ciels=async()=>{for(const m of ['jour','aube','soir','nuit'])await peint('c_'+m,DECO.ciel(m),{x:0,y:0,w:1600,h:900,ech:.95,trem:.5,lavis:.55,fleur:.25,gros:2.4,q:.76,graine:h(m)})};
L.loin=async()=>{for(const k of ['fuji','monts'])await peint('l_'+k,DECO.loin[k](),{...BV,y:-350,h:362,ech:1,graine:h(k)})};
const flouH=async(nom,inner,o)=>{const R=await aquarelle(inner,o);for(const[v,c]of Object.entries(R)){const k=new OffscreenCanvas(c.width,c.height),x=k.getContext('2d');for(let i=-3;i<=3;i++){x.globalAlpha=1/(i+4);x.drawImage(c,i*2.2,0)}TAILLES[nom+(v==='j'?'':'_'+v)]=await graver(nom+(v==='j'?'':'_'+v),k,.7)}};
L.pres=async()=>{const o={x:0,y:-404,w:2400,h:414,ech:.9,tuile:1,var:['j','n'],gros:1.4};for(const s of SAI)await flouH('p_champ_'+s,DECO.pres.champ(s),o);await flouH('p_ville',DECO.pres.ville(),o);await flouH('p_tunnel',DECO.pres.tunnel(),{...o,var:['j']});
  await peint('q_quai',DECO.quai(),{x:-900,y:-404,w:1800,h:464,ech:1.15,var:['j','s','n'],q:.76,gros:1.4,fleur:.5})};
L.trains=async(l)=>{for(const k of l||Object.keys(TRAIN))for(const P of [false,true]){const t=TRAIN[k](P),o={x:0,y:0,w:t.w,h:t.h,ech:P?1.3:1.12,graine:h(k),gros:2.4,fleur:.25,lavis:.75,var:['j','s'],q:.78,halo:30};await peint(`w_${k}_${P?'P':'L'}`,t.d,o);if(t.sangles)await peint(`w_sangles_${P?'P':'L'}`,t.sangles,{...o,y:P?200:120,h:P?260:150,var:['j']})}};
L.gens=async()=>{for(const[id,o]of Object.entries(TOWN))for(const[i,g]of o.gens.entries())await peint(`h_${id}${i}`,classe(person(g[1]),1.7),{...HV,graine:h(id)+i,trem:.7,gros:.9,lavis:.5,fleur:.2,q:.82});
  for(const[i,o]of[{h:0,c:'#4d6a8a',c2:'#26334d',o:'m',a:'sac'},{h:2,c:'#e07f98',c2:'#fbfaf4',o:'k'},{h:4,c:'#5f8f56',c2:'#26334d',o:'m'}].entries())await peint('h_pas'+i,classe(person(o),1.7),{...HV,graine:40+i,trem:.7,gros:.9,lavis:.5,fleur:.2,q:.82})};
window.FAB=Object.assign(L,window.FAB||{});
window.fab=(...l)=>{window.__f={fait:[],err:null,fini:0};return(async()=>{try{for(const k of l){await L[k]();__f.fait.push(k)}}catch(e){__f.err=(e.stack||e)+''}__f.fini=1})()};
})();
