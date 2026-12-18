'use client'

import { CheckIcon } from 'lucide-react'

import { PALETTE } from '@/lib/couleurs-types'

// Palette de 20 couleurs d'un type de plat (SPEC §4.2). Les couleurs déjà prises par un autre type
// portent un petit point mais restent choisissables.
export function PaletteCouleurs({
  couleurActuelle,
  prises,
  onChoisir,
}: {
  couleurActuelle: string
  prises: Set<string>
  onChoisir: (hex: string) => void
}) {
  const actuelle = PALETTE.find((c) => c.hex.toUpperCase() === couleurActuelle.toUpperCase())
  return (
    <div className="mt-1 mb-2 rounded-lg border border-filet bg-white p-3" data-testid="palette-couleurs">
      <div className="mb-3 flex items-center justify-between gap-3 text-sm">
        <span>
          Couleur : <strong>{actuelle?.nom ?? 'personnalisée'}</strong>
        </span>
        <span className="flex items-center gap-1.5 text-texte-secondaire">
          <span aria-hidden className="size-2 rounded-full bg-encre" /> déjà utilisée
        </span>
      </div>
      <div className="grid grid-cols-5 gap-2 md:grid-cols-10">
        {PALETTE.map((c) => {
          const choisie = c.hex.toUpperCase() === couleurActuelle.toUpperCase()
          const prise = prises.has(c.hex.toUpperCase()) && !choisie
          return (
            <button
              key={c.hex}
              type="button"
              onClick={() => onChoisir(c.hex)}
              aria-label={`${c.nom}${prise ? ' (déjà utilisée)' : ''}`}
              aria-pressed={choisie}
              style={{ backgroundColor: c.hex }}
              className="relative flex size-12 items-center justify-center rounded-lg border border-black/10"
            >
              {choisie && <CheckIcon className="size-5 text-encre" aria-hidden />}
              {prise && <span aria-hidden className="absolute right-1.5 bottom-1.5 size-2 rounded-full bg-encre" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
