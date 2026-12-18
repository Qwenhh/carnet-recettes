# Audit final de la refonte (SPEC §6.4)

> 18/12/2026 · branche `redesign` (`8600d38`) comparée à `main` (`01ef69b`).
> Session neuve, **rien n'a été corrigé**. Aucune donnée écrite pendant l'audit (mes sondes bloquaient toute écriture ; aucune n'a été tentée).
> Les captures `avant/` et `apres/` contiennent de vraies recettes : elles restent hors de git.

## Verdict

| # | Point | État |
|---|---|---|
| 1 | `verif` et tests e2e | ⚠️ `verif` passe ; 8 échecs e2e, tous d'accessibilité, en mode strict |
| 2 | Conformité visuelle | ⚠️ fidèle dans l'ensemble, 10 écarts |
| 3 | Non-régression fonctionnelle | ⚠️ rien de perdu ; 1 défaut nouveau sur téléphone |
| 4 | Accès invités | ❌ le site refuse bien, mais la base est ouverte (problème **déjà présent sur `main`**) |
| 5 | Accessibilité | ❌ boutons et curseurs sans nom, 1 contraste insuffisant |
| 6 | Performance | ✅ 84 (liste) et 100 (fiche), aucun décalage |
| 7 | Base de données | ⚠️ migration saine ; `schema.sql` incomplet |

### Bloquant
- **B1** : base lisible et modifiable sans code d'accès (§4). Antérieur à la refonte, mais à régler avant d'ouvrir l'app à des invités.

### À corriger de préférence avant la mise en ligne (petites corrections)
- **A1** : sur téléphone, l'onglet « Ingrédients » cache le titre et le réglage des personnes (§3).
- **A2** : durée de préparation peu lisible, mauvais jaune (§5).
- **A3** : boutons-icônes et curseurs sans nom (§5). La SPEC §6.3 exige zéro violation grave.
- **A4** : Import, Paramétrage et Gestion trop larges sur ordinateur (§2).

Tout le reste n'est pas bloquant.

---

## 1. Tests — ⚠️

| Commande | Résultat |
|---|---|
| `npm run verif` | ✅ code 0 (types, tests unitaires, build) |
| `E2E_AXE_STRICT=1 npm run test:e2e` | ⚠️ 134 réussis, **8 échoués**, 42 ignorés (4,5 min) |

- Les 8 échecs sont les contrôles axe de 4 écrans (liste, modifier, nouvelle recette, ingrédients) × 2 formats. Aucun test de parcours n'échoue.
- **Sans `E2E_AXE_STRICT=1`, ces échecs sont invisibles** : le mode par défaut mesure sans bloquer (`e2e/accessibilite.spec.ts`). Un résultat « tout vert » ne prouve donc pas le point 6 de la SPEC §6.3.
- 42 ignorés : 24 captures (lancées à part, 24/24 réussies), 17 tests propres à l'autre format, et **1 vrai manque : la pagination n'est pas testée sur téléphone**. Le test cherche un bouton « Suivant », qui n'a pas de nom à cette taille (voir A3).
- L'encadré Allergènes est testé en e2e, mais pas en unitaire comme demandé en §6.2.

## 2. Conformité visuelle — ⚠️

Méthode : 24 captures dans `docs/redesign/apres/` (12 écrans × 1280 et 390), comparées aux références et à `avant/`. `/gestion`, les menus, feuilles et dialogues ont été capturés à part.

Conformes : en-tête vert, menu Gestion, barre d'onglets, filtres, couleurs des cartes, encadré Allergènes (version §8), connexion, accueil invité, palette (10 colonnes / 5 colonnes, 20 cases), polices Fraunces et Figtree. Aucun débordement horizontal à 390, 700, 899, 900, 1024 et 1280 px sur les écrans mesurés.

| Écart | Preuve |
|---|---|
| **A4.** Import et Paramétrage font toute la largeur au lieu d'une colonne étroite (Import faisait ~768 px sur `main`). Même défaut sur `/gestion` : 1152 px mesurés au lieu de 672 max | `max-w-3xl` / `max-w-2xl` sont sans effet face au `max-w-[1216px]` de `components/layout/EnteteVert.tsx:38`. `app/import/page.tsx:407`, `app/parametrage/page.tsx:259`, `app/gestion/page.tsx:14` ; bouton du prompt mesuré à 1110 px |
| Titres de carte à 20 px au lieu de 27 (ordinateur) / 30 (téléphone) | `components/recettes/RecetteCard.tsx:50`, mesuré 20 px |
| Textes à 12 px alors que le minimum est 14 : onglets du bas, titres de filtres, sous-titres de sections, pastille « Actif » | mesure des tailles affichées, classe `text-xs` |
| Titres de filtres en petites capitales grises, au lieu de Fraunces vert ; titre commun « Temps » absent | capture `01` contre `apres/liste-ordinateur` |
| Saisons : emojis au lieu des pictogrammes dessinés | idem, `PanneauFiltres.tsx` |
| Fiche : bouton Modifier jaune au lieu du contour clair ; « Matériel » et « Conservation » en petit titre ; pas de filets entre ingrédients | capture `01` contre `apres/fiche-ordinateur` |
| Feuille « ⋯ » : titre « Actions » et pas de croix, au lieu du nom de la recette + croix | capture `03`, `MenuActionsFiche.tsx` |
| Fiche invité : « ← Retour » au lieu de « ← Recettes » | `app/recettes/[id]/page.tsx:80` |
| Tri sur téléphone : pas de chevron, et pleine largeur sur Tips et Invité | captures `02` et `12` |
| Entre 560 et 899 px, 2 colonnes de cartes au lieu d'une | mesuré à 700 et 899 px |

Notes : l'absence de dessins sur les cartes correspond au lot 8 facultatif (aucun commit « lot 8 »). La disposition des boutons d'accès sur téléphone diffère de la maquette, mais suit un retour de Quentin noté dans `e2e/mise-en-page.spec.ts`. Couleurs en dur restantes : `app/login/page.tsx:77` et `app/tips/page.tsx:37`.

## 3. Non-régression fonctionnelle — ⚠️

Méthode : lecture du diff, comparaison avant/après, et recherche automatique de chaque texte de `main` dans `redesign`.

**Rien n'a disparu** : les seuls textes absents sont ceux remplacés exprès (connexion, titre invité, texte de recherche, « pers. » des tranches, infobulle de déconnexion). Filtres, tris, pagination, dialogues, confirmations et champs du formulaire sont toujours là. Le retour depuis une fiche restaure aussi le filtre et la page 2 (vérifié).

| Problème | Preuve |
|---|---|
| **A1. Nouveau.** Téléphone, fiche : toucher « Ingrédients » fait passer le titre sous les onglets, et coupe la ligne « Pour − 30 + personnes » | titre de 0 à 32 px, onglets jusqu'à 68 px. `scroll-mt-20` existe sur `#preparation` (ligne 164), pas sur `#ingredients` (ligne 136) de `app/recettes/[id]/page.tsx` |
| Le nombre de filtres actifs n'est plus affiché sur ordinateur | badge supprimé dans `PanneauFiltres.tsx` ; conforme à la SPEC, qui ne le prévoit que sur téléphone |
| Deux types ont la même couleur : « Ayurvédique » et « Condiment » (Mauve) | `premiereCouleurLibre` (`lib/couleurs-types.ts:40`) ignore les types encore sans couleur. Un nouveau type recevrait aussi Mauve. Contournement : choisir leurs couleurs dans Paramétrage |

**Non vérifié** (demande d'écrire dans la vraie base) : enregistrer, dupliquer, supprimer, importer, fusionner, changer une couleur. Le code de ces actions est inchangé, sauf l'ajout d'un type et le choix de couleur. Le glisser-déposer n'a pas été rejoué non plus.

## 4. Accès invités — ❌

**Côté site : ✅.** `middleware.ts`, `lib/auth.ts`, `lib/session.ts`, connexion, déconnexion, export et fiches : **zéro ligne modifiée**. Seule `app/api/invite/recettes/route.ts` change : elle renvoie en plus les noms et couleurs des types de plat.

| Adresse | Sans connexion | Invité |
|---|---|---|
| `/`, `/gestion`, `/acces`, `/parametrage`, `/import` | → `/login` | → `/invite` |
| `/api/export`, fiche technique | 401 | 403 |
| recette non partagée | → `/login` | 404 |
| recette partagée | → `/login` | 200 |

`/tips`, `/ingredients`, `/recettes/nouvelle` et `/modifier` sont aussi refusés à l'invité (tests e2e). Session falsifiée et en-têtes de contournement : refusés.

**Côté base : ❌ B1 (déjà sur `main`).** Le navigateur parle directement à Supabase avec la clé publique, et la base ne fait aucune différence entre Léah et un inconnu :
- `supabase/schema.sql:169-172` : règles « Accès public total », lecture **et écriture**, sur recettes, ingrédients et listes.
- La page Accès lit la table `acces`, donc les codes, avec la seule clé publique : le jeton envoyé est identique à cette clé (requête observée). Elle crée, modifie et supprime par la même voie (`app/acces/page.tsx:171`, `325`, `345`).
- Le fichier JavaScript qui contient l'adresse Supabase est téléchargeable **sans connexion** (réponse 200).

Conséquence : une personne un peu technique peut contourner les codes, lire toutes les recettes et les codes, ou effacer des données. Je n'ai pas tenté cette attaque ; la conclusion vient des trois constats ci-dessus. Les règles réelles des tables absentes de `schema.sql` sont à confirmer dans Supabase.
Piste : faire passer les lectures et écritures par le serveur, puis fermer les règles publiques. C'est un chantier séparé. Fermer les règles seules casserait l'app.

## 5. Accessibilité — ❌

| Contrôle | État | Preuve |
|---|---|---|
| Texte sur les 20 couleurs de la palette | ✅ | minimum 4,53:1 (« À vérifier » sur Prune) |
| Textes clairs sur vert | ✅ | blanc 6,98 ; secondaire 5,08 |
| **A2.** Durée sur la fiche | ❌ | **3,86:1** (4,5 requis). Le code utilise `text-jaune` `#EDB93D` au lieu du jaune doux `#F3CF74` prévu : `app/recettes/[id]/page.tsx:103`. Les tests ne le voient pas, car la première recette n'a pas de durée |
| **A3.** Boutons-icônes sans nom | ❌ | Ingrédients : 1848 (`app/ingredients/page.tsx:499-515`) ; formulaire : 86 sur la recette testée (`RecetteForm.tsx:777`, `904`) ; pagination sur téléphone : 2 (`app/page.tsx:251`, `268`). Déjà sur `main` |
| **A3.** Curseurs de temps | ❌ | sans nom, et **4 poignées au lieu de 2** (`components/ui/slider.tsx:13`, `40`). Déjà sur `main`. Champ « page » sans nom aussi |
| Dialogue « Modifier l'accès » | ❌ | 292 cases à cocher imbriquées dans des boutons (`app/acces/page.tsx:624`). Aucun test ne l'ouvre pour axe |
| Focus visible | ⚠️ | contour de 3 px présent sur les 32 éléments parcourus, mais orange peu contrasté : 2,24:1 sur vert, 1,83 à 2,48 sur les cartes (3 recommandé). Couleur imposée par la SPEC |
| Cibles ≥ 44 px, téléphone | ⚠️ | trop petits : noms d'ingrédients (20 px de haut), « Voir le prompt » (20), recettes du dialogue d'accès (32), nom de section (40), pagination (34 de large) |
| Cibles ≥ 44 px, ordinateur | ⚠️ | boutons de 36 à 40 px : choix assumé dans `button.tsx` (44 px seulement au tactile), alors que la SPEC dit « partout » |
| `lang="fr"` | ✅ | présent sur tous les écrans |

## 6. Performance — ✅

Lighthouse mobile, version de production locale, cache vidé, 3 passages identiques :

| Page | Performance | Accessibilité | Bonnes pratiques | Affichage principal | Décalage |
|---|---|---|---|---|---|
| Liste | **84** | 88 | 100 | 4,6 s | 0 |
| Fiche | **100** | 100 | 100 | 0,8 s | 0 |

- Polices chargées par `next/font` (`app/layout.tsx`).
- Liste : les recettes ne sont demandées qu'après le chargement de la page, d'où les 4,6 s. Fonctionnement déjà présent sur `main`, qui n'a pas été mesuré : pas de comparaison avant/après.
- Mesure locale : les chiffres sur Vercel seront différents.

## 7. Base de données — ⚠️

- ✅ Migration additive et rejouable : une colonne facultative, et des mises à jour limitées aux couleurs vides.
- ⚠️ **Elle semble déjà appliquée sur la vraie base** : les 14 pastilles de couleur s'affichent, ce qui n'arrive que si la colonne existe. Le commit du lot 7 dit « non lancée ». Quentin : confirmer que c'est bien toi.
- ⚠️ `schema.sql` contient la colonne `couleur`, mais pas les tables `tips`, `acces`, `acces_recettes` et `tentatives_connexion` (0 mention). Manque antérieur à la refonte : la base ne pourrait pas être recréée depuis ce fichier.
- ✅ Les tests e2e n'écrivent rien : la mauvaise connexion est simulée, et les dialogues sont annulés.
- ⚠️ **L'accès invité « Test » était « Désactivé » dans `avant/`, il est « Actif » maintenant.** Il a sans doute été réactivé pour les tests : à désactiver après usage. `npm run test:connexion` met aussi à jour sa date de dernière connexion.

## 8. Reste à faire ou à trancher

1. **B1** : décider quand sécuriser la base. À faire avant de distribuer des codes à des invités.
2. Corriger A1 à A4, puis relancer les tests avec `E2E_AXE_STRICT=1`, et rendre ce mode permanent.
3. Confirmer qui a lancé la migration ; désactiver l'accès « Test ».
4. Choisir une couleur pour « Ayurvédique » et « Condiment ».
5. Trancher avec Léah : taille des titres de carte, Modifier en jaune, emojis des saisons.
6. Vérifier à la main : créer une recette « TEST », la modifier, la dupliquer, la supprimer ; ajouter un type et changer sa couleur.
7. Faire tester la prévisualisation Vercel à Léah sur son téléphone (étape 3 du §7). L'audit n'a utilisé que Chromium, donc ni Safari ni un vrai iPhone.
8. Plus tard : `.env.example` ne mentionne pas `SESSION_SECRET`, pourtant obligatoire ; Next.js signale que `middleware` s'appellera `proxy`.
