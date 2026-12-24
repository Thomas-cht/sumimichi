// Neuf jours de vie d'un élève, pour une durée donnée : missions, étapes, étoiles, clients, minutes
window.vie=async(m,jours=9,err=.12)=>{localStorage.clear();S=blank();S.pace={m,t:1};SET.train=false;refresh();RUN=null;const rep=[];const jp0=__off;
 for(let d=0;d<jours;d++){VOICE=d%2?{name:'faux'}:null;location.hash='#carte';await __sl(40);const q0=quests().map(q=>q.k+':'+q.g).join(),out=[];let eta=0,sec=0;
  for(const q of quests()){let t=0;while(!quests().find(x=>x.k===q.k).done&&t<6){t++;
     if(q.k==='gm')playGame(Object.keys(GAMES).filter(k=>HAVE[k]())[d%5]);else if(q.k==='cl')servir();else{const v=upNext();if(q.k==='et'||signs().length<5&&/^(tr|rd)$/.test(q.k))start(v.id);else goQuest(q.k)}
     for(let i=0;i<400&&!RUN;i++)await __sl(5);if(!RUN){out.push(q.k+' NE DÉMARRE PAS');break}
     const r0=RUN,i0=r0.i;const o=await play({err,jit:1.7});if(o.stuck){out.push('BLOQUÉ '+o.stuck);RUN=null}sec+=r0.q.slice(i0,r0.i).reduce((a,e)=>a+secs(e),0);if(document.querySelector('#suite')){eta++}await __sl(20)}
    out.push(`${q.k} ${quests().find(x=>x.k===q.k).n}/${q.g}${t>1?' en '+t:''}`)}
  rep.push(`J${d+1} [${q0}] ${out.join(', ')} | étapes ${eta} | ~${Math.round(sec/60)} min | signes ${signs().length} | étoiles ${signs().map(star5).join('')} | tampon ${S.stamps[day()]} | ${bourse()} pièces | niveaux ${Object.keys(S.levels).length} | en cours ${Object.keys(S.part).filter(enCours).map(k=>k+' étape '+partNo(k)).join()}`);__off+=864e5}
 __off=jp0;return rep};
