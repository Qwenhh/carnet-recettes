'use client'

import * as React from 'react'
import { LienRetourGestion } from '@/components/layout/LienRetourGestion'
import { Conteneur, EnteteVert } from '@/components/layout/EnteteVert'
import { UploadIcon, CheckCircleIcon, AlertCircleIcon, FileJsonIcon, ChevronDownIcon, DownloadIcon } from 'lucide-react'
import { toast } from 'sonner'

import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'

// ─── Types ────────────────────────────────────────────────────────────────

interface IngredientImport {
  nom: string
  quantite?: string
  unite?: string
  groupe?: string   // nom de la section (ex: "Émulsion", "Maki de poireau")
  saisons?: string[]
  allergenes?: string[]
}

interface EtapeSectionImport {
  nom: string       // ex: "Mise en oeuvre", "Dressage", "Sauce" — '' si section principale
  etapes: string[]
}

interface RecetteImport {
  titre: string
  descriptif?: string
  declinaisons?: string
  materiel?: string
  conservation?: string
  conseils?: string
  nb_personnes?: number
  temps_preparation?: number
  temps_cuisson?: number
  temps_repos?: number
  types_plat?: string[]
  saisons?: string[]
  contraintes_alimentaires?: string[]
  etapes_sections?: EtapeSectionImport[]
  etapes?: string[]  // fallback si pas de sections
  ingredients?: IngredientImport[]
}

type EtatLigne = 'attente' | 'en_cours' | 'ok' | 'erreur'
interface ResultatImport { titre: string; etat: EtatLigne; message?: string }

// ─── Prompt ───────────────────────────────────────────────────────────────

