import { describe, expect, it } from 'vitest'
import { COULEURS_PAR_DEFAUT, PALETTE, couleurCarte, couleurDuType, premiereCouleurLibre } from '@/lib/couleurs-types'

describe('couleurs des types de plat', () => {
  it('la palette compte 20 couleurs distinctes', () => {
    expect(PALETTE).toHaveLength(20)
    expect(new Set(PALETTE.map((c) => c.hex)).size).toBe(20)
  })
  it('utilise la couleur enregistrée en priorité', () => {
    expect(couleurDuType('Plat', [{ nom: 'Plat', couleur: '#B0CCEA' }])).toBe('#B0CCEA')
  })
  it('replie sur la couleur par défaut du nom si la colonne est vide ou absente', () => {
    expect(couleurDuType('Dessert', [{ nom: 'Dessert', couleur: null }])).toBe('#F3E5BD')
    expect(couleurDuType('Soupe')).toBe('#A2D3DC')
  })
  it('un type inconnu prend la première couleur libre', () => {
    const types = Object.keys(COULEURS_PAR_DEFAUT).map((nom) => ({ nom }))
    const libre = couleurDuType('Nouveau', [...types, { nom: 'Nouveau' }])
    expect(Object.values(COULEURS_PAR_DEFAUT)).not.toContain(libre)
  })
  it('si toutes les couleurs sont prises, retombe sur Pêche', () => {
    const tout = PALETTE.map((c, i) => ({ nom: `T${i}`, couleur: c.hex }))
    expect(premiereCouleurLibre(tout)).toBe('#F4E0C8')
  })
  it('la carte prend la couleur du premier type, Pêche sans type', () => {
    expect(couleurCarte(['Sandwich', 'Plat'])).toBe('#E9BDB4')
    expect(couleurCarte([])).toBe('#F4E0C8')
  })
})
