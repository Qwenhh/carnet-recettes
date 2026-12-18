# Refonte visuelle du Carnet de recettes — spécifications pour Claude Code

> Version validée par Léah le 18/12/2026 (version « A », en-tête vert forêt partout).
> Auteur des maquettes : Quentin, avec Claude. Ce document est la référence ; en cas de doute, **demander à Quentin plutôt que deviner**.

---

## 0. À lire avant de commencer

### Le but
L'app est utilisée par Léah dans sa cuisine, sur ordinateur et sur téléphone. Elle va maintenant l'ouvrir à des **invités** (accès par code). On la rend **plus jolie et plus lisible**, sans changer la façon dont Léah travaille.

### Les règles d'or
1. **On change l'habillage, pas le fonctionnement.** Toute information, filtre, tri, bouton, confirmation ou dialogue qui existe aujourd'hui doit encore exister après. Si un élément de l'app n'apparaît pas dans les maquettes, il **reste** (avec le nouveau style), il ne disparaît pas.
2. **Seulement trois vraies nouveautés** (détaillées en §4) : le menu « Gestion », la couleur par type de plat réglable dans Paramétrage, et l'encadré « Allergènes » sur la fiche. Rien d'autre de nouveau : pas de mode « cuisiner », pas d'étape surlignée, pas de photos obligatoires, pas d'assiettes dessinées.
3. **Le formulaire de recette garde exactement** les mêmes blocs, le même ordre, les mêmes libellés et les mêmes gestes. Seul le style change.
4. **Ne jamais toucher** à `.env.local`, ne jamais afficher son contenu, ne jamais commiter de secret.
5. **Ne jamais pousser sur `main`.** On travaille sur la branche `redesign`. Pas de `git push --force`.
6. **Attention à la base de données** : en local, l'app est peut-être branchée sur la vraie base de Léah (voir §7). Ne crée, ne modifie et ne supprime **aucune donnée** sans l'accord explicite de Quentin.
7. Cette version de Next.js (16) a des changements importants : lire le guide concerné dans `node_modules/next/dist/docs/` avant d'écrire du code (voir `AGENTS.md`).
8. Tout le texte de l'interface reste **en français**, avec les mêmes formulations qu'aujourd'hui sauf mention contraire ici.

### Où trouver la référence visuelle
- `docs/redesign/captures/*.png` : captures de toutes les maquettes retenues (ordinateur 1280 px et téléphone 390 px). **Les regarder avant chaque lot.** Le fond gris et les noms de fichiers en haut ne font pas partie du design.
- `docs/redesign/maquettes/*.dc.html` : le code source des maquettes. Ces fichiers ne s'ouvrent pas tels quels dans un navigateur, mais toutes les valeurs exactes (couleurs, tailles, marges, arrondis) sont lisibles dans les attributs `style`. Voir `docs/redesign/maquettes/LISEZMOI.md` pour savoir quel fichier correspond à quel écran.
- Les noms, codes d'accès, textes de tips et nombres affichés dans les maquettes sont **inventés pour l'exemple** : l'app affiche ses vraies données.

---

## 1. Fondations (design tokens)

### Couleurs
| Rôle | Valeur | Usage |
|---|---|---|
| Encre | `#14261F` | texte principal |
| Vert forêt | `#2A6353` | en-têtes, titres de section, boutons principaux sur fond clair, quantités |
| Vert profond | `#1C463A` | boutons secondaires posés sur l'en-tête vert (tri, « Filtres » sur téléphone), « Vérifiée » |
| Sauge | `#CFDCD2` | fond du panneau illustré de la connexion |
| Sauge doux | `#E1E9DE` | fond des contrôles segmentés et des boutons de saison au repos |
| Brume | `#E6ECE4` | fonds légers |
| Fond de page | `#F7F4EC` | crème |
| Carte | `#FDFCF8` | blocs, listes, champs |
| Texte secondaire | `#53645B` (et `#42524A` sur les cartes colorées) | |
| Filets | `#D3DCD3` | séparateurs, bordures |
| Jaune | `#EDB93D` | bouton principal **posé sur l'en-tête vert** (Nouvelle recette, Nouveau tip, Nouvel accès, Mettre à jour) et choix **actif** dans les filtres ; texte encre dessus |
| Jaune doux | `#F3CF74` | durée sur la fiche (texte sur vert) |
| Pêche allergènes | fond `#F8DDC6`, texte `#7A3412` | encadré et pastilles « Allergènes » |
| Textes clairs sur vert | `#FFFFFF` (titres) et `#CFE0D6` (liens inactifs, textes secondaires) | |
| Focus clavier | contour `3px solid #D9793B`, décalé de 2 px | tous les éléments interactifs |

