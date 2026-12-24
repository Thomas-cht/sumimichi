# Atelier des décors

L'application n'utilise jamais ces fichiers. Ils servent à repeindre les images du dossier `img`.

- `facades.js`, `decors.js`, `trains.js`, `salonfab.js`, `carte.js`, `mapplat.js` : les dessins à plat.
- `peinture.js` : transforme un dessin à plat en encre et aquarelle (jour, soir, nuit, neige).
- `fabrique.js` : la liste des images à fabriquer.
- `charge.js` : charge tout ; ensuite `fab('facades','trains')` refait les lots voulus.
- `bot.js`, `jours.js` : robot de test qui joue les niveaux et simule plusieurs jours.
- `serveur.mjs` : serveur local de l’atelier. Lance `node atelier/serveur.mjs`, ouvre `http://localhost:4174/#reglages`, puis dans la console charge `/outil/charge.js` et appelle `await charge()`.
- `verif.mjs` : vérifie le code avant une mise en ligne (`node atelier/verif.mjs`).
