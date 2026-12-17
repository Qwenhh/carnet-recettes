'use client'

import * as React from 'react'
import { SearchIcon, ArrowUpDownIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

import type { Recette } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { RecetteCard } from '@/components/recettes/RecetteCard'

type Tri = 'recent' | 'ancien' | 'alpha'

const TRIS: { value: Tri; label: string }[] = [
  { value: 'recent', label: 'Plus récent' },
  { value: 'ancien', label: 'Plus ancien' },
  { value: 'alpha',  label: 'A → Z' },
]

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = React.useState(value)
  React.useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

export default function PageInvite() {
  const [recettes, setRecettes] = React.useState<Recette[]>([])
  const [total, setTotal] = React.useState(0)
  const [parPage, setParPage] = React.useState(20)
  const [page, setPage] = React.useState(1)
  const [loading, setLoading] = React.useState(true)
  const [erreur, setErreur] = React.useState('')
  const [recherche, setRecherche] = React.useState('')
  const [tri, setTri] = React.useState<Tri>('recent')
  const rechercheDebounced = useDebounce(recherche, 350)

  // Seule la réponse à la requête la plus récente est prise en compte
  const derniereRequete = React.useRef(0)

  React.useEffect(() => {
    const numero = ++derniereRequete.current
    async function charger() {
      setLoading(true)
      setErreur('')
      const params = new URLSearchParams({ q: rechercheDebounced, tri, page: String(page) })
      try {
        const res = await fetch(`/api/invite/recettes?${params}`)
        if (numero !== derniereRequete.current) return
        if (res.status === 401) { window.location.href = '/login'; return }
        if (!res.ok) throw new Error()
        const data = await res.json()
        if (numero !== derniereRequete.current) return
        setRecettes(data.recettes)
        setTotal(data.total)
        setParPage(data.parPage)
      } catch {
        if (numero === derniereRequete.current) setErreur('Impossible de charger les recettes. Réessayez dans un instant.')
      } finally {
        if (numero === derniereRequete.current) setLoading(false)
      }
    }
    charger()
  }, [rechercheDebounced, tri, page])

  const nbPages = Math.max(1, Math.ceil(total / parPage))
  const rechercheActive = rechercheDebounced.trim() !== ''

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Recettes partagées avec vous</h1>

      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-0 flex-1">
          <SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Rechercher par titre ou ingrédient…"
            value={recherche}
            onChange={(e) => { setRecherche(e.target.value); setPage(1) }}
            className="pl-9"
          />
        </div>

        <div className="relative">
          <select
            value={tri}
            onChange={(e) => { setTri(e.target.value as Tri); setPage(1) }}
            className="h-8 appearance-none rounded-lg border border-input bg-background pl-8 pr-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
          >
            {TRIS.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <ArrowUpDownIcon className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>

      {erreur ? (
        <p className="py-10 text-center text-destructive">{erreur}</p>
      ) : loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-xl border border-border bg-muted" />
          ))}
        </div>
      ) : recettes.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted-foreground">
          <span className="text-5xl">🍽️</span>
          <p className="text-lg font-medium">
            {rechercheActive ? 'Aucune recette trouvée' : "Aucune recette n'a encore été partagée avec vous"}
          </p>
          {rechercheActive && <p className="text-sm">Essayez un autre mot.</p>}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {recettes.map((r) => <RecetteCard key={r.id} recette={r} />)}
          </div>
          {nbPages > 1 && (
            <div className="mt-2 flex items-center justify-center gap-3">
              <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="gap-1">
                <ChevronLeftIcon className="size-4" />
                <span className="hidden sm:inline">Précédent</span>
              </Button>
              <span className="text-sm text-muted-foreground">Page {page} / {nbPages}</span>
              <Button variant="outline" size="sm" disabled={page >= nbPages} onClick={() => setPage((p) => p + 1)} className="gap-1">
                <span className="hidden sm:inline">Suivant</span>
                <ChevronRightIcon className="size-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