Mettre ces couleurs dans les variables de `app/globals.css` (`--primary`, `--background`, etc.) et compléter avec des variables dédiées (`--foret`, `--jaune`, `--peche`…). Ne pas disperser des codes couleur dans les composants.

### Couleurs des types de plat (cartes)
La couleur de fond d'une carte recette = la couleur du **premier** type de plat de la recette. Ces couleurs deviennent réglables (§4.2). Palette de 20 couleurs (nom affiché → valeur) :

```
Pêche #F4E0C8 · Corail #F6D8D2 · Rose #EFDDE0 · Mauve #EAD9EE · Lavande #E6DEEC
Bleu #CFE2F6 · Lagon #D3E3E3 · Menthe #CBE7DC · Vert tendre #DCE7D3 · Jaune #F3E5BD
Abricot #E1C3A6 · Brique #E9BDB4 · Framboise #E8BBC4 · Prune #D9BEDD · Violette #C9C3E9
Bleuet #B0CCEA · Canard #A2D3DC · Sauge #A9D4C2 · Pistache #BBD1AF · Moutarde #D5C9A3
```

Couleurs par défaut des types existants :
Plat → Pêche · Entrée → Vert tendre · Dessert → Jaune · Base → Rose · Sauce → Lagon · Snack → Lavande · Amuse-bouche → Corail · Accompagnement → Pistache · Sandwich → Brique · Boisson → Bleu · Salade → Menthe · Soupe → Canard · Pain → Abricot · Petit-déjeuner → Moutarde.
Un type sans couleur (ou un nouveau type) prend la **première couleur de la palette pas encore utilisée** ; si toutes sont prises, Pêche.

### Typographie
- **Titres** : *Fraunces* (400 pour les grands titres de page ; 500 pour « Carnet de recettes », les titres de section et les titres de carte) — remplace Fraunces, voir §8. **Texte** : *Figtree* (400, 500, 600). Les charger avec `next/font/google` dans `app/layout.tsx` (remplacer Geist).
- **Corriger le bug actuel** : dans `globals.css`, `--font-sans: var(--font-sans);` se référence lui-même, ce qui fait tomber le navigateur sur une police à empattements par défaut. Brancher `--font-sans` sur la variable de Figtree et créer `--font-titre` pour Fraunces.
- Tailles indicatives : titre de page 56 px (ordinateur) / 36 px (téléphone) ; titre de carte 27 px / 30 px ; texte courant 16–17 px ; jamais en dessous de 14 px.

### Mise en page
- **Deux formats seulement** : ordinateur et téléphone. Point de bascule unique : **900 px** (remplace l'actuel 768 px). Pas de mise en page spéciale tablette.
- Largeur de contenu max : 1216 px, marges 32 px (ordinateur) / 16–20 px (téléphone).
- Cibles tactiles : **44 px minimum** partout.
- Arrondis : cartes 8 px, blocs 10–14 px, champs et boutons en pilule (`border-radius` = moitié de la hauteur).

---

## 2. Composants communs

### 2.1 En-tête vert forêt (toutes les pages de Léah)
- Bandeau `#2A6353` en haut, sur toute la largeur. Il contient : le nom « Carnet de recettes » (Fraunces, blanc), la navigation, puis le **titre de la page** et ses actions principales. Le contenu de la page commence sous le bandeau, sur fond crème.
- **Ordinateur** : navigation à droite : `Recettes · Tips · Ingrédients · Gestion ⌄`. Lien actif en blanc gras, les autres en `#CFE0D6`.
- **Téléphone** : la navigation passe dans une **barre d'onglets fixe en bas** à 4 onglets avec icône + libellé : Recettes, Tips, Ingrédients, Gestion. L'en-tête vert ne garde que le titre et les actions.
- Le bandeau n'est **pas collant** au défilement (sauf la barre d'actions du formulaire, §3.6).

### 2.2 Menu « Gestion » (nouveau, voir §4.1)

