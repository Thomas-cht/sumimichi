// Atelier : transforme un dessin à plat (SVG) en encre et aquarelle, puis l'enregistre en webp.
// Classes des formes : f = remplie et cernée, l = trait de couleur, i = trait d'encre seul, s = ombre douce, g = lumière (allumée la nuit), t = texte
(()=>{
const V=getComputedStyle(document.documentElement);
const resout=s=>s.replace(/var\(--([\w]+)(?:,[^()]*(?:\([^)]*\))?[^()]*)?\)/g,(m,k)=>V.getPropertyValue('--'+k).trim()||'#888');
let POLICE='';
async function police(texte){const u='https://fonts.googleapis.com/css2?family=Yuji+Syuku&text='+encodeURIComponent([...new Set(texte)].join(''));const c=await(await fetch(u)).text(),f=c.match(/url\((https:[^)]+)\)/)?.[1];if(!f)return;const b=new Uint8Array(await(await fetch(f)).arrayBuffer());let s='';b.forEach(x=>s+=String.fromCharCode(x));POLICE=`@font-face{font-family:Enseigne;src:url(data:font/woff2;base64,${btoa(s)})}`}
window.police=police;
// ---------- bruit ----------
function bruit(w,h,pas,graine,oct=3,tx=0){// champ de bruit doux entre 0 et 1 ; tx = période horizontale en pixels pour les bandes qui se répètent
  const o=new Float32Array(w*h);let amp=1,som=0,p=pas;for(let k=0;k<oct;k++){const nx=tx?Math.max(1,Math.round(tx/p)):Math.ceil(w/p)+2,ny=Math.ceil(h/p)+2,px=tx?tx/nx:p;let g=(graine*7919+k*104729)%2147483647||1;const r=()=>(g=g*16807%2147483647)/2147483647;const L=new Float32Array((nx+1)*(ny+1));for(let i=0;i<L.length;i++)L[i]=r();if(tx)for(let y=0;y<=ny;y++)L[y*(nx+1)+nx]=L[y*(nx+1)];
    const X0=new Int32Array(w),FX=new Float32Array(w);for(let x=0;x<w;x++){const u=(x/px)%nx,a=u|0,f=u-a;X0[x]=a;FX[x]=f*f*(3-2*f)}
    for(let y=0;y<h;y++){const v=y/p,b=v|0,f=v-b,fy=f*f*(3-2*f),A=b*(nx+1),B=A+nx+1;for(let x=0;x<w;x++){const a=X0[x],fx=FX[x],t=L[A+a]+(L[A+a+1]-L[A+a])*fx,q=L[B+a]+(L[B+a+1]-L[B+a])*fx;o[y*w+x]+=(t+(q-t)*fy)*amp}}
    som+=amp;amp*=.5;p/=2}
  for(let i=0;i<o.length;i++)o[i]/=som;return o}
function flou(src,w,h,r,n=4){// flou de boîte répété deux fois, sur n canaux
  r=Math.max(1,Math.round(r));let a=src,b=new Float32Array(src.length);for(let it=0;it<2;it++){for(let y=0;y<h;y++)for(let c=0;c<n;c++){let s=0;const L=y*w;for(let x=-r;x<=r;x++)s+=a[(L+Math.min(w-1,Math.max(0,x)))*n+c];for(let x=0;x<w;x++){b[(L+x)*n+c]=s/(2*r+1);s+=a[(L+Math.min(w-1,x+r+1))*n+c]-a[(L+Math.max(0,x-r))*n+c]}}
    const d=new Float32Array(src.length);for(let x=0;x<w;x++)for(let c=0;c<n;c++){let s=0;for(let y=-r;y<=r;y++)s+=b[(Math.min(h-1,Math.max(0,y))*w+x)*n+c];for(let y=0;y<h;y++){d[(y*w+x)*n+c]=s/(2*r+1);s+=b[(Math.min(h-1,y+r+1)*w+x)*n+c]-b[(Math.max(0,y-r)*w+x)*n+c]}}a=d}return a}
