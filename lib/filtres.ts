import type { FiltresRecettes } from '@/types'

// Nombre de filtres actifs (pastille « Filtres » et bouton Réinitialiser)
export function compterFiltresActifs(filtres: FiltresRecettes): number {
  let n = 0
  if (filtres.saisons.length) n++
  if (filtres.types_plat.length) n++
  if (filtres.contraintes_alimentaires.length) n++
  if (filtres.allergenes_exclure.length) n++
  if (filtres.temps_preparation_max < 240) n++
  if (filtres.temps_cuisson_max < 240) n++
  if (filtres.nb_personnes_tranche) n++
  if (filtres.verification !== 'toutes') n++
  return n
}