### 2.3 Barre de recherche et tri
- **Ordinateur** : une seule barre pilule **blanche**, contour `1.5px #AFC0B4`, hauteur 56 px : loupe + champ « Un plat, un ingrédient… », séparateur vertical, puis « Trier par **Plus récent** ⌄ » (select natif stylé).
- **Téléphone** : champ de recherche blanc pleine largeur (52 px) ; dessous, côte à côte, le **tri** et le bouton **Filtres** (pilules vert profond `#1C463A`, texte blanc, 48 px). Le bouton Filtres affiche une pastille jaune avec le nombre de filtres actifs.
- Options de tri inchangées : Plus récent, Plus ancien, Alphabétique (reprendre `TRIS` de `app/page.tsx`).

### 2.4 Filtres
Mêmes filtres et mêmes valeurs qu'aujourd'hui (`components/filtres/PanneauFiltres.tsx`), restylés :
- **Vérification** : contrôle segmenté (Toutes / Vérifiées / Non vérifiées) sur fond sauge doux ; segment actif jaune.
- **Saison** : 4 boutons en grille 2×2 avec petit pictogramme coloré (pousse, soleil, feuille, flocon) dans une pastille blanche ; fond sauge doux, actif jaune. Multi-sélection.
- **Type de plat / Contraintes alimentaires / Exclure les allergènes** : un bloc blanc de trois lignes empilées ; chaque ligne affiche son libellé en petit et la valeur choisie en gras (« Tous les types », « Aucune contrainte », « Aucun allergène exclu »). **Ces trois filtres restent à choix multiples** comme aujourd'hui (`MultiSelect`) : la ligne ouvre le même sélecteur multiple ; quand plusieurs valeurs sont choisies, afficher « Plat, Dessert » ou « 3 types ».
- **Temps** : deux curseurs fins (Préparation, Cuisson), valeur affichée à droite : « Sans limite » ou « Jusqu'à 45 min ».
- **Nombre de personnes** : contrôle segmenté 1–2 / 4–6 / 8–10 / 10+.
- **Réinitialiser** : garder le bouton existant ; sur ordinateur, lien « Tout effacer » à droite du titre « Filtres » quand au moins un filtre est actif.
- **Ordinateur** : colonne fixe de 284 px à gauche des cartes, sans boîte autour, titre « Filtres » en Fraunces.
- **Téléphone** : panneau plein écran (feuille) ouvert par le bouton Filtres, titre « Filtres » + croix, pied fixe « Tout effacer » / « Voir N recettes ».
- Conserver : le comptage des filtres actifs, le debounce, la sauvegarde de l'état (recherche, tri, filtres, page) dans `sessionStorage` au retour d'une fiche.

### 2.5 Carte recette
- Fond = couleur du premier type de plat (§1), arrondi 8 px, pas d'ombre, padding 16–18 px, hauteur minimale ~226 px.
- Ligne du haut : type(s) de plat à gauche (« Plat, Sandwich ») ; à droite « ✓ Vérifiée » (vert profond, gras) ou « À vérifier » (gris). **Les invités ne voient pas « À vérifier »** (seulement « Vérifiée »).
- Titre en Fraunces.
- En bas à gauche : « 1 h · 6 pers. », puis la saison si renseignée, puis « Contient : gluten, soja » (allergènes en minuscules) — chaque ligne masquée si vide.
- En bas à droite : petit dessin facultatif (§5, lot 8). Sans dessin, la carte reste telle quelle.
- Grille : 3 colonnes sur ordinateur (avec la colonne filtres), 4 colonnes pour l'accueil invité ; 1 colonne sur téléphone.
- Garder la pagination actuelle (20 par page) et le compteur « N recettes ».

### 2.6 Boutons
- **Principal sur fond vert** : pilule jaune `#EDB93D`, texte encre.
- **Principal sur fond clair** : pilule vert forêt, texte blanc (ex. « Entrer », « Importer les recettes », « Voir N recettes »).
- **Secondaire sur fond vert** : contour `1.5px #8FB5A5`, texte blanc (« Annuler », « Fiche technique », « Exporter la BDD »).
- **Secondaire sur fond clair** : contour `#AFC0B4`, texte vert forêt.
- **Destructif** : texte `#A33A2A` et icône poubelle ; toujours suivi de la confirmation existante.