const PROMPT = `Tu vas analyser un dossier de photos de fiches recettes professionnelles, UNE PAR UNE dans l'ordre.

OBJECTIF : produire à la fin UN SEUL tableau JSON contenant toutes les recettes complètes.

━━━ RÈGLES DE LECTURE ━━━

Analyse chaque photo et détermine sa nature :

1. RECETTE COMPLÈTE sur une page → commence et se termine sur cette image (titre + ingrédients + préparation présents)

2. RECETTE SUR PLUSIEURS PAGES → fréquent ! Une recette peut occuper 2, 3 pages ou plus.
   - Page 1 : titre + début des ingrédients ou du texte, mais préparation absente ou incomplète
   - Pages suivantes : suite des ingrédients, suite de la préparation, dressage… sans nouveau titre
   - Indices d'une suite : pas de titre en haut, liste qui commence au milieu, numérotation qui continue, "suite…"
   - Dans ce cas : ATTENDS d'avoir toutes les pages avant d'ajouter la recette au JSON

3. PLUSIEURS RECETTES sur une même page → titres distincts, séparateurs visuels
   → crée autant d'objets que de recettes

En cas de doute sur une suite : regarde la photo suivante avant de conclure.

━━━ CHAMPS À EXTRAIRE ━━━

- titre : nom de la recette (obligatoire)
- descriptif : description courte si présente
- conseils : tout ce qui relève du "conseil du chef", "concept", "techniques/objectifs", notes pédagogiques — en un seul bloc de texte
- materiel : matériel et équipements nécessaires
- conservation : durée et mode de conservation
- declinaisons : variantes, alternatives, substitutions d'ingrédients
- nb_personnes : entier
- temps_preparation, temps_cuisson, temps_repos : entiers en minutes
- types_plat : tableau parmi → Entrée, Plat, Dessert, Snack, Sauce, Base, Boisson
- saisons : tableau parmi → Printemps, Été, Automne, Hiver
- contraintes_alimentaires : tableau (ex: ["Vegan", "Sans gluten", "Sans lactose"])

━━━ INGRÉDIENTS ━━━

Certaines recettes ont plusieurs sections d'ingrédients (ex: "Pour la pâte", "Pour la garniture", "Émulsion", "Mimosa"…).
Utilise le champ "groupe" pour indiquer la section de chaque ingrédient.
Si une seule liste sans titre de section → omets le champ groupe.

allergenes : uniquement parmi ces 14 → Gluten, Crustacés, Œufs, Poissons, Arachides, Soja, Lait, Fruits à coque, Céleri, Moutarde, Graines de sésame, Anhydride sulfureux et sulfites, Lupin, Mollusques

━━━ PRÉPARATION ━━━

Utilise "etapes_sections" pour les sections de préparation.
Chaque section a un "nom" (ex: "Mise en oeuvre", "Dressage", "Topping", "Sauce", "Émulsion") et des "etapes".
Si une seule section sans titre → nom: ""
Le dressage, les toppings et la finition vont dans leur propre section si c'est indiqué séparément sur la fiche.
IMPORTANT : les étapes sont toujours des strings simples, jamais des objets.

━━━ FORMAT DE SORTIE ━━━

Quand tu as parcouru TOUTES les photos, retourne UN SEUL tableau JSON avec toutes les recettes :

[
  {
    "titre": "Bouillon d'épluchures",
    "materiel": "Rondeau haut, couvercle, chinois-étamine",
    "conservation": "3 jours au frais",
    "conseils": "Intégrer des épluchures / réaliser une recette zéro déchet. Varier les légumes selon la saison.",
    "declinaisons": "Varier les légumes et les épluchures en fonction de la saisonnalité.",
    "nb_personnes": 6,
    "temps_preparation": 20,
    "temps_cuisson": 60,
    "temps_repos": 30,
    "contraintes_alimentaires": ["Vegan"],
    "ingredients": [
      { "nom": "Oignon", "quantite": "2", "unite": "pièces", "groupe": "Bouillon" },
      { "nom": "Champignons shiitake déshydratés", "quantite": "3", "unite": "pièces", "groupe": "Garniture aromatique" },
      { "nom": "Sauce soja tamari", "quantite": "2", "unite": "càs", "allergenes": ["Soja"] }
    ],
    "etapes_sections": [
      {
        "nom": "",
        "etapes": [
          "Peler et émincer les oignons. Nettoyer et émincer les champignons.",
          "Faire suer sur feu vif les oignons puis les champignons avec l'huile d'olive.",
          "Mouiller avec la sauce tamari et le vin rouge, remuer jusqu'à évaporation.",
          "Ajouter les épluchures triées, lavées et émincées.",
          "Couvrir d'eau et porter à ébullition. Laisser mijoter 1 heure.",
          "Hors du feu, laisser infuser 30 minutes à couvert puis filtrer au chinois."
        ]
      }
    ]
  },
  {
    "titre": "Maki de poireau, mimosa de tofu",
    "ingredients": [
      { "nom": "Poireau", "quantite": "1", "unite": "pièce/personne", "groupe": "Maki" },
      { "nom": "Lait de soja", "quantite": "75", "unite": "g", "groupe": "Émulsion", "allergenes": ["Soja"] }
    ],
    "etapes_sections": [
      { "nom": "Mise en oeuvre", "etapes": ["Nettoyer et parer les poireaux.", "Cuire à la vapeur 10 à 15 minutes."] },
      { "nom": "Dressage", "etapes": ["Trancher le maki et dresser sur l'assiette.", "Pocher l'émulsion."] }
    ]
  }
]

Ne retourne RIEN avant d'avoir analysé toutes les photos. Pas de texte, pas de commentaires, uniquement le tableau JSON final.
Si une information est illisible, omets le champ. Ne jamais inventer.`

// ─── Normalisation des ingrédients ────────────────────────────────────────
// Claude retourne les ingrédients dans deux formats :
//   Format plat    : [{ nom, quantite, unite, groupe? }]
//   Format groupé  : [{ groupe, items: [{ nom, quantite, unite }] }]
// On normalise tout vers le format plat avec groupe sur chaque ligne.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normaliserIngredients(raw: any[]): IngredientImport[] {
  const result: IngredientImport[] = []
  for (const item of raw) {
    if (!item) continue
    // Format groupé : { groupe, items: [...] }
    if (item.items && Array.isArray(item.items)) {
      for (const ing of item.items) {
        if (!ing?.nom) continue
        result.push({
          nom: ing.nom,
          quantite: ing.quantite,
          unite: ing.unite,
          groupe: item.groupe ?? ing.groupe ?? undefined,
          saisons: ing.saisons,
          allergenes: ing.allergenes,
        })
      }
    } else if (item.nom) {
      // Format plat : { nom, quantite, unite, groupe? }
      result.push(item as IngredientImport)
    }
  }
  return result
}

// ─── Normalisation du titre ───────────────────────────────────────────────
// Si le titre est en MAJUSCULES (ou quasi), on le passe en "Phrase case".
// Ex : "SAUCE DE BASE" → "Sauce de base"
// Les titres déjà en casse mixte ne sont pas modifiés.

