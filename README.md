# Atelier resto

Outil pour préparer des maquettes de sites de restaurants : recherche des infos et de la carte, éditeur visuel, email de présentation, export du site.

C'est une page statique, sans installation : ouvre `index.html` derrière un serveur web, par exemple `python3 -m http.server`.

## Utilisation

- **Recherche et modifications par Claude** : ajoute ta clé API Claude dans Réglages. Elle reste dans ton navigateur et ne doit jamais être écrite dans ce dépôt.
- **Données** : les fiches et les photos restent dans le navigateur. Réglages > Sauvegarde permet de les exporter et de les importer.
- **Email** : le message est copié, puis Gmail s'ouvre avec le destinataire et l'objet.

## Fichiers

- `index.html` et `app.js` : l'outil
- `site.js` : le modèle des sites générés
- `local.js` : sauvegarde locale et appels à Claude
- `p/` : photos d'illustration Unsplash

Les maquettes des restaurants ne sont pas hébergées ici.
