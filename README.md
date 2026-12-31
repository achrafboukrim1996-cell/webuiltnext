# WeBuiltNext, site web

- `dist/` : le site prêt à mettre en ligne. Envoyez tout son contenu à la racine de webuiltnext.com.
- `content.mjs` : tous les textes, en français et en anglais, et la liste des projets.
- `build.mjs` : fabrique les pages. Après une modification, lancez `node build.mjs`.
- `src/assets/` : styles, scripts, polices, logos et captures des projets.

Voir le site en local : `npx.cmd http-server dist -c-1` (sur Mac ou Linux : `npx http-server dist -c-1`), puis http://127.0.0.1:8080

## À faire avant la mise en ligne
1. Compléter le nom de la structure, l'adresse, l'ICE et l'IF sur cette même page.

## Dans Visual Studio Code
1. Ouvrir le dossier du projet (Fichier > Ouvrir le dossier).
2. Dans le terminal : `node build.mjs`, puis `npx.cmd http-server dist -c-1`.
3. Ouvrir http://127.0.0.1:8080 dans le navigateur.

Node.js doit être installé (https://nodejs.org).