### 2.7 Contrôles segmentés, champs, dialogues
- Segmenté : fond `#E1E9DE`, padding 4 px, segments 44 px, actif jaune.
- Champs : fond blanc ou `#FDFCF8`, bordure `#D3DCD3`, arrondi 8–10 px, libellé au-dessus en 15 px gras.
- **Dialogues et confirmations** (créer/modifier un tip, créer/modifier un accès, fusions d'ingrédients, suppressions…) : **non dessinés dans les maquettes**. Garder leur contenu et leur comportement, appliquer seulement les tokens (polices, couleurs, arrondis, boutons ci-dessus).

---

## 3. Écrans

Pour chaque écran : capture de référence entre parenthèses. Ce qui n'est pas mentionné reste comme aujourd'hui.

### 3.1 Liste des recettes — Léah (`01`, `02`)
- En-tête vert : « Mes recettes » + bouton jaune « + Nouvelle recette » (sur téléphone : bouton rond jaune « + » à droite du titre), puis la barre recherche/tri (§2.3).
- Dessous : colonne Filtres (ordinateur) + compteur + grille de cartes.

### 3.2 Fiche recette — Léah (`01`, `02`, `03`)
- **En-tête vert forêt** contenant : lien « ← Recettes », actions (Fiche technique, Fiche ingrédients, Modifier, « ⋯ » qui ouvre Dupliquer / Supprimer), le **titre** en très grand (blanc), le descriptif, puis une ligne « Plat · **1 h de préparation** (jaune) · ✓ Recette vérifiée ».
- **Encadré Allergènes** (§4.3) sous cette ligne, dans l'en-tête.
- Dessin facultatif à droite du titre (lot 8).
- **Ordinateur** : deux colonnes sous l'en-tête. À gauche (fond `#FDFCF8`, ~300 px) : **Ingrédients** avec le réglage des personnes (− [6] +), les quantités en vert forêt gras alignées en colonne, les sections d'ingrédients (« Pâte à tempura »…) en petit titre vert ; puis **Matériel**. À droite (fond crème) : **Préparation** avec étapes numérotées en Fraunces, filets entre les étapes ; puis **Conseils** et **Déclinaisons** côte à côte.
- **Téléphone** : en-tête compact (← Recettes, Modifier, ⋯), puis deux onglets ancrés « Ingrédients | Préparation » qui font défiler vers la section ; contenu en une colonne. Le « ⋯ » ouvre une feuille du bas : Fiche technique, Fiche ingrédients, Dupliquer, Supprimer (en rouge) (`03`).
- **Pas d'étape surlignée**, pas de mode pas à pas.
- Garder toutes les informations actuelles : temps (préparation, cuisson, repos), couverts, saison, régime/contraintes, conservation, matériel, conseils, déclinaisons, statut vérifié, photo si présente. **Masquer tout bloc vide** (comportement actuel).
- Ajustement des quantités (`IngredientsAjustables`, `lib/portions.ts`) : logique inchangée, seulement restylée.

### 3.3 Connexion (`04`, `05`)
- Ordinateur : moitié gauche sauge `#CFDCD2` avec 6 dessins de légumes (reprendre les SVG de `A-Connexion.dc.html`) ; moitié droite crème : « Carnet de recettes » (Fraunces, grand), « Les recettes de Léah », libellé « Entrez votre code d'accès », champ (placeholder `XXXX-XXXX`, bouton œil pour afficher), bouton vert « Entrer ».
- Téléphone : bandeau sauge en haut avec 3 dessins (**mangue, piments, carottes** — demandé par Léah), puis le même formulaire.
- **Supprimer** les deux phrases d'explication actuelles (« Léah vous l'a envoyé… » et « Vous êtes Léah ? … »).
- Le champ unique accepte toujours le code invité **ou** le mot de passe de Léah (logique `/api/login` inchangée). Message d'erreur : garder le texte actuel, en rouge sous le champ, champ bordé de rouge (`A-Connexion-Erreur`).

