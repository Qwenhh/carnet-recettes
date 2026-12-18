import { describe, expect, it } from 'vitest'
import { compterFiltresActifs } from '@/lib/filtres'
import { FILTRES_DEFAUT } from '@/types'

describe('compterFiltresActifs', () => {
  it('vaut 0 par défaut', () => {
    expect(compterFiltresActifs(FILTRES_DEFAUT)).toBe(0)
  })
  it('compte chaque famille de filtre une seule fois, même multi-sélection', () => {
    expect(compterFiltresActifs({ ...FILTRES_DEFAUT, types_plat: ['Plat', 'Dessert'] })).toBe(1)
    expect(compterFiltresActifs({ ...FILTRES_DEFAUT, saisons: ['Été', 'Hiver'] })).toBe(1)
  })
  it('compte temps, personnes et vérification', () => {
    expect(
      compterFiltresActifs({
        ...FILTRES_DEFAUT,
        temps_preparation_max: 45,
        temps_cuisson_max: 30,
        nb_personnes_tranche: '4-6',
        verification: 'verifiees',
      })
    ).toBe(4)
  })
  it('compte contraintes et allergènes exclus', () => {
    expect(
      compterFiltresActifs({ ...FILTRES_DEFAUT, contraintes_alimentaires: ['Vegan'], allergenes_exclure: ['Gluten'] })
    ).toBe(2)
  })
  it('ignore un temps à la valeur maximale (sans limite)', () => {
    expect(compterFiltresActifs({ ...FILTRES_DEFAUT, temps_cuisson_max: 240 })).toBe(0)
  })
})
