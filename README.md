# WeBuiltNext, site web

- `dist/` : le site prêt à mettre en ligne. Envoyez tout son contenu à la racine de webuiltnext.com.
- `content.mjs` : tous les textes, en français et en anglais, et la liste des projets.
- `services.mjs` : les pages de services (création de site web, e-commerce, WhatsApp et IA, application, SEO, riad et hôtel), en français et en anglais.
- `build.mjs` : fabrique les pages. Après une modification, lancez `node build.mjs`.
- `pages.json` : la date du dernier vrai changement de chaque page, pour le plan du site. Écrit tout seul par `build.mjs`, à garder dans Git.
- `src/assets/` : styles, scripts, polices, logos et captures des projets. `p/*-s.webp` : versions légères des captures. `share/` : images affichées quand un lien est partagé.
- `src/assets/v/` : les films 3D. Pour chaque film : `N.webp` (première image), `N.webm` (ordinateur, 1920 x 1080), `N-m.mp4` (téléphone et cartes en demi-largeur, 960 x 540). Chaque film est montré en entier, bord à bord, avec le texte dessous. Leur place est réglée dans `build.mjs` (`FILMS`, `EXPF`, `SVF`). Un nouveau film = un nouveau nom de fichier, car les navigateurs gardent les vidéos un mois.

## La galerie 3D des projets
- Elle tourne toute seule sur la page d'accueil et s'arrête sur l'exemple choisi : clic, glissement, flèches, noms ou clavier.
- L'ordre est dans `content.mjs`, `gallery` : l'adresse courte d'un projet, ou `demo:` suivi du nom d'un site de démonstration (`demos`, juste au-dessus).
- Captures : `src/assets/p/<projet>-d-s.webp` (800 x 2300, le haut du site) ou `demo-<nom>.webp`. Une capture plus large que haute donne un écran large.
- `src/reflets.json` : les captures réduites à 36 pixels, pour le reflet au sol. Sans cette entrée, le reflet utilise la capture entière.

Voir le site en local : `npx.cmd http-server dist -c-1` (sur Mac ou Linux : `npx http-server dist -c-1`), puis http://127.0.0.1:8080

## Mentions légales
- ICE, IF et taxe professionnelle : `content.mjs`, `legalHtml`, en français et en anglais.

## Référencement (SEO)
- Une page de service = une recherche réelle. Avant d'en ajouter une, vérifier qu'elle dit autre chose que les pages existantes. Pas de copies par ville : Google les traite comme du spam.
- Titre : 60 caractères environ. Description : 155 au plus.
- Faits à relire de temps en temps dans `services.mjs` : paiement par carte (CMI), chiffres de l'ANRT, règles de WhatsApp.
- Après la mise en ligne : déclarer `https://webuiltnext.com/sitemap.xml` dans Google Search Console, puis créer la fiche Google de l'entreprise avec les mêmes nom, adresse et téléphone que sur le site.

## Dans Visual Studio Code
1. Ouvrir le dossier du projet (Fichier > Ouvrir le dossier).
2. Dans le terminal : `node build.mjs`, puis `npx.cmd http-server dist -c-1`.
3. Ouvrir http://127.0.0.1:8080 dans le navigateur.

Node.js doit être installé (https://nodejs.org).