### 3.4 Accueil invité (`02`, `04`)
- Même style que la liste de Léah, mais : en-tête vert avec « Carnet de recettes » + « Déconnexion » seulement (pas de navigation, pas de Gestion), titre « Léah partage ses recettes avec vous », recherche + tri. **Pas de colonne filtres** pour les invités (comme aujourd'hui), pas de bouton Nouvelle recette.
- Cartes identiques à §2.5, sans « À vérifier ».

### 3.5 Fiche recette invité (`02`, `03`)
- Identique à la fiche de Léah **sans** : Modifier, ⋯ (Dupliquer/Supprimer), Fiche technique, Fiche ingrédients. En-tête : « Carnet de recettes » + « Déconnexion ».
- Les restrictions d'accès côté serveur (`middleware.ts`, vérification recette par recette) ne changent pas.

### 3.6 Formulaire de recette (`05`, `06`, `07`)
- **Ne rien changer à la structure** (`components/recettes/RecetteForm.tsx`) : mêmes sections (Informations générales, Temps & couverts, Classification, Ingrédients, Préparation, Infos complémentaires, Déclinaisons & alternatives), même ordre, mêmes champs, mêmes libellés, mêmes gestes (glisser-déposer, ajout de section, autocomplétion d'ingrédient, pré-cochage des allergènes…).
- En-tête vert : « ← Retour », titre « Modifier la recette » / « Nouvelle recette », barre d'actions **collante** en haut : « Annuler » (secondaire) + « Mettre à jour » / « Créer la recette » (jaune).
- Titres de section en Fraunces vert forêt, champs restylés, numéros d'étape dans un rond vert.

### 3.7 Tips (`12`)
- En-tête vert : « Tips », bouton jaune « + Nouveau tip », recherche (« Rechercher un tip… ») + tri.
- Cartes en grille (4 colonnes ordinateur, 2 téléphone), titre Fraunces + début du texte. Couleurs de fond **décoratives** prises en rotation dans Pêche / Vert tendre / Jaune / Lagon (pas de sens).
- Création/modification/suppression : dialogues existants, restylés.

### 3.8 Ingrédients (`13`)
- En-tête vert : « Ingrédients », boutons secondaires « Fusionner les doublons de casse (N) » et « Fusionner singulier/pluriel (N) » (comptes réels), recherche.
- Compteur + segmenté « Tous / Non utilisés (N) ».
- **Ordinateur** : tableau dans un bloc blanc (Nom, Saisons, Allergènes en brun `#7A3412`, Recettes, actions). Un ingrédient à 0 recette affiche une pastille « 0 recette » et le bouton supprimer.
- **Téléphone** : liste (nom ; « N recettes · saisons » ; « Allergènes : … » en brun ; bouton modifier).

### 3.9 Accès invités (`08`)
- En-tête vert : « Accès invités », le texte d'explication actuel, bouton jaune « + Nouvel accès ».
- Une carte blanche par accès : nom (Fraunces) + badge « Actif » (vert) ou « Expiré » (pêche) ; « N recettes partagées · expire le … » ; « Dernière connexion : … » ou « Jamais utilisé » ; le **code** en police à chasse fixe sur fond sauge ; boutons Copier, Partager (désactivé si expiré), Modifier.
- Toutes les fonctions actuelles restent (création, modification, choix des recettes, expiration, partage, suppression).

### 3.10 Import / Export (`09`)
- En-tête vert : « Import / Export », sous-titre actuel, bouton secondaire « Exporter la BDD ».
- Bloc « Workflow d'import » (4 étapes numérotées), « Voir le prompt à donner à Claude Cowork » repliable, zone « JSON retourné par Claude », bouton vert « Importer les recettes ». Contenu et logique inchangés.

### 3.11 Paramétrage (`10`, `11`)
- En-tête vert : « Paramétrage » + sous-titre actuel.
- Un bloc blanc par liste (Allergènes, Types de plat, Contraintes alimentaires, et les autres listes existantes) : titre, description, bouton « + Ajouter », lignes avec modifier / supprimer.
- **Types de plat** : nouveau sélecteur de couleur (§4.2).

### 3.12 Menu Gestion — page téléphone (`02` barre du bas, `08`)
Voir §4.1.

---

## 4. Les trois nouveautés

### 4.1 Menu « Gestion »
Aujourd'hui la barre de navigation a 6 entrées + Déconnexion. On regroupe :
- **Ordinateur** : entrée « Gestion ⌄ » dans la nav ; au clic, menu déroulant (carte blanche, ombre douce) avec, pour chaque ligne, icône + libellé + petite description :
  - Accès invités — *Codes et recettes partagées* → `/acces`
  - Import / Export — *Ajouter des recettes, sauvegarder* → `/import`
  - Paramétrage — *Allergènes, types de plat, contraintes* → `/parametrage`
  - séparateur — Déconnexion
  « Gestion » est marqué actif quand on est sur l'une de ces trois pages. Fermeture au clic extérieur et à Échap, navigation clavier (réutiliser `components/ui/dropdown-menu.tsx`).
- **Téléphone** : 4e onglet de la barre du bas → nouvelle page **`/gestion`** (admin uniquement) listant les mêmes 3 entrées (avec chevron) et, à part, Déconnexion. Les pages Accès, Import, Paramétrage affichent sur téléphone un lien « ← Gestion » en haut de l'en-tête.
- `/gestion` doit être **refusée aux invités** par `middleware.ts`, comme les autres pages d'admin.
- Les invités ne voient jamais ce menu.

### 4.2 Couleur par type de plat
- **Base de données** : migration additive, à créer dans `supabase/migrations/AAAAMMJJ_couleur_type_plat.sql` **et** à reporter dans `supabase/schema.sql` :
  ```sql
  alter table public.listes_reference add column if not exists couleur text;
  -- valeurs par défaut des types existants (cf. §1)
  update public.listes_reference set couleur = '#F4E0C8' where type = 'type_plat' and nom = 'Plat' and couleur is null;
  -- … une ligne par type listé en §1
  ```
  Colonne nullable, ignorée pour les autres types de liste. **Ne pas exécuter la migration toi-même** : Quentin la lance dans l'éditeur SQL de Supabase (cf. §7).
- **Code** : `lib/couleurs-types.ts` avec la palette (nom + hex), la fonction `couleurDuType(nom, types)` et `premiereCouleurLibre(types)`. Le code doit fonctionner **même si la colonne n'existe pas encore ou vaut `null`** (repli sur la couleur par défaut du nom, sinon première libre, sinon Pêche).
- **Paramétrage** : dans le bloc Types de plat, chaque ligne a à gauche une pastille de la couleur + chevron (bouton, `aria-expanded`). Au clic, la palette de 20 couleurs s'ouvre sous la ligne (10 colonnes sur ordinateur, 5 sur téléphone, cases de 48 px) : « Couleur : Jaune » à gauche, « Un point : déjà utilisée » à droite ; la couleur actuelle est cochée ; les couleurs déjà prises par un autre type ont un petit point mais restent choisissables. Un clic enregistre (mise à jour Supabase) et referme. Une seule palette ouverte à la fois.
- À l'ajout d'un nouveau type : couleur = première libre.
- La couleur est utilisée partout où une carte recette est affichée (Léah et invités).

### 4.3 Encadré « Allergènes » sur la fiche
- Dans l'en-tête de la fiche : encadré pêche `#F8DDC6`, texte `#7A3412`, **discret** (retouche de Léah, §8) : icône ⚠ puis **une seule ligne de texte** « **Allergènes :** céleri, lait, sulfites, moutarde, gluten » (« Allergènes : » en gras, liste en minuscules, sans pastilles). L'encadré prend la **largeur de son contenu**, pas toute la largeur (il passe à la ligne si le texte est long).
- Source : les allergènes de la recette, tels qu'aujourd'hui.
- Si la recette n'a aucun allergène renseigné : **ne pas afficher l'encadré** (ne jamais écrire « sans allergène », les données importées ne sont pas toutes vérifiées).

---

## 5. Découpage en lots (ordre à respecter)

Les lots sont regroupés en **3 étapes**. Tu enchaînes les lots d'une même étape sans t'arrêter, avec un commit par lot. Tu t'arrêtes **uniquement à la fin d'une étape** :

- **Étape 1** = lots 0, 1, 2 (tests, fondations, navigation)
- **Étape 2** = lots 3, 4, 5, 6 (liste, fiche, connexion et invités, formulaire)
- **Étape 3** = lots 7, 8, 9 (autres écrans, dessins, retouches de Léah)
- puis l'audit (§6.4) dans une nouvelle session.

**Pas de questions en cours de route.** Pour un point non prévu, choisis l'option la plus sûre et la plus proche de l'app actuelle, puis note-le dans le compte rendu. Tu t'arrêtes pour demander **seulement** si c'est bloquant ou irréversible (suppression de données, écriture en base, changement des règles d'accès invités).

**Compte rendu de fin d'étape, court** (10 lignes max) :
1. Ce qui est fait (une ligne par lot).
2. Résultat de `npm run verif` et des tests e2e.
3. Les choix que tu as faits seul (une ligne chacun).
4. Ce que je dois regarder dans `npm run dev` (2-3 écrans max).
Pas de plan détaillé avant de commencer, pas de reformulation de la spec.

### Décisions déjà prises (ne pas redemander)
- Pas de base de test. Tests automatiques en **lecture seule**, sur `npm run dev` branché sur la vraie base. Aucun test d'écriture.
- Connexion des tests : par `npm run test:connexion` (§6.1), Quentin se connecte lui-même. Pas de fichier `.env.test.local`. Pour le refus d'accès invité, prendre une recette non partagée avec le code « Test », trouvée en lecture.
- Accessibilité (axe) au lot 0 : mesure seulement, non bloquante.
- `docs/redesign/avant/` : **ignoré par git** (vraies recettes). Le reste de `docs/` est commité sur `redesign`.
- `supabase/schema.sql` : remis à jour au lot 7 avec la migration couleur.
- Seule la version A compte. Ignorer tout ce qui s'appelle B, C ou D.

| Lot | Contenu |
|---|---|
| **0** · étape 1 | Branche `redesign`. Outillage de tests (§6) + **tests de non-régression écrits sur l'app actuelle, avant toute modification visuelle**. Sauvegarde de captures « avant » dans `docs/redesign/avant/`. |
| **1** · étape 1 | Fondations : polices (+ correction du bug `--font-sans`), variables de couleur, point de bascule 900 px, styles de base des composants `ui/` (boutons, champs, segmenté, dialogues). |
| **2** · étape 1 | En-tête vert, navigation ordinateur avec menu Gestion, barre d'onglets téléphone, page `/gestion`, middleware. |
| **3** · étape 2 | Liste des recettes Léah : recherche/tri, filtres (colonne + feuille téléphone), cartes, couleurs par type (code tolérant à la colonne absente). |
| **4** · étape 2 | Fiche recette Léah + encadré Allergènes + menu « ⋯ » téléphone. |
| **5** · étape 2 | Connexion, accueil invité, fiche invité. |
| **6** · étape 2 | Formulaire de recette (restylage seul). |
| **7** · étape 3 | Tips, Ingrédients, Accès invités, Import/Export, Paramétrage (+ sélecteur de couleur et migration SQL). |
| **8** · étape 3 | Petits dessins (si Quentin a dit oui dans son feu vert de l'étape 2, sinon sauter) : composant `Illustration` qui reprend les SVG des maquettes (carotte, piment, noix, menthe, oignon, mangue, poireau, algue, banane) et en choisit un d'après un mot-clé du titre ou des ingrédients ; sinon rien. |
| **9** · étape 3 | Retouches de Léah (§8), puis audit (§6.4). |

---

## 6. Tests et audit

### 6.1 Outillage à ajouter (lot 0)
- **Vitest** + **@testing-library/react** + jsdom pour la logique et les composants.
- **Playwright** (Chromium) + **@axe-core/playwright** pour les parcours et l'accessibilité, avec deux projets : `ordinateur` (1280×800) et `telephone` (390×844, tactile).
- Scripts `package.json` : `typecheck` (`tsc --noEmit`), `test` (vitest run), `test:e2e` (playwright test), `verif` (typecheck + test + build).
- **Connexion pour les tests, sans fichier à remplir** : écrire un script `npm run test:connexion` qui ouvre une fenêtre Chromium sur la page de connexion de `npm run dev`. Quentin s'y connecte lui-même deux fois : une fois avec le mot de passe de Léah, une fois avec le code invité « Test ». Playwright enregistre les deux sessions dans `e2e/.sessions/` (ajouté au `.gitignore`), et les tests réutilisent ces sessions. Quand une session a expiré, les tests s'arrêtent avec le message « Relance npm run test:connexion ». Tu ne vois, ne demandes et n'écris **jamais** de mot de passe ou de code. **Ne pas lire `.env.local`.**

### 6.2 Tests unitaires (au minimum)
- `lib/portions.ts` : mise à l'échelle des quantités, arrondis, quantités vides.
- `lib/mappers.ts` : conversions existantes.
- Comptage des filtres actifs et construction des filtres (extraire la logique en fonctions pures si besoin, sans changer son comportement).
- `lib/couleurs-types.ts` : couleur par défaut, première libre, repli si `null`, palette pleine.
- Rendu de la carte recette : « À vérifier » absent pour un invité ; lignes vides masquées ; couleur du premier type.
- Encadré Allergènes : affiché avec pastilles ; absent si liste vide.

### 6.3 Tests de bout en bout (ordinateur **et** téléphone)
**Lecture seule par défaut** (aucune écriture en base) :
1. Connexion avec un mauvais code → message d'erreur ; avec la session de Léah → liste.
2. Liste : recherche, tri, chaque filtre (dont multi-sélection des types), réinitialisation, pagination, retour depuis une fiche qui restaure l'état.
3. Fiche : ajustement des personnes modifie les quantités ; blocs vides masqués ; allergènes visibles.
4. Menu Gestion : ouverture, navigation vers les 3 pages, Échap ferme ; sur téléphone onglet Gestion → `/gestion` → page → « ← Gestion ».
5. Invité (avec la session invité) : accueil sans navigation ni Gestion ni « À vérifier » ; fiche sans Modifier/⋯ ; accès direct par URL à `/`, `/gestion`, `/acces`, `/parametrage`, `/recettes/<id>/modifier` et à une recette non partagée → **refusé/redirigé**.
6. Accessibilité : `axe` sans violation « serious » ou « critical » sur chaque écran ; navigation au clavier possible partout, focus visible.
7. Aucune erreur dans la console du navigateur.

**Pas de tests automatiques qui écrivent** (créer, modifier, supprimer) : l'app est branchée sur la vraie base. À la place, donner dans chaque compte rendu une courte liste de vérifications à faire à la main dans `npm run dev` (ex. : créer une recette « TEST », la modifier, la supprimer).

### 6.4 Audit final (lot 9)
À faire **dans une nouvelle session Claude Code** (après `/clear`), pour un regard neuf, en relisant ce document. Produire `docs/redesign/AUDIT.md` avec, pour chaque point, ✅ / ⚠️ / ❌ et une preuve (commande, capture, fichier) :
1. `npm run verif` passe ; `npm run test:e2e` passe sur les deux formats.
2. **Conformité visuelle** : captures Playwright de chaque écran en 1280 et 390 (`docs/redesign/apres/`), comparées une à une aux captures de référence ; lister les écarts.
3. **Non-régression fonctionnelle** : comparer avant/après écran par écran ; chaque information, bouton, filtre, tri, dialogue et confirmation présents avant le sont encore (s'appuyer sur `docs/redesign/avant/` et le code d'origine sur `main`).
4. **Sécurité des accès invités** : relire le diff de `middleware.ts`, `lib/auth.ts`, `lib/session.ts` et des routes API ; refaire les tentatives d'accès du test 5.
5. **Accessibilité** : contrastes (texte normal ≥ 4,5:1, y compris texte clair sur vert et texte sur chaque couleur de la palette), cibles ≥ 44 px, focus visible, libellés des boutons-icônes, `lang="fr"`.
6. **Performance** : Lighthouse mobile sur la liste et une fiche (noter les scores ; polices chargées via `next/font`, pas de décalage de mise en page).
7. **Base de données** : migration additive uniquement, `schema.sql` à jour, aucune donnée modifiée par les tests.
8. Liste de ce qui reste à faire ou à trancher.

---

## 7. Environnement et mise en production

- **Base** : `.env.local` pointe sur la **base réelle** de Léah. **Toute écriture touche ses vraies recettes** : aucune création, modification ou suppression par toi, ni par les tests.
- Pas de base de test : on travaille sur la vraie base, en **lecture seule** pour tout ce qui est automatique.
- **Ordre de mise en prod** (fait par Quentin, pas par toi) : 1) export de la base réelle (bouton « Exporter la BDD ») ; 2) migration SQL sur la base réelle (sans risque : colonne ajoutée, l'ancien code l'ignore) ; 3) push de `redesign` → prévisualisation Vercel testée par Léah sur son téléphone ; 4) fusion dans `main` → mise en ligne ; 5) en cas de souci, revenir au déploiement précédent depuis Vercel.

---

## 8. Retouches demandées par Léah

> Retouches validées par Léah, à faire au lot 9.

- **Police des titres** : remplacer *Young Serif* par *Fraunces* (`next/font/google`), partout où Young Serif est utilisé. Poids 400 pour les grands titres de page ; poids 500 pour « Carnet de recettes » (marque, connexion), les titres de section et les titres de carte. Vérifier qu'aucun titre long ne déborde (cartes, fiche).
- **Encadré Allergènes (fiche)** : plus discret — voir §4.3 (une ligne de texte, pas de pastilles, largeur du contenu, masqué s'il n'y a aucun allergène).

---

## 9. Hors périmètre (ne pas faire)
Mode « cuisiner » / étape en cours surlignée · assiettes dessinées · version « D » (vert sauge arrondi) · changement du tutoiement/vouvoiement · changement des textes d'erreur · nouvelle mise en page du formulaire · nouveaux filtres · thème sombre · photos générées.
