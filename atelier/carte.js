// La grande carte peinte : un ciel par heure, un pays par saison (jour et nuit), les gares et les animaux
(()=>{
const h=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))%9973,7);
FAB.carte=async()=>{const d=document.documentElement;for(const s of ['hiver','printemps','ete','automne']){d.dataset.saison=s;NOW.saison=s;NOW.moment='jour';d.dataset.moment='jour';
    let v=mapPlat(()=>'off');v=v.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
    await peint('map_'+s,classe(v,2),{x:0,y:0,w:MW,h:MH,ech:.72,graine:h(s),gros:3.4,fleur:.5,lavis:.8,trem:1.3,var:['j','n'],q:.72})}};
FAB.cielcarte=async()=>{for(const m of ['jour','aube','soir','nuit'])await peint('k_'+m,DECO.ciel(m,MW,640,mx(2560)),{x:0,y:0,w:MW,h:640,ech:.5,trem:.6,lavis:.5,fleur:.2,gros:3,q:.74,graine:h(m)+1})};
FAB.gares=async()=>{for(const k of Object.keys(SPOT))for(const n of [0,1])await peint('u_'+k+(n?'_neige':''),classe(SPOT[k](),1.3),{x:-128,y:-182,w:256,h:190,ech:1.7,graine:h(k),trem:.7,gros:.6,q:.8,...(n?{neige:.6}:{})});
  const FT=L_('M-90-6v-92M90-6v-92','wo',6)+L_('M-90-96Q0-58 90-96','wo',3)+[-66,-40,-14,14,40,66].map((x,i)=>lamp(x,-68+Math.abs(x)*-.18+12,1.35)).join('')+at(-44,-4,.8,R_(-34,-46,68,46,'w')+P_('M-44-74h88l8 30H-52z','rd')+P_('M-26-74h18l-2 30h-20zM10-74h18l6 30H14z','w'))+at(44,-4,.8,R_(-34,-46,68,46,'w')+P_('M-44-74h88l8 30H-52z','c1')+P_('M-26-74h18l-2 30h-20zM10-74h18l6 30H14z','w'));
  await peint('u_fete',classe('<ellipse cx="0" cy="-4" rx="118" ry="20" fill="#e6d7b0"/>'+FT,1.3),{x:-128,y:-182,w:256,h:210,ech:1.7,trem:.7,gros:.6,q:.8});await peint('u_salon',FACA.the(),{x:-150,y:-240,w:300,h:250,ech:1.45,q:.8});await peint('u_salon_neige',FACA.the(),{x:-150,y:-240,w:300,h:250,ech:1.45,q:.8,neige:1})};
FAB.betes=async()=>{for(const[i,[k,,,,s]]of DECOR.entries()){if(!s)continue;const vb=s.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number),inner=s.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');await peint('x_'+k+(k==='bateau'?i:''),classe(inner,1.5),{x:vb[0]-3,y:vb[1]-3,w:vb[2]+6,h:vb[3]+6,ech:2,trem:.6,gros:.6,graine:i+3,q:.82})}};
})();
