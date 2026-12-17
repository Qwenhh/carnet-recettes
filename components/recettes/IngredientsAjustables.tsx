'use client'

import * as React from 'react'
import { MinusIcon, PlusIcon, RotateCcwIcon } from 'lucide-react'

import type { RecetteIngredient } from '@/types'
import { ajusterQuantite } from '@/lib/portions'
import { Button } from '@/components/ui/button'

interface Groupe {
  nom: string
  items: RecetteIngredient[]
}

// Bloc « Ingrédients » avec un sélecteur de nombre de personnes.
// Calcul à l'écran uniquement : rien n'est enregistré, tout revient à la normale au rechargement.
export function IngredientsAjustables({
  groupes,
  nbPersonnes,
}: {
  groupes: Groupe[]
  nbPersonnes: number | null
}) {
  const base = nbPersonnes && nbPersonnes > 0 ? nbPersonnes : null
  const [saisie, setSaisie] = React.useState(base ? String(base) : '')

  const cible = Number(saisie.replace(',', '.'))
  const valide = base !== null && Number.isFinite(cible) && cible > 0
  const facteur = valide ? cible / base! : 1
  const modifie = valide && cible !== base

  const borner = (n: number) => String(Math.min(999, Math.max(1, n)))
  const pas = (delta: number) => setSaisie(borner((valide ? cible : base!) + delta))

  let nonAjustees = 0
  const groupesAffiches = groupes.map(({ nom, items }) => ({
    nom,
    items: items.map((ri) => {
      const q = ajusterQuantite(ri.quantite, facteur)
      if (modifie && !q.ajustee) nonAjustees++
      return { ri, q }
    }),
  }))

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">Ingrédients</h2>

      {base !== null && (
        <div className="mb-4 rounded-lg border border-border bg-muted/50 px-3 py-2">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">Pour</span>
            <Button type="button" variant="outline" size="icon-sm" onClick={() => pas(-1)} aria-label="Une personne de moins">
              <MinusIcon className="size-3.5" />
            </Button>
            <input
              type="text"
              inputMode="decimal"
              value={saisie}
              onChange={(e) => setSaisie(e.target.value.replace(/[^\d.,]/g, ''))}
              onBlur={() => { if (!valide) setSaisie(String(base)) }}
              className="h-7 w-14 rounded-md border border-input bg-background px-1 text-center text-sm"
              aria-label="Nombre de personnes"
            />
            <Button type="button" variant="outline" size="icon-sm" onClick={() => pas(1)} aria-label="Une personne de plus">
              <PlusIcon className="size-3.5" />
            </Button>
            <span className="text-muted-foreground">personnes</span>
            {modifie && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setSaisie(String(base))}>
                <RotateCcwIcon className="size-3.5" />
                Revenir à {base}
              </Button>
            )}
          </div>
          {modifie && (
            <p className="mt-1.5 text-xs text-muted-foreground">
              Quantités recalculées (recette écrite pour {base}). Rien n&apos;est enregistré.
              {nonAjustees > 0 && ` ${nonAjustees} quantité${nonAjustees > 1 ? 's' : ''} non ajustée${nonAjustees > 1 ? 's' : ''} (marquée${nonAjustees > 1 ? 's' : ''} *).`}
            </p>
          )}
        </div>
      )}

      {groupes.every((g) => g.items.length === 0) ? (
        <p className="text-sm text-muted-foreground">Aucun ingrédient renseigné.</p>
      ) : (
        <div className="space-y-4">
          {groupesAffiches.map(({ nom, items }, gi) => (
            <div key={gi}>
              {nom && (
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{nom}</p>
              )}
              <ul className="space-y-2">
                {items.map(({ ri, q }) => (
                  <li key={ri.ingredient.id} className="flex items-baseline gap-2 text-sm">
                    <span className="font-medium text-primary">
                      {q.texte} {ri.unite}
                      {modifie && !q.ajustee && <span title="Quantité non ajustée"> *</span>}
                    </span>
                    <span>{ri.ingredient.nom}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
