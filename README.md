# Comparateur 🌍

Application web autonome qui analyse les programmes des candidats à l'élection présidentielle 2027 au prisme des 17 Objectifs de développement durable (ODD) de l'ONU — module « Cap ODD ».

## Utilisation

Ouvrir simplement `index.html` dans un navigateur (aucun serveur ni installation requis). Fonctionne aussi depuis GitHub Pages.

## Fonctionnalités

- **Candidats** : liste pré-chargée des candidats connus (novembre 2026) ; ajout et suppression libres. Le retrait d'un candidat demande un **motif obligatoire** (500 signatures non obtenues, désistement au profit d'un autre candidat, retrait personnel, invalidation...) ; les candidats retirés restent visibles dans une section « Retirés » avec leur motif et la date, et peuvent être réactivés.
- **Programmes** : pour chaque candidat, saisie de propositions (titre, thème parmi 8, détail).
- **Notation ODD** : chaque proposition peut être rattachée à une cible ODD avec une contribution **Favorable / Neutre / Opposée**, une **justification obligatoire** (une phrase factuelle) et une URL de source optionnelle.
- **Vue par ODD** : les 17 objectifs (couleurs officielles ONU) avec le décompte favorable/neutre/opposée de tous les candidats ; clic pour voir toutes les propositions rattachées.
- **Méthodologie** : affichée dans l'application ; aucune note pondérée globale, chaque rattachement est sourcé et justifié.
- **Export / Import JSON** : sauvegarde et restauration de toutes les données en un fichier.

## Fichiers

- `index.html` — application principale
- `css/style.css` — styles
- `js/app.js` — logique (candidats, programmes, notation ODD, vues par ODD / par candidat, persistance localStorage)
- `js/data/odd.js` — grille des 17 ODD et de leurs cibles France (~60 cibles, version 2026-11-28)
- `js/data/candidats.js` — candidats connus à la date de création (extensible, modifiable dans l'app)

## Notes

- Toutes les données sont stockées localement (localStorage) — aucune donnée envoyée, aucune dépendance externe.
- La méthodologie complète est documentée dans l'application Android associée : dépôt `ComparateurProgrammes`, fichier `docs/odd/cap-odd-methodologie.md`.

## Méthodologie en bref

1. Chaque mesure d'un programme est rattachée à un couple ODD + cible France.
2. La contribution est notée : favorable / neutre / opposée à la cible.
3. La justification est obligatoire et la source (programme, déclaration, vote parlementaire) doit permettre la vérification.
4. Aucun score global pondéré : neutralité assumée, l'analyse se lit objectif par objectif.
