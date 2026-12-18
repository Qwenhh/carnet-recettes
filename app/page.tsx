'use client'

import * as React from 'react'
import Link from 'next/link'
import { PlusIcon, RotateCcwIcon, ChevronsLeftIcon, ChevronsRightIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

import { supabase } from '@/lib/supabase'
import { mapRecetteAny } from '@/lib/mappers'
import type { FiltresRecettes, Recette } from '@/types'
import { FILTRES_DEFAUT } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { RecetteCard } from '@/components/recettes/RecetteCard'
import { BarreRecherche } from '@/components/layout/BarreRecherche'
import { Conteneur, EnteteVert } from '@/components/layout/EnteteVert'
import { chargerTypesPlat, type TypePlat } from '@/lib/couleurs-types'
import { PanneauFiltres, FiltresMobileTrigger } from '@/components/filtres/PanneauFiltres'

const PER_PAGE = 20
const ETAT_STORAGE_KEY = 'recettes-liste-etat'

type Options = {
  types_plat: string[]
  contraintes_alimentaires: string[]
  allergenes: string[]
}

type Tri = 'recent' | 'ancien' | 'alpha'

const TRIS: { value: Tri; label: string }[] = [
  { value: 'recent', label: 'Plus récent' },
  { value: 'ancien', label: 'Plus ancien' },
  { value: 'alpha',  label: 'A → Z' },
]

function CardSkeleton() {
  return <div className="h-[226px] animate-pulse rounded-lg bg-brume" />
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = React.useState(value)
  React.useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

export default function PageListe() {
  const [recettes, setRecettes] = React.useState<Recette[]>([])
  const [total, setTotal] = React.useState(0)
  const [page, setPage] = React.useState(1)
  const [loading, setLoading] = React.useState(true)
  const [recherche, setRecherche] = React.useState('')
  const [tri, setTri] = React.useState<Tri>('recent')
  const [filtres, setFiltres] = React.useState<FiltresRecettes>(FILTRES_DEFAUT)
  const [options, setOptions] = React.useState<Options>({
    types_plat: [],
    contraintes_alimentaires: [],
    allergenes: [],
  })

  React.useEffect(() => {
    async function chargerOptions() {
      const { data } = await supabase
        .from('listes_reference')
        .select('nom, type')
        .order('nom')
      if (!data) return
      const grouped: Options = { types_plat: [], contraintes_alimentaires: [], allergenes: [] }
      for (const item of data) {
        if (item.type === 'type_plat') grouped.types_plat.push(item.nom)
        else if (item.type === 'contrainte_alimentaire') grouped.contraintes_alimentaires.push(item.nom)
        else if (item.type === 'allergene') grouped.allergenes.push(item.nom)
      }
      setOptions(grouped)
    }
    chargerOptions()
  }, [])

  const [typesPlat, setTypesPlat] = React.useState<TypePlat[]>([])
  React.useEffect(() => { chargerTypesPlat(supabase).then(setTypesPlat) }, [])

  const filtresDebounced = useDebounce(filtres, 300)
  const rechercheDebounced = useDebounce(recherche, 400)

  // Empêche le reset de page et la sauvegarde d'écraser l'état pendant la restauration au montage
  const restaurationEnCours = React.useRef(true)

  // Restaurer recherche/tri/filtres/page depuis la session au montage (ex: retour depuis une recette)
  React.useEffect(() => {
    try {
      const raw = sessionStorage.getItem(ETAT_STORAGE_KEY)
      if (raw) {
        const saved = JSON.parse(raw) as Partial<{
          recherche: string
          tri: Tri
          filtres: FiltresRecettes
          page: number
        }>
        if (saved.recherche) setRecherche(saved.recherche)
        if (saved.tri) setTri(saved.tri)
        if (saved.filtres) setFiltres(saved.filtres)
        if (saved.page) setPage(saved.page)
      }
    } catch { /* sessionStorage indisponible ou état invalide */ }
    // Le debounce répercute la restauration après son délai (400ms max) :
    // on attend un peu plus avant de réactiver le reset de page au changement de filtre
    const t = setTimeout(() => { restaurationEnCours.current = false }, 500)
    return () => clearTimeout(t)
  }, [])

  // Sauvegarder l'état à chaque changement (une fois la restauration terminée)
  React.useEffect(() => {
    if (restaurationEnCours.current) return
    sessionStorage.setItem(ETAT_STORAGE_KEY, JSON.stringify({ recherche, tri, filtres, page }))
  }, [recherche, tri, filtres, page])

  React.useEffect(() => {
    if (restaurationEnCours.current) return
    setPage(1)
  }, [filtresDebounced, rechercheDebounced, tri])
  React.useEffect(() => { fetchRecettes() }, [filtresDebounced, rechercheDebounced, page, tri]) // eslint-disable-line react-hooks/exhaustive-deps

  async function fetchRecettes() {
    setLoading(true)

    const terme = rechercheDebounced.trim()

    // ── Recherche via RPC (insensible aux accents et à la casse) ──
    let idsRecherche: string[] | null = null
    if (terme) {
      const { data } = await supabase.rpc('search_recette_ids', { terme })
      idsRecherche = (data ?? []).map((r: { id: string }) => r.id)
    }

    // ── Requête principale ──
    let query = supabase
      .from('recettes')
      .select('*, recette_ingredients(quantite, unite, groupe, ordre, ingredients(id, nom, saisons, allergenes))', { count: 'exact' })

    // Tri
    if (tri === 'recent') query = query.order('created_at', { ascending: false })
    else if (tri === 'ancien') query = query.order('created_at', { ascending: true })
    else query = query.order('titre', { ascending: true })

    // Filtrer par IDs si recherche active
    if (idsRecherche !== null) {
      if (idsRecherche.length === 0) {
        // Aucun résultat
        setRecettes([])
        setTotal(0)
        setLoading(false)
        return
      }
      query = query.in('id', idsRecherche)
    }

    // Filtres
    if (filtresDebounced.saisons.length) query = query.overlaps('saisons', filtresDebounced.saisons)
    if (filtresDebounced.types_plat.length) query = query.overlaps('types_plat', filtresDebounced.types_plat)
    if (filtresDebounced.contraintes_alimentaires.length) query = query.overlaps('contraintes_alimentaires', filtresDebounced.contraintes_alimentaires)
    if (filtresDebounced.allergenes_exclure.length) query = query.not('allergenes', 'ov', `{${filtresDebounced.allergenes_exclure.join(',')}}`)
    if (filtresDebounced.temps_preparation_max < 240) query = query.lte('temps_preparation', filtresDebounced.temps_preparation_max)
    if (filtresDebounced.temps_cuisson_max < 240) query = query.lte('temps_cuisson', filtresDebounced.temps_cuisson_max)
    if (filtresDebounced.nb_personnes_tranche) {
      const [min, max] = filtresDebounced.nb_personnes_tranche.split('-').map(Number)
      query = query.gte('nb_personnes', min).lte('nb_personnes', max)
    }
    if (filtresDebounced.verification === 'verifiees') query = query.eq('verifiee', true)
    else if (filtresDebounced.verification === 'non_verifiees') query = query.eq('verifiee', false)

    const from = (page - 1) * PER_PAGE
    const { data, count } = await query.range(from, from + PER_PAGE - 1)
    setRecettes((data ?? []).map(mapRecetteAny) as Recette[])
    setTotal(count ?? 0)
    setLoading(false)
  }

  const nbPages = Math.ceil(total / PER_PAGE)
  const filtresActifs = JSON.stringify(filtres) !== JSON.stringify(FILTRES_DEFAUT)

  const [pageInput, setPageInput] = React.useState(String(page))
  React.useEffect(() => { setPageInput(String(page)) }, [page])

  function allerALaPage(valeur: string) {
    const n = parseInt(valeur, 10)
    if (!isNaN(n) && n >= 1 && n <= nbPages) setPage(n)
    else setPageInput(String(page))
  }

  return (
    <>
      <EnteteVert
        titre="Mes recettes"
        actions={
          <Button variant="jaune" size="lg" render={<Link href="/recettes/nouvelle" />} className="max-md:size-12 max-md:px-0" aria-label="Nouvelle recette">
            <PlusIcon className="size-5" />
            <span className="max-md:sr-only">Nouvelle recette</span>
          </Button>
        }
      >
        <BarreRecherche recherche={recherche} onRecherche={setRecherche} tri={tri} onTri={setTri} optionsTri={TRIS}>
          <FiltresMobileTrigger
            filtres={filtres}
            onChange={(p) => setFiltres((prev) => ({ ...prev, ...p }))}
            options={options}
            nbResultats={total}
          />
          {filtresActifs && (
            <Button variant="contour-clair" size="icon" onClick={() => setFiltres(FILTRES_DEFAUT)} aria-label="Réinitialiser les filtres" className="size-12 shrink-0 md:hidden">
              <RotateCcwIcon className="size-4" />
            </Button>
          )}
        </BarreRecherche>
      </EnteteVert>

      <Conteneur>
      <div className="flex gap-8">
        <PanneauFiltres
          filtres={filtres}
          onChange={(p) => setFiltres((prev) => ({ ...prev, ...p }))}
          options={options}
          nbResultats={total}
        />

        <div className="min-w-0 flex-1">
          <p className="mb-4 text-sm text-texte-secondaire" aria-live="polite">{loading ? '' : `${total} recette${total > 1 ? 's' : ''}`}</p>
          {loading ? (
            <div className="grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 min-[1100px]:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : recettes.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted-foreground">
              <span className="text-5xl">🍽️</span>
              <p className="text-lg font-medium">Aucune recette trouvée</p>
              <p className="text-sm">Modifiez vos filtres ou ajoutez une nouvelle recette.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 min-[1100px]:grid-cols-3">
                {recettes.map((r) => <RecetteCard key={r.id} recette={r} types={typesPlat} />)}
              </div>
              {nbPages > 1 && (
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                  <Button variant="outline" size="icon" disabled={page === 1} onClick={() => setPage(1)} aria-label="Première page">
                    <ChevronsLeftIcon className="size-4" />
                  </Button>
                  <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)} aria-label="Précédent" className="gap-1 px-2 sm:px-2.5">
                    <ChevronLeftIcon className="size-4" />
                    <span className="hidden sm:inline">Précédent</span>
                  </Button>
                  <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <span className="hidden sm:inline">Page</span>
                    <input
                      type="number"
                      aria-label="Numéro de page"
                      min={1}
                      max={nbPages}
                      value={pageInput}
                      onChange={(e) => setPageInput(e.target.value)}
                      onBlur={(e) => allerALaPage(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.currentTarget.blur() } }}
                      className="h-11 w-14 rounded-[10px] border border-input bg-card text-center text-sm text-foreground [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    / {nbPages}
                  </span>
                  <Button variant="outline" size="sm" disabled={page === nbPages} onClick={() => setPage((p) => p + 1)} aria-label="Suivant" className="gap-1 px-2 sm:px-2.5">
                    <span className="hidden sm:inline">Suivant</span>
                    <ChevronRightIcon className="size-4" />
                  </Button>
                  <Button variant="outline" size="icon" disabled={page === nbPages} onClick={() => setPage(nbPages)} aria-label="Dernière page">
                    <ChevronsRightIcon className="size-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      </Conteneur>
    </>
  )
}
