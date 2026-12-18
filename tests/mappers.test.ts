import { describe, expect, it } from 'vitest'
import { mapRecetteAny } from '@/lib/mappers'

const base = {
  id: 'r1', titre: 'Tempura', descriptif: null, photo_url: null, verifiee: null, declinaisons: null,
  materiel: null, conservation: null, conseils: null, nb_personnes: 6, temps_preparation: 60,
  temps_cuisson: null, temps_repos: null, types_plat: ['Plat'], saisons: ['Été'],
  contraintes_alimentaires: [], allergenes: ['Gluten'], etapes: [], etapes_sections: null,
  created_at: '2026-01-01', updated_at: '2026-01-01', recette_ingredients: [],
}
const ing = (id: string, nom: string, groupe: string | null, ordre: number | null) => ({
  quantite: '1', unite: 'g', groupe, ordre, ingredients: { id, nom, saisons: [], allergenes: [] },
})

describe('mapRecetteAny', () => {
  it('remplace les valeurs nulles par des valeurs par défaut', () => {
    const r = mapRecetteAny(base)
    expect(r.verifiee).toBe(false)
    expect(r.photo_url).toBeNull()
    expect(r.etapes_sections).toEqual([{ nom: '', etapes: [] }])
  })
  it("enveloppe le tableau plat d'étapes dans une section sans nom", () => {
    expect(mapRecetteAny({ ...base, etapes: ['A', 'B'] }).etapes_sections).toEqual([{ nom: '', etapes: ['A', 'B'] }])
  })
  it('normalise les étapes en objet ou en JSON texte', () => {
    const r = mapRecetteAny({ ...base, etapes: [{ texte: 'Un' }, '{"texte":"Deux","numero":2}', 'Trois'] })
    expect(r.etapes_sections[0].etapes).toEqual(['Un', 'Deux', 'Trois'])
  })
  it("préfère les sections d'étapes quand elles existent", () => {
    const r = mapRecetteAny({ ...base, etapes: ['x'], etapes_sections: [{ nom: 'Sauce', etapes: ['y'] }] })
    expect(r.etapes_sections).toEqual([{ nom: 'Sauce', etapes: ['y'] }])
  })
  it("trie par ordre, regroupe par section en gardant l'ordre d'apparition", () => {
    const r = mapRecetteAny({
      ...base,
      recette_ingredients: [ing('3', 'C', 'Pâte', 3), ing('1', 'A', null, 1), ing('2', 'B', 'Pâte', 2)],
    })
    expect(r.ingredients.map((i) => i.ingredient.nom)).toEqual(['A', 'B', 'C'])
    expect(r.ingredients.map((i) => i.groupe)).toEqual(['', 'Pâte', 'Pâte'])
  })
  it('ignore un ingrédient dont la référence est cassée', () => {
    const r = mapRecetteAny({ ...base, recette_ingredients: [{ ...ing('1', 'A', null, 1), ingredients: null }] })
    expect(r.ingredients).toEqual([])
  })
})
