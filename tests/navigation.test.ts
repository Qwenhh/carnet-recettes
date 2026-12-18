import { describe, expect, it } from 'vitest'
import { ENTREES_GESTION, estLienActif, estPageGestion } from '@/lib/navigation'

describe('navigation', () => {
  it('propose les trois pages de gestion', () => {
    expect(ENTREES_GESTION.map((e) => e.href)).toEqual(['/acces', '/import', '/parametrage'])
  })
  it('« Gestion » est actif sur /gestion et ses trois pages seulement', () => {
    for (const p of ['/gestion', '/acces', '/import', '/parametrage']) expect(estPageGestion(p)).toBe(true)
    for (const p of ['/', '/tips', '/ingredients', '/recettes/abc']) expect(estPageGestion(p)).toBe(false)
  })
  it('« Recettes » reste actif sur une fiche, pas « Tips »', () => {
    expect(estLienActif('/recettes/abc', '/')).toBe(true)
    expect(estLienActif('/recettes/abc', '/tips')).toBe(false)
    expect(estLienActif('/tips', '/tips')).toBe(true)
  })
})