function formaliserTitre(titre: string): string {
  if (!titre) return titre
  const lettres = titre.replace(/[^a-zA-ZÀ-ÿ]/g, '')
  if (!lettres.length) return titre
  const majuscules = lettres.split('').filter((c) => c === c.toUpperCase() && c !== c.toLowerCase()).length
  // Si plus de 70 % des lettres sont en majuscules → normaliser
  if (majuscules / lettres.length > 0.7) {
    const lower = titre.toLowerCase()
    return lower.charAt(0).toUpperCase() + lower.slice(1)
  }
  return titre
}

// ─── Normalisation des tableaux ───────────────────────────────────────────
// Claude retourne parfois une string là où on attend un tableau.
// Cette fonction accepte string, string[], null, undefined → string[]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toArray(val: any): string[] {
  if (!val) return []
  if (Array.isArray(val)) return val.map(String).filter(Boolean)
  if (typeof val === 'string') {
    // Essayer de parser si c'est du JSON stringifié (ex: '["Vegan"]')
    const trimmed = val.trim()
    if (trimmed.startsWith('[')) {
      try { return JSON.parse(trimmed) } catch { /* ignore */ }
    }
    // Sinon : string simple → tableau d'un élément (pas de split sur virgule
    // car "Anhydride sulfureux et sulfites" contient une virgule)
    return [val].filter(Boolean)
  }
  return []
}

// ─── Composant principal ───────────────────────────────────────────────────

