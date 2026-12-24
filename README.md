# 🥄 P'tits Plats — menus bébé 0-24 mois

Web app statique (HTML/CSS/JS, aucune dépendance) pour organiser les repas de bébé :

- **Menus de la semaine** adaptés à l'âge (4-6 m, 6-8 m, 8-12 m, 12-24 m), avec au moins 7 repas différents par semaine
- **Sessions cuisine en batch** : chaque préparation fait **7 portions**, avec instructions **Thermomix, four et casserole**
- **Congélation** : 4 portions pour la semaine n, 3 pour la semaine n+1, avec une étiquette par préparation (ex. `S50-A`) et un rappel « à sortir du congélateur ce soir »
- **Dîners des parents** : 7 soirs pour 2 (portions généreuses), cuisinés pendant la même session du dimanche — 4 plats × 2 soirs ou 7 plats différents ; lun-mer au frigo, jeu-dim au congélateur
- **Liste de courses** de la semaine, par rayon, à cocher, copier ou partager
- **Allergènes** : suivi de l'introduction, « touche allergène » hebdomadaire, exclusion en cas d'allergie
- **Conseils pratiques** (repères officiels Santé publique France / Anses / mpedia)
- Fonctionne **hors-ligne** et s'installe sur l'écran d'accueil du téléphone (PWA)

## Mettre en ligne sur GitHub Pages

1. Créez un dépôt sur GitHub (ex. `ptits-plats`), public.
2. Envoyez tous les fichiers de ce dossier à la racine du dépôt (bouton **Add file → Upload files**, glissez-déposez le contenu du dossier, puis **Commit**).
3. Dans le dépôt : **Settings → Pages → Source : Deploy from a branch**, branche `main`, dossier `/ (root)`, **Save**.
4. Après 1-2 minutes, l'appli est en ligne sur `https://<votre-pseudo>.github.io/ptits-plats/`.
5. Sur votre téléphone, ouvrez ce lien puis « Ajouter à l'écran d'accueil ».

Ou en ligne de commande :

```bash
git init && git add . && git commit -m "P'tits Plats"
git branch -M main
git remote add origin https://github.com/<votre-pseudo>/ptits-plats.git
git push -u origin main
```

## Premiers pas

1. **Réglages** : date de naissance, âge de début de diversification (à voir avec le pédiatre), appareils dont vous disposez.
2. **Menus** : la première semaine est une « semaine de lancement » (3 purées au lieu de 2 pour constituer le stock).
3. **Courses** puis **Cuisine** le dimanche (ou samedi) : 2 purées + 1 compote + 1 plateau protéines, en parallèle sur vos appareils.
4. Le bouton **🔄 Changer** permet de remplacer une recette pour une semaine.

Les données (réglages, cases cochées, allergènes) restent dans le navigateur ; **Réglages → Exporter / Importer** pour passer d'un appareil à l'autre.

## Organisation des fichiers

| Fichier | Contenu |
|---|---|
| `index.html` | Structure de la page |
| `css/style.css` | Styles (mobile d'abord, impression) |
| `js/data.js` | **Recettes, ingrédients, quantités par âge, allergènes** — à modifier pour ajouter vos recettes |
| `js/adultes.js` | Recettes des dîners des parents (31 plats) |
| `js/conseils.js` | Textes de l'onglet Conseils |
| `js/app.js` | Planificateur, générateur d'étapes, liste de courses, interface |
| `sw.js`, `manifest.webmanifest`, `icons/` | Mode hors-ligne et installation |

### Ajouter une recette

Dans `js/data.js`, ajoutez un objet au tableau `BASES` (quantités pour 7 portions de 150 g, recalculées automatiquement selon l'âge) :

```js
{ id: "b-ma-recette", name: "Carotte & courgette", cat: "base", st: [2, 4], s: "PE", proc: "vapeur",
  ing: [["carotte", 500], ["courgette", 600]], hard: ["carotte"], soft: ["courgette"], tip: "…" }
```

- `st` : étapes d'âge min-max (1 = 4-6 m, 2 = 6-8 m, 3 = 8-12 m, 4 = 12-24 m)
- `s` : saisons (`H` hiver, `P` printemps, `E` été, `A` automne, `T` toute l'année)
- `proc` : `vapeur`, `vapeur_fec` (+ `fec: "riz"`…), `mijote` (+ `water`), ou `custom` avec vos propres `steps`
- `since: "AAAA-MM-JJ"` (un lundi) : date à partir de laquelle l'appli peut choisir la recette. **À mettre sur toute nouvelle recette**, sinon les semaines déjà cuisinées changent
- les clés d'ingrédients viennent de l'objet `ING` (ajoutez-en si besoin)

## Avertissement

Outil d'organisation basé sur les recommandations publiques françaises (Santé publique France 2021, Anses, mpedia/AFPA). Il ne remplace pas l'avis du pédiatre, notamment en cas d'allergie, de prématurité ou de souci de croissance.
