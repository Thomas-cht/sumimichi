// Garder sa progression partout : connexion Google (Firebase), et fichier à exporter ou importer.
// Dans Claude, la sauvegarde de Claude suffit : cette connexion reste éteinte.
// Un petit message, dans la fenêtre ouverte s'il y en a une
const dire=(a,b='')=>{const e=$('dialog[open] .dit');e?e.textContent=a:toast('t-mi',`<span>${a}</span>${b?`<b>${b}</b>`:''}`)};
const NUAGE={
  possible:!!NUAGE_CONFIG&&!window.claude?.use,qui:'',api:null,suivi:null,
  // Prévient à chaque connexion (avec le document de la personne) et à chaque déconnexion (avec null)
  async ecoute(f){if(!this.possible)return;this.suivi=f;if(read('sm-nuage'))setSync('wait');
    try{const v='https://www.gstatic.com/firebasejs/13.5.1/firebase-',[A,U,F]=await Promise.all(['app','auth','firestore'].map(m=>import(v+m+'.js'))),a=A.initializeApp(NUAGE_CONFIG),au=U.getAuth(a),db=F.getFirestore(a);au.languageCode='fr';
      this.api={entrer:()=>{const g=new U.GoogleAuthProvider();g.setCustomParameters({prompt:'select_account'});return U.signInWithPopup(au,g)},sortir:()=>U.signOut(au)};
      U.onAuthStateChanged(au,u=>{this.qui=u?u.email||u.displayName||'ton compte Google':'';keep('sm-nuage',u?1:null);
        // la progression est rangée en texte : Firestore refuse les listes dans des listes
        f(u?{set:s=>F.setDoc(F.doc(db,'progression',u.uid),{s:JSON.stringify(s),t:Date.now()}),
          onSnapshot:(ok,non)=>F.onSnapshot(F.doc(db,'progression',u.uid),{includeMetadataChanges:true},d=>{let v={};try{v=JSON.parse(d.data()?.s||'{}')}catch{}ok({exists:d.exists(),metadata:d.metadata,data:()=>v})},non)}:null);nuageVue()});
    }catch{setSync(read('sm-nuage')?'err':'local')}nuageVue()},
  async entrer(){if(!this.api)return dire('Pas de connexion à Internet. Réessaie dans un instant.');
    try{await this.api.entrer();dire('Connecté','Ta progression te suit')}catch(e){const m={'auth/popup-blocked':'Ton navigateur a bloqué la fenêtre de connexion. Autorise-la, puis réessaie.','auth/network-request-failed':'Pas de connexion à Internet.','auth/unauthorized-domain':'Cette adresse n’est pas autorisée dans Firebase.'}[e?.code];
      if(m)dire(m);else if(!/popup-closed|cancelled-popup/.test(e?.code||''))dire('La connexion n’a pas marché. Réessaie.')}},
  async sortir(){try{await this.api?.sortir()}catch{}}};
// Le bloc de connexion, dans les réglages et sur l'accueil
const nuageHtml=()=>!NUAGE.possible?'':NUAGE.qui?`<p>Connecté avec <b>${esc(NUAGE.qui)}</b>. Connecte-toi avec le même compte sur tes autres appareils.</p><button class="alt" data-nuage="sortir">Me déconnecter</button>`:'<button class="big" data-nuage="entrer">Me connecter avec Google</button>';
function nuageVue(){const e=$('#nuage');if(e)e.innerHTML=nuageHtml();const r=$('#rappel');if(r)r.hidden=!!NUAGE.qui||!!read('sm-nuage')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-nuage]');if(b)NUAGE[b.dataset.nuage]()});

// ---------- exporter, importer ----------
function exporter(){const t=JSON.stringify(S),d=dlg('transfert');d.innerHTML=`<h2>Exporter ma progression</h2><p>Garde ce fichier, puis choisis « Importer » sur l’autre appareil.</p><textarea readonly rows="4" aria-label="Ma progression">${esc(t)}</textarea><div class="row mid"><button class="big" data-f>Télécharger le fichier</button><button class="alt" data-c>Copier le texte</button><button class="alt" data-x>Fermer</button></div><p class="tip" aria-live="polite"></p>`;d.showModal();const dit=m=>{$('.tip',d).textContent=m};
  $('[data-f]',d).onclick=()=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.href=u;a.download=`sumimichi-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(u),4000);dit('Fichier enregistré dans tes téléchargements.')};
  $('[data-c]',d).onclick=async()=>{const z=$('textarea',d);z.select();try{await navigator.clipboard.writeText(t);dit('Texte copié.')}catch{dit(document.execCommand('copy')?'Texte copié.':'Copie le texte ci-dessus à la main.')}}}
// Lit une progression exportée. Renvoie null si ce n'en est pas une. Le niveau en cours n'est pas repris : il contient des textes d'exercice, que l'on ne veut lire que de l'application.
function lireProgression(t){try{const o=JSON.parse(t);if(!o||typeof o!=='object'||Array.isArray(o)||!o.levels||!o.sk)return null;const{part,...x}=o;return x}catch{return null}}
function importer(){const d=dlg('transfert');d.innerHTML=`<h2>Importer une progression</h2><p>Elle s’ajoute à celle de cet appareil : tu gardes toujours le meilleur des deux.</p><label class="alt fich">Choisir le fichier<input type="file" accept=".json,application/json" class="vh"></label><textarea rows="3" placeholder="Ou colle le texte ici" aria-label="Texte de la progression"></textarea><div class="row mid"><button class="big" data-i>Importer</button><button class="alt" data-x>Annuler</button></div><p class="tip" aria-live="polite"></p>`;d.addEventListener('close',()=>{if(!S.pace.m&&!RUN)demanderTemps()});d.showModal();
  const fini=t=>{const o=lireProgression(t);if(!o)return void($('.tip',d).textContent='Ce texte n’est pas une progression Sumimichi.');S=merge(S,o);backfill();seed();save();d.close();route();toast('t-mi',`<span>Progression importée</span><b>${Object.keys(S.levels).length} niveaux</b>`)};
  $('input',d).onchange=async e=>{const f=e.target.files[0];if(f)fini(await f.text())};$('[data-i]',d).onclick=()=>fini($('textarea',d).value.trim())}