// ---------- rendu ----------
const STY={F:'.i{display:none}.f,.g,.s,.t{stroke:none!important}',I:'.f,.g{fill:#fff!important;stroke:#000;stroke-linejoin:round;stroke-linecap:round}.i{fill:none!important;stroke:#000;stroke-linejoin:round;stroke-linecap:round}.l,.s,.t{display:none}',L:'.f{fill:#000!important;stroke:none!important}.l{stroke:#000!important}.t{fill:#000!important}.i,.s{display:none}.g{stroke:none!important;fill:var(--lit)!important}'};
async function trame(inner,o,mode){const W=Math.round(o.w*o.ech),H=Math.round(o.h*o.ech),svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${o.x} ${o.y} ${o.w} ${o.h}"><style>${POLICE}.t{font-family:Enseigne,serif}${STY[mode]}</style>${inner}</svg>`;
  const u=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'})),im=new Image();im.src=u;await im.decode();if(POLICE)await new Promise(r=>setTimeout(r,30));const c=new OffscreenCanvas(W,H),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);URL.revokeObjectURL(u);return x.getImageData(0,0,W,H)}
const pre=d=>{const o=new Float32Array(d.length);for(let i=0;i<d.length;i+=4){const a=d[i+3]/255;o[i]=d[i]/255*a;o[i+1]=d[i+1]/255*a;o[i+2]=d[i+2]/255*a;o[i+3]=a}return o};
function lire(a,w,h,x,y,out,tx){// lecture bilinéaire
  if(tx){x=((x%tx)+tx)%tx}else x=x<0?0:x>w-1.001?w-1.001:x;y=y<0?0:y>h-1.001?h-1.001:y;const X=x|0,Y=y|0,f=x-X,g=y-Y,x1=tx&&X+1>=tx?0:Math.min(w-1,X+1),i=(Y*w+X)*4,j=(Y*w+x1)*4,k=((Y+1)*w+X)*4,l=((Y+1)*w+x1)*4;for(let c=0;c<4;c++)out[c]=(a[i+c]*(1-f)+a[j+c]*f)*(1-g)+(a[k+c]*(1-f)+a[l+c]*f)*g}
// Le cœur : renvoie un canvas par variante (j jour, s soir, n nuit)
async function aquarelle(inner,o){inner=resout(inner);o={ech:2,graine:7,trem:1,encre:1,lavis:1,fleur:1,gros:1,var:['j'],...o};const s=o.ech,F0=await trame(inner,o,'F'),w=F0.width,h=F0.height,tx=o.tuile?w:0,I0=await trame(inner,o,'I'),lum=/class="g/.test(inner)&&o.var.some(v=>v!=='j'),L0=lum?await trame(inner,o,'L'):null;
  const F=pre(F0.data),I=pre(I0.data),L=lum?pre(L0.data):null,N=w*h,g=o.graine;
  const a1=bruit(w,h,70*s,g,2,tx),a2=bruit(w,h,70*s,g+11,2,tx),b1=bruit(w,h,13*s,g+3,2,tx),b2=bruit(w,h,13*s,g+17,2,tx),pig=bruit(w,h,95*s*o.gros,g+29,4,tx),gr=bruit(w,h,1.7*s,g+41,2,tx),ep=bruit(w,h,20*s,g+53,2,tx);
  const D=new Float32Array(N*4),px=[0,0,0,0];for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const dx=((a1[i]-.5)*5+(b1[i]-.5)*2.4)*s*o.trem+1.2*s*o.trem,dy=((a2[i]-.5)*5+(b2[i]-.5)*2.4)*s*o.trem+.8*s*o.trem;lire(F,w,h,x-dx,y-dy,px,tx);D.set(px,i*4)}
  const B=flou(D,w,h,3.4*s);// bords plus foncés : là où la couleur s'arrête, le pigment s'accumule
  const enc=new Float32Array(N);{const J=new Float32Array(N);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const dx=((a2[i]-.5)*3.4+(b2[i]-.5)*1.9)*s*o.trem,dy=((a1[i]-.5)*3.4+(b1[i]-.5)*1.9)*s*o.trem;lire(I,w,h,x+dx,y+dy,px,tx);J[i]=px[3]>.02?Math.max(0,px[3]-(px[0]+px[1]+px[2])/3):0}
    const K=flou(J,w,h,Math.max(1,.45*s),1);for(let i=0;i<N;i++){if(K[i]<.015)continue;const t=.42+(ep[i]-.5)*.5,v=(K[i]-t+.17)/.34;enc[i]=(v<=0?0:v>=1?1:v*v*(3-2*v))*(.82+.18*(1-gr[i]))*o.encre}}
  const base=new Float32Array(N*4);for(let i=0;i<N;i++){const j=i*4,a=D[j+3];if(a<.004&&enc[i]<.004)continue;const ia=a>.001?1/a:0;let r=D[j]*ia,v=D[j+1]*ia,b=D[j+2]*ia;const e=Math.min(1,(Math.abs(D[j]-B[j])+Math.abs(D[j+1]-B[j+1])+Math.abs(D[j+2]-B[j+2]))*.55+Math.max(0,a-B[j+3])*.55),l=.3*r+.59*v+.11*b;
    const p=(pig[i]-.5)*o.lavis,cl=Math.max(0,p)*1.15*(1-l*.55),fo=Math.max(0,-p)*1.05;let m=1-fo*(.13+.87*(1-l))-e*.42*o.lavis-(gr[i]-.5)*.17*o.lavis*(1.15-l);const q=(pig[i]-.57)/.009;m-=Math.exp(-q*q)*.085*o.lavis*o.fleur;
    r=(r+(1-r)*cl)*m;v=(v+(1-v)*cl)*m;b=(b+(.97-b)*cl)*m;const k=enc[i],A=Math.max(a,k);r=r*(1-k)+.115*k;v=v*(1-k)+.15*k;b=b*(1-k)+.215*k;base[j]=r;base[j+1]=v;base[j+2]=b;base[j+3]=A}
  if(o.neige){// une couche de neige sur tout ce qui regarde le ciel
    const Y=new Float32Array(w).fill(-1);for(let x=0;x<w;x++)for(let y=0;y<h;y++)if(D[(y*w+x)*4+3]>.55){Y[x]=y;break}
    const m=Math.round(5*s),ok=new Uint8Array(w);for(let x=0;x<w;x++){if(Y[x]<0)continue;let n=0;for(let k=-m;k<=m;k++){const q=Y[x+k];if(q>=0&&Math.abs(q-Y[x])<7*s)n++}ok[x]=n>m*1.2?1:0}
    for(let x=0;x<w;x++){if(!ok[x])continue;let a=0;while(a<4*s&&ok[x-a-1])a++;let b=0;while(b<4*s&&ok[x+b+1])b++;const bord=Math.min(1,Math.min(a,b)/(4*s)+.15),g1=Math.abs((Y[Math.min(w-1,x+3)]<0?Y[x]:Y[Math.min(w-1,x+3)])-(Y[Math.max(0,x-3)]<0?Y[x]:Y[Math.max(0,x-3)]))/6,raide=1/(1+g1*.9),n=a1[Math.min(N-1,(40*s|0)*w+x)],n2=b1[Math.min(N-1,(20*s|0)*w+x)],ep_=(6+n*7+n2*4)*s*o.neige*Math.sqrt(bord)*raide,haut=ep_*.55,basse=ep_*(.7+n2*.9);
      for(let y=Math.max(0,Math.floor(Y[x]-haut-1.4*s));y<Math.min(h,Y[x]+basse+1.2*s);y++){const i=y*w+x,j=i*4,dh=y-(Y[x]-haut),db=(Y[x]+basse)-y;const enc_=dh<1.1*s?Math.max(0,1-Math.abs(dh)/(1.1*s))*.8:db<.9*s?Math.max(0,1-Math.abs(db)/(.9*s))*.42:0;if(dh<0||db<0){if(enc_>.05){base[j]=base[j]*(1-enc_)+.115*enc_;base[j+1]=base[j+1]*(1-enc_)+.15*enc_;base[j+2]=base[j+2]*(1-enc_)+.215*enc_;base[j+3]=Math.max(base[j+3],enc_)}continue}const q=1-Math.max(0,1-db/(ep_*.5))*.13-(gr[i]-.5)*.03;base[j]=(.968*q-.012)*(1-enc_)+.115*enc_;base[j+1]=.984*q*(1-enc_)+.15*enc_;base[j+2]=.995*(1-enc_)+.215*enc_;base[j+3]=1;if(L){const c=j;L[c]=L[c+1]=L[c+2]=0;L[c+3]=1}}}}
  let E=null,H=null;if(lum){E=new Float32Array(N*4);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const dx=((a1[i]-.5)*5+(b1[i]-.5)*2.4)*s*o.trem+1.2*s*o.trem,dy=((a2[i]-.5)*5+(b2[i]-.5)*2.4)*s*o.trem+.8*s*o.trem;lire(L,w,h,x-dx,y-dy,px,tx);const k=1-enc[i]*.8;E[i*4]=px[0]*k;E[i*4+1]=px[1]*k;E[i*4+2]=px[2]*k;E[i*4+3]=Math.max(px[0],px[1],px[2])*k}H=flou(E,w,h,(o.halo||13)*s)}
  const R={};for(const va of o.var){const c=new OffscreenCanvas(w,h),x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;for(let i=0;i<N;i++){const j=i*4;let r=base[j],v=base[j+1],b=base[j+2],a=base[j+3];if(va!=='j'){const l=.3*r+.59*v+.11*b;if(va==='n'){r=(r*.72+l*.28)*.40;v=(v*.72+l*.28)*.47;b=(b*.72+l*.28)*.74+.02}else{r=r*.98;v=(v*.9+l*.1)*.80;b=(b*.86+l*.14)*.75+.015}
      if(E){const f=(va==='n'?.97:.86)*(.9+pig[i]*.18),k=Math.min(1,E[j+3]*(va==='n'?1:.9));r=r*(1-k)+E[j]*f;v=v*(1-k)+E[j+1]*f;b=b*(1-k)+E[j+2]*f;const hk=(va==='n'?.95:.55)*(1-k*.93),hr=H[j]*hk,hv=H[j+1]*hk*.86,hb=H[j+2]*hk*.6,ha=Math.min(1,Math.max(hr,hv)*1.1);r=(r*a+hr)/Math.max(.001,Math.max(a,ha));v=(v*a+hv)/Math.max(.001,Math.max(a,ha));b=(b*a+hb)/Math.max(.001,Math.max(a,ha));a=Math.max(a,ha)}}
      d[j]=r*255;d[j+1]=v*255;d[j+2]=b*255;d[j+3]=a*255}x.putImageData(im,0,0);R[va]=c}
  return R}
