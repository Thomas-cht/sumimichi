// Ambiance sonore fabriquée sur place (aucun fichier) : vent, eau, oiseaux, grillons, pinceau, tampon.
const AMB={ctx:null,out:null,place:'',bus:null,ink:null,timers:[]};
{
  const buf=c=>{const b=c.createBuffer(1,c.sampleRate*4,c.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}for(let i=0;i<4000;i++){const t=i/4000;d[i]=d[i]*t+d[d.length-4000+i]*(1-t)}return b};
  const noise=(type,f,q,g,to)=>{const c=AMB.ctx,s=c.createBufferSource(),b=c.createBiquadFilter(),v=c.createGain();s.buffer=AMB.buf;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;v.gain.value=g;s.connect(b).connect(v).connect(to);s.start(0,Math.random()*3);return{s,b,v}};
  const swell=(p,min,max,t)=>{const c=AMB.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.value=1/t;g.gain.value=(max-min)/2;p.value=(max+min)/2;o.connect(g).connect(p);o.start()};
  const chirp=(f,g,n)=>{const c=AMB.ctx,t=c.currentTime;for(let i=0;i<n;i++){const o=c.createOscillator(),v=c.createGain(),a=t+i*.16;o.frequency.setValueAtTime(f*(1+Math.random()*.1),a);o.frequency.exponentialRampToValueAtTime(f*1.35,a+.07);o.frequency.exponentialRampToValueAtTime(f*.9,a+.13);v.gain.setValueAtTime(0,a);v.gain.linearRampToValueAtTime(g,a+.03);v.gain.linearRampToValueAtTime(0,a+.14);o.connect(v).connect(AMB.bus);o.start(a);o.stop(a+.16)}};
  const cricket=()=>{const c=AMB.ctx,t=c.currentTime;for(let i=0;i<9;i++){const o=c.createOscillator(),v=c.createGain(),a=t+i*.055;o.frequency.value=4300;v.gain.setValueAtTime(0,a);v.gain.linearRampToValueAtTime(.012,a+.012);v.gain.linearRampToValueAtTime(0,a+.04);o.connect(v).connect(AMB.bus);o.start(a);o.stop(a+.05)}};
  const later=(f,a,b)=>{const id=setTimeout(()=>{if(AMB.bus&&!document.hidden)f();later(f,a,b)},a+Math.random()*(b-a));AMB.timers.push(id)};
  AMB.start=()=>{
    if(!SET.amb)return;
    if(!AMB.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AMB.ctx=new C();AMB.buf=buf(AMB.ctx);AMB.out=AMB.ctx.createGain();AMB.out.gain.value=.9;AMB.out.connect(AMB.ctx.destination)}
    AMB.ctx.resume().catch(()=>{});if(AMB.bus)return;
    const c=AMB.ctx;AMB.bus=c.createGain();AMB.bus.gain.value=0;AMB.bus.connect(AMB.out);AMB.bus.gain.linearRampToValueAtTime(1,c.currentTime+2);
    const v=noise('lowpass',NOW.saison==='hiver'?520:380,.4,.1,AMB.bus);swell(v.v.gain,.03,.15,11);
    AMB.water=noise('bandpass',950,.7,0,AMB.bus);
    AMB.rail=noise('lowpass',210,.6,0,AMB.bus);
    AMB.ink=noise('bandpass',2600,.6,0,AMB.out);
    if(NOW.moment!=='nuit'&&NOW.saison!=='hiver')later(()=>chirp(2200+Math.random()*1200,.02,2+(Math.random()*3|0)),3500,11000);
    else if(NOW.saison==='hiver')later(()=>chirp(1500+Math.random()*200,.012,1),9000,22000);
    if(dark()&&(NOW.saison==='ete'||NOW.saison==='automne'))later(cricket,900,2600);
    AMB.set(AMB.place)};
  AMB.stop=()=>{AMB.timers.splice(0).forEach(clearTimeout);const b=AMB.bus;clearInterval(AMB.clac);if(!b)return;AMB.bus=null;b.gain.cancelScheduledValues(0);b.gain.setTargetAtTime(0,AMB.ctx.currentTime,.2);setTimeout(()=>{b.disconnect();if(!AMB.bus)AMB.ctx.suspend().catch(()=>{})},900)};
  // salon : l'eau qui frémit ; train : le roulement ; ailleurs, seulement l'air
  AMB.set=p=>{AMB.place=p;if(!AMB.bus)return;const t=AMB.ctx.currentTime;AMB.water.v.gain.setTargetAtTime(p==='salon'?.1:0,t,.6);AMB.rail.v.gain.setTargetAtTime(p==='train'?.5:0,t,p==='train'?.7:.5);clearInterval(AMB.clac);if(p==='train')AMB.clac=setInterval(()=>{if(AMB.bus&&!document.hidden){tap(96,.16);setTimeout(()=>AMB.bus&&tap(88,.12),130)}},720)};
  const tap=(f,g)=>{const c=AMB.ctx,t=c.currentTime,o=c.createOscillator(),v=c.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.5,t+.07);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+.1);o.connect(v).connect(AMB.out);o.start(t);o.stop(t+.11)};
  const cloche=(f,a,g,l)=>{const c=AMB.ctx,t=c.currentTime+a,o=c.createOscillator(),v=c.createGain();o.type='sine';o.frequency.value=f;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.01);v.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(v).connect(AMB.out);o.start(t);o.stop(t+l+.05)};
  AMB.gong=()=>{if(AMB.bus)[659,784,988,784].forEach((f,i)=>cloche(f,i*.2,.09,.7))};
  AMB.pieces=()=>{if(AMB.bus)[1568,1976,2349].forEach((f,i)=>cloche(f,i*.09,.07,.4))};
  AMB.brush=on=>{if(AMB.bus)AMB.ink.v.gain.setTargetAtTime(on?.5:0,AMB.ctx.currentTime,on?.03:.05);clearTimeout(AMB.bt);if(on)AMB.bt=setTimeout(()=>AMB.brush(0),90)};
  AMB.thump=()=>{if(!AMB.bus)return;const c=AMB.ctx,t=c.currentTime,o=c.createOscillator(),v=c.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(52,t+.12);v.gain.setValueAtTime(.7,t);v.gain.exponentialRampToValueAtTime(.001,t+.24);o.connect(v).connect(AMB.out);o.start(t);o.stop(t+.25)};
  duck=on=>{if(AMB.bus)AMB.bus.gain.setTargetAtTime(on?.18:1,AMB.ctx.currentTime,.12)};
  addEventListener('pointerdown',()=>{if(SET.amb&&(!AMB.bus||AMB.ctx.state==='suspended'))AMB.start()});
  document.addEventListener('visibilitychange',()=>{if(!AMB.ctx||!AMB.bus)return;document.hidden?AMB.ctx.suspend().catch(()=>{}):AMB.ctx.resume().catch(()=>{})});
}
