# Sumimichi

Application en français pour apprendre à lire et écrire le japonais depuis zéro, en voyageant sur une carte du Japon. Elle s'adresse à un débutant complet.

En ligne : https://thomas-cht.github.io/sumimichi/ (GitHub Pages, branche `main`, racine du dépôt).

## Comment c'est fait

HTML, CSS et JavaScript simples : pas de compilation, pas de dépendance à installer. Les scripts sont chargés dans l'ordre de `index.html` et partagent **un seul espace de noms global** : deux `const` du même nom dans deux fichiers cassent tout.

| Fichier | Rôle |
|---|---|
| `strokes.js`, `data.js`, `pics.js` | Tracés des kana, leçons et mots, petits dessins |
| `trace.js` | Reconnaissance et note du tracé au doigt |
| `engine.js` | Niveaux, étapes, étoiles, missions, voix, sauvegarde (`S`, `merge`, `save`, `connect`) |
| `nuage.js`, `nuage-config.js` | Connexion Google (Firebase), export et import de la progression |
| `ambient.js` | Sons fabriqués sur place |
| `scenes.js`, `monde.js`, `decor.js`, `lieux.js` | Table, carte, trains et villes, textes des lieux |
| `outils.js`, `exos.js`, `games.js`, `jeux2.js` | Outils d'écran, déroulé des séances, les quinze jeux |
| `salon.js`, `app.js` | Salon de thé et chemin de lanternes, écrans et navigation |
| `style.css`, `style2.css`, `decor.css` | Styles ; ceux du train et des villes sont dans `decor.css` |
| `img/` | Images peintes (encre et aquarelle), refabriquées avec `atelier/` |
| `atelier/` | Outils de travail, jamais chargés par l'application |

## Essayer et vérifier

- `node serve.mjs`, puis http://localhost:4173.
- Paramètres utiles : `?moment=jour|soir|nuit|aube&saison=hiver|printemps|ete|automne`, et `#carte #album #reviser #reglages #fete #ville-h0`.
- `node atelier/verif.mjs` avant chaque mise en ligne (syntaxe, noms en double, fichiers absents).
- `atelier/bot.js` joue les niveaux tout seul : à charger dans la console avec le serveur de l'atelier (voir `atelier/LISEZMOI.md`).
- Regarder chaque changement à 375 px de large et sur ordinateur.

## Mettre en ligne

Un `git push` sur `main` suffit : GitHub Pages se met à jour en une ou deux minutes. Demander avant de pousser.

## La sauvegarde en ligne

Projet Firebase `sumimichi-carnet` (offre gratuite, sans carte bancaire), base Firestore à Paris (`europe-west9`), connexion Google. Chaque personne a un seul document, `progression/{uid}` : `s` est la progression en texte JSON, `t` la date d'envoi.

- La connexion n'est autorisée que depuis `thomas-cht.github.io`. En local, elle affiche donc un message d'erreur : c'est normal.
- Si `firestore.rules` change, il faut aussi l'envoyer à Firebase (`firebase deploy --only firestore:rules --project sumimichi-carnet`) : pousser sur GitHub ne suffit pas.

## À respecter

- Textes en français simple, tutoiement. La phonétique d'un mot est toujours donnée ou à un toucher : l'élève ne connaît pas le vocabulaire.
- Le niveau ne doit pas décourager : 100 % de précision et cinq étoiles restent atteignables, au doigt, sur un téléphone.
- Un niveau trop long est coupé en étapes. Rien n'est jamais sauté.
- Style : encre et aquarelle partout, un train différent par ligne.
- La progression est précieuse. `merge` doit rester commutatif et sans perte (toujours le meilleur des deux appareils), et tout nouveau champ de `S` s'ajoute à la fois dans `blank()` et dans `merge()`. Ne pas renommer les identifiants de niveaux.
- Le dépôt est **public** : aucune progression, adresse e-mail ou information personnelle dans un fichier suivi par Git. Les valeurs de `nuage-config.js` sont prévues pour être publiques ; ce sont les règles de `firestore.rules` qui protègent les données.

## Revenir en arrière

Chaque version est une étiquette Git : `v1`, `v2`, `v3`, `v4`. Pour revoir un fichier : `git show v3:style.css`.
