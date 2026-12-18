import { describe, expect, it } from 'vitest'
import { ajusterQuantite } from '@/lib/portions'

describe('ajusterQuantite', () => {
  it('multiplie un nombre entier ou décimal', () => {
    expect(ajusterQuantite('250', 1.5)).toEqual({ texte: '375', ajustee: true })
    expect(ajusterQuantite('1,5', 2).texte).toBe('3')
    expect(ajusterQuantite('0.3', 2).texte).toBe('0,6')
  })
  it('comprend les fractions et les nombres mixtes', () => {
    expect(ajusterQuantite('1/2', 3).texte).toBe('1,5')
    expect(ajusterQuantite('1 1/2', 2).texte).toBe('3')
    expect(ajusterQuantite('½', 4).texte).toBe('2')
  })
  it('ajuste les fourchettes', () => {
    expect(ajusterQuantite('2-3', 2).texte).toBe('4-6')
    expect(ajusterQuantite('2 à 3', 2).texte).toBe('4-6')
  })
  it('arrondit proprement', () => {
    expect(ajusterQuantite('333', 0.333).texte).toBe('111')
    expect(ajusterQuantite('4', 0.5).texte).toBe('2')
  })
  it('laisse tel quel un facteur de 1 et une quantité vide', () => {
    expect(ajusterQuantite('250', 1).texte).toBe('250')
    expect(ajusterQuantite('', 2)).toEqual({ texte: '', ajustee: true })
  })
  it('signale une quantité non numérique mais contenant un chiffre', () => {
    expect(ajusterQuantite('1 + 1/2', 2)).toEqual({ texte: '1 + 1/2', ajustee: false })
  })
  it('ne signale pas un texte sans chiffre (qs, une pincée)', () => {
    expect(ajusterQuantite('qs', 2)).toEqual({ texte: 'qs', ajustee: true })
    expect(ajusterQuantite('une pincée', 2).ajustee).toBe(true)
  })
})