window.aquarelle=aquarelle;
// Ajoute les classes aux anciens dessins à plat (sans classe), pour les cerner d'encre
window.classe=(svg,ep=1.1)=>{const d=new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">${svg}</svg>`,'image/svg+xml');
  d.querySelectorAll('use').forEach(u=>{const s=document.querySelector(u.getAttribute('href'))||new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${TREE}</svg>`,'image/svg+xml').querySelector(u.getAttribute('href'));if(!s)return;const vb=s.getAttribute('viewBox').split(' ').map(Number),k=u.getAttribute('width')/vb[2],g=d.createElementNS(NS,'g');g.setAttribute('transform',`translate(${+u.getAttribute('x')-vb[0]*k} ${+u.getAttribute('y')-vb[1]*k}) scale(${k})`);g.innerHTML=s.innerHTML;u.replaceWith(g)});
  d.querySelectorAll('path,rect,circle,ellipse').forEach(e=>{if(e.closest('defs,clipPath,symbol'))return;if(e.getAttribute('class')&&/^(f|l|i|s|g|t)$/.test(e.getAttribute('class')))return;const fi=e.getAttribute('fill')||'#000',st=e.getAttribute('stroke'),sombre=/^#0b1a33$/i.test(fi);if(e.classList.contains('lum')){e.setAttribute('class','g');e.setAttribute('style','--lit:#ffd27a;stroke-width:'+ep);return}
    if(fi==='none'){e.setAttribute('class','l');return}if(sombre||e.getAttribute('opacity')){e.setAttribute('class','s');return}e.setAttribute('class','f');e.style.strokeWidth=ep});
  d.querySelectorAll('text').forEach(e=>e.setAttribute('class','t'));d.querySelectorAll('symbol').forEach(e=>e.remove());return new XMLSerializer().serializeToString(d.documentElement).replace(/^<svg[^>]*>|<\/svg>$/g,'')};
window.graver=async(nom,cv,q=.8,essai)=>{const b=await cv.convertToBlob({type:'image/webp',quality:q});const r=await fetch(`/img?n=${nom}.webp${essai?'&essai=1':''}`,{method:'POST',body:b});if(!r.ok)throw 'gravure '+nom;return b.size};
window.TAILLES={};
window.peint=async(nom,inner,o)=>{const R=await aquarelle(inner,o);for(const[v,c]of Object.entries(R))TAILLES[nom+(v==='j'?'':'_'+v)]=await graver(nom+(v==='j'?'':'_'+v),c,o.q||.8,o.essai);return R};
// planche de contrôle
window.planche=(...cs)=>{let p=document.querySelector('#pl');if(!p){p=document.createElement('div');p.id='pl';p.style.cssText='position:fixed;inset:0;z-index:999;background:#e9e2cf;overflow:auto;display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;padding:10px';document.body.append(p)}p.innerHTML='';for(const c of cs){const k=document.createElement('canvas');k.width=c.width;k.height=c.height;k.getContext('2d').drawImage(c,0,0);k.style.width=c.width/2+'px';p.append(k)}return p};
})();
