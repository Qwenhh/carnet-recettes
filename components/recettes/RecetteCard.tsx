'use client'

import Link from 'next/link'

import type { Recette } from '@/types'
import { couleurCarte, type TypePlat } from '@/lib/couleurs-types'

interface RecetteCardProps {
  recette: Recette
  // Types de plat avec leur couleur (facultatif : à défaut, couleurs par défaut du nom)
  types?: TypePlat[]
  // Espace invité : « À vérifier » n'est jamais affiché
  invite?: boolean
}

// « 45 min », « 1 h », « 1 h 30 »
export function formatTemps(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h} h ${m.toString().padStart(2, '0')}` : `${h} h`
}

export function RecetteCard({ recette, types, invite = false }: RecetteCardProps) {
  const tempsTotal =
    (recette.temps_preparation ?? 0) +
    (recette.temps_cuisson ?? 0) +
    (recette.temps_repos ?? 0)

  const tempsEtPersonnes = [
    tempsTotal > 0 ? formatTemps(tempsTotal) : null,
    recette.nb_personnes != null ? `${recette.nb_personnes} pers.` : null,
  ].filter(Boolean)

  return (
    <Link
      href={`/recettes/${recette.id}`}
      style={{ backgroundColor: couleurCarte(recette.types_plat, types) }}
      className="flex min-h-[226px] flex-col gap-3 rounded-lg p-4 text-encre transition-[filter] hover:brightness-[0.97] md:p-[18px]"
    >
      <div className="flex items-start justify-between gap-3 text-sm">
        <span className="font-semibold">{recette.types_plat.join(', ')}</span>
        {recette.verifiee ? (
          <span className="shrink-0 font-bold text-foret-profond">✓ Vérifiée</span>
        ) : (
          !invite && <span className="shrink-0 text-encre/70">À vérifier</span>
        )}
      </div>

      <h3 className="font-titre text-xl leading-snug font-medium [overflow-wrap:anywhere]">{recette.titre}</h3>

      <div className="mt-auto flex flex-col gap-1 text-sm text-encre/80">
        {tempsEtPersonnes.length > 0 && <span>{tempsEtPersonnes.join(' · ')}</span>}
        {recette.saisons.length > 0 && <span>{recette.saisons.join(', ')}</span>}
        {recette.allergenes.length > 0 && (
          <span>Contient : {recette.allergenes.map((a) => a.toLowerCase()).join(', ')}</span>
        )}
      </div>
    </Link>
  )
}