export default function PageImport() {
  const [json, setJson] = React.useState('')
  const [resultats, setResultats] = React.useState<ResultatImport[]>([])
  const [importEnCours, setImportEnCours] = React.useState(false)
  const [promptOuvert, setPromptOuvert] = React.useState(false)
  const [typesPlatValides, setTypesPlatValides] = React.useState<string[]>([])

  React.useEffect(() => {
    async function chargerTypesPlat() {
      const { data } = await supabase
        .from('listes_reference')
        .select('nom')
        .eq('type', 'type_plat')
        .order('nom')
      setTypesPlatValides((data ?? []).map((d) => d.nom))
    }
    chargerTypesPlat()
  }, [])

  // Ne garde que les types de plat définis dans le paramétrage (insensible à la casse)
  function filtrerTypesPlat(valeurs: string[]): string[] {
    const result: string[] = []
    for (const v of valeurs) {
      const match = typesPlatValides.find((t) => t.toLowerCase() === v.toLowerCase())
      if (match) result.push(match)
    }
    return result
  }

  function validerJson(): RecetteImport[] | null {
    try {
      const parsed = JSON.parse(json)
      return Array.isArray(parsed) ? parsed : [parsed]
    } catch {
      toast.error('JSON invalide — vérifiez la syntaxe')
      return null
    }
  }

  async function importerRecettes() {
    const recettes = validerJson()
    if (!recettes || recettes.length === 0) { toast.error('Aucune recette à importer'); return }

    setImportEnCours(true)
    setResultats(recettes.map((r) => ({ titre: r.titre || 'Sans titre', etat: 'attente' })))

    for (let i = 0; i < recettes.length; i++) {
      const rec = recettes[i]
      setResultats((prev) => prev.map((r, idx) => idx === i ? { ...r, etat: 'en_cours' } : r))

      try {
        // ── Construire etapes_sections + etapes plat ──
        let etapes_sections: EtapeSectionImport[] = []
        if (rec.etapes_sections?.length) {
          etapes_sections = rec.etapes_sections
        } else if (rec.etapes?.length) {
          etapes_sections = [{ nom: '', etapes: rec.etapes }]
        }
        const etapes_flat = etapes_sections.flatMap((s) => s.etapes)

        // ── Normaliser les ingrédients (format plat ou groupé) ──
        const ingredients = normaliserIngredients(rec.ingredients ?? [])

        // ── Déduire les allergènes depuis les ingrédients ──
        const allergenes = Array.from(new Set(
          ingredients.flatMap((i) => toArray(i.allergenes))
        ))

        // ── Insérer la recette ──
        const { data: recetteData, error: errRecette } = await supabase
          .from('recettes')
          .insert({
            titre: formaliserTitre(rec.titre || 'Sans titre'),
            descriptif: rec.descriptif ?? null,
            declinaisons: rec.declinaisons ?? null,
            materiel: rec.materiel ?? null,
            conservation: rec.conservation ?? null,
            conseils: rec.conseils ?? null,
            nb_personnes: rec.nb_personnes ?? null,
            temps_preparation: rec.temps_preparation ?? null,
            temps_cuisson: rec.temps_cuisson ?? null,
            temps_repos: rec.temps_repos ?? null,
            types_plat: filtrerTypesPlat(toArray(rec.types_plat)),
            saisons: toArray(rec.saisons),
            contraintes_alimentaires: toArray(rec.contraintes_alimentaires),
            allergenes,
            etapes: etapes_flat,
            etapes_sections: etapes_sections.length > 0 ? etapes_sections : null,
          })
          .select()
          .single()

        if (errRecette || !recetteData) throw new Error(errRecette?.message || 'Erreur création recette')

        // ── Insérer les ingrédients avec groupe et ordre (en batch) ──
        if (ingredients.length > 0) {
          const nomsUniques = Array.from(new Set(ingredients.map((i) => i.nom)))
          const payloadIngredients = nomsUniques.map((nom) => {
            const ing = ingredients.find((i) => i.nom === nom)!
            return { nom, saisons: ing.saisons ?? [], allergenes: ing.allergenes ?? [] }
          })

          const { data: ingrsData, error: errIngrs } = await supabase
            .from('ingredients')
            .upsert(payloadIngredients, { onConflict: 'nom' })
            .select()

          if (errIngrs || !ingrsData) throw new Error(errIngrs?.message || 'Erreur création des ingrédients')

          const idParNom = new Map(ingrsData.map((i) => [i.nom, i.id]))

          // La table autorise un même ingrédient dans plusieurs sections différentes
          // (ex: "Sel" dans "Pâte" ET dans "Garniture"), mais pas deux fois dans la
          // MÊME section — ça reste une vraie erreur de saisie qu'on ignore ici.
          const clesVues = new Set<string>()
          const doublonsIgnores: string[] = []
          const payloadLiaisons = ingredients
            .map((ing, ii) => {
              const ingredient_id = idParNom.get(ing.nom)
              if (!ingredient_id) return null
              const groupe = ing.groupe?.trim() || null
              const cle = `${ingredient_id}::${groupe ?? ''}`
              if (clesVues.has(cle)) {
                doublonsIgnores.push(ing.nom)
                return null
              }
              clesVues.add(cle)
              return {
                recette_id: recetteData.id,
                ingredient_id,
                quantite: ing.quantite ?? '',
                unite: ing.unite ?? '',
                groupe,
                ordre: ii,
              }
            })
            .filter((l): l is NonNullable<typeof l> => l !== null)

          const { error: errLiaisons } = await supabase
            .from('recette_ingredients')
            .upsert(payloadLiaisons, { onConflict: 'recette_id,ingredient_id,groupe' })

          if (errLiaisons) throw new Error(errLiaisons.message)

          if (doublonsIgnores.length > 0) {
            toast.warning(
              `« ${rec.titre || 'Sans titre'} » : ingrédient(s) en double ignoré(s) — ${doublonsIgnores.join(', ')} (à vérifier/ajouter manuellement)`
            )
          }
        }

        setResultats((prev) => prev.map((r, idx) => idx === i ? { ...r, etat: 'ok' } : r))
      } catch (err) {
        setResultats((prev) => prev.map((r, idx) => idx === i ? { ...r, etat: 'erreur', message: String(err) } : r))
      }
    }

    setImportEnCours(false)
    toast.success('Import terminé !')
  }

  const nbOk = resultats.filter((r) => r.etat === 'ok').length
  const nbErreur = resultats.filter((r) => r.etat === 'erreur').length

  return (
    <>
      <EnteteVert
        titre="Import / Export"
        retour={<LienRetourGestion surVert />}
        sousTitre="Analysez vos photos avec Claude, collez le JSON ici, importez."
        actions={
          <Button variant="contour-clair" render={<a href="/api/export" download />}>
            <DownloadIcon className="size-4" />
            Exporter la BDD
          </Button>
        }
      />

      <Conteneur className="max-w-3xl">
      {/* Workflow */}
      <section className="mb-6 rounded-xl border border-filet bg-white p-5">
        <div className="flex items-center gap-2 mb-4">
          <FileJsonIcon className="size-5 text-foret" />
          <h2 className="font-titre text-xl font-medium text-foret">Workflow d'import</h2>
        </div>

        <ol className="space-y-3">
          {[
            {
              n: '1',
              titre: 'Photographiez vos fiches recettes',
              detail: 'Une photo par page. Si une recette tient sur plusieurs pages, photographiez-les dans l\'ordre. Nommez les fichiers dans l\'ordre (001.jpg, 002.jpg…) si vous en avez plusieurs.',
            },
            {
              n: '2',
              titre: 'Donnez les photos + le prompt à Claude',
              detail: 'Copiez le prompt ci-dessous et envoyez-le à Claude avec vos photos en pièces jointes (claude.ai ou Claude Cowork). Fonctionne pour 1 recette comme pour 100.',
            },
            {
              n: '3',
              titre: 'Claude retourne un tableau JSON',
              detail: 'Il regroupe les recettes sur plusieurs pages, détecte plusieurs recettes sur une même page, et retourne un seul tableau JSON à la fin.',
            },
            {
              n: '4',
              titre: 'Collez le JSON ici et importez',
              detail: 'Collez le tableau JSON retourné par Claude dans la zone ci-dessous et cliquez sur Importer.',
            },
          ].map(({ n, titre, detail }) => (
            <li key={n} className="flex gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foret text-sm font-bold text-white">
                {n}
              </span>
              <div>
                <p className="text-base font-semibold">{titre}</p>
                <p className="text-sm text-texte-secondaire">{detail}</p>
              </div>
            </li>
          ))}
        </ol>

        {/* Prompt */}
        <div className="mt-4 border-t border-border pt-4">
          <button
            type="button"
            onClick={() => setPromptOuvert((v) => !v)}
            className="flex w-full items-center justify-between text-sm font-medium hover:text-primary"
          >
            <span>Voir le prompt à donner à Claude Cowork</span>
            <ChevronDownIcon className={`size-4 transition-transform ${promptOuvert ? 'rotate-180' : ''}`} />
          </button>
          {promptOuvert && (
            <div className="mt-3 rounded-lg bg-muted p-3">
              <pre className="whitespace-pre-wrap text-xs text-foreground leading-relaxed">{PROMPT}</pre>
              <Button
                size="sm"
                variant="outline"
                className="mt-3"
                onClick={() => { navigator.clipboard.writeText(PROMPT); toast.success('Prompt copié !') }}
              >
                Copier le prompt
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Zone JSON */}
      <section className="mb-4">
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="json-import" className="text-[0.9375rem] font-bold">JSON retourné par Claude</label>
          {json.trim() && (
            <button
              type="button"
              onClick={() => setJson('')}
              className="min-h-11 text-sm text-texte-secondaire underline hover:text-foreground"
            >
              Effacer
            </button>
          )}
        </div>
        <Textarea
          id="json-import"
          value={json}
          onChange={(e) => setJson(e.target.value)}
          placeholder={'[\n  {\n    "titre": "Ma recette",\n    ...\n  }\n]'}
          rows={12}
          className="font-mono text-xs"
        />
      </section>

      <Button
        onClick={importerRecettes}
        disabled={importEnCours || !json.trim()}
        className="w-full"
        size="lg"
      >
        <UploadIcon className="size-4" />
        {importEnCours ? 'Import en cours…' : 'Importer les recettes'}
      </Button>

      {/* Résultats */}
      {resultats.length > 0 && (
        <section className="mt-6 rounded-xl border border-filet bg-white p-4">
          <div className="mb-3 flex items-center gap-3">
            <span className="font-medium text-sm">Résultats</span>
            {nbOk > 0 && <Badge variant="default">{nbOk} importée{nbOk > 1 ? 's' : ''}</Badge>}
            {nbErreur > 0 && <Badge variant="destructive">{nbErreur} erreur{nbErreur > 1 ? 's' : ''}</Badge>}
          </div>
          <ul className="space-y-2">
            {resultats.map((r, i) => (
              <li key={i} className="flex items-center gap-3 text-sm">
                {r.etat === 'ok' && <CheckCircleIcon className="size-4 shrink-0 text-green-600" />}
                {r.etat === 'erreur' && <AlertCircleIcon className="size-4 shrink-0 text-destructive" />}
                {r.etat === 'en_cours' && <div className="size-4 shrink-0 animate-spin rounded-full border-2 border-primary border-t-transparent" />}
                {r.etat === 'attente' && <div className="size-4 shrink-0 rounded-full border-2 border-muted-foreground" />}
                <span className={r.etat === 'erreur' ? 'text-destructive' : ''}>{r.titre}</span>
                {r.message && <span className="text-xs text-muted-foreground truncate">{r.message}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
      </Conteneur>
    </>
  )
}
