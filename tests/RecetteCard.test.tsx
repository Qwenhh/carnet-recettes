import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RecetteCard, formatTemps } from '@/components/recettes/RecetteCard'
import { mapRecetteAny } from '@/lib/mappers'

const brute = {
  id: 'abc', titre: 'Tempura', descriptif: null, photo_url: null, verifiee: true, declinaisons: null,
  materiel: null, conservation: null, conseils: null, nb_personnes: 6, temps_preparation: 30,
  temps_cuisson: 30, temps_repos: null, types_plat: ['Plat', 'Sandwich'], saisons: ['Été'],
  contraintes_alimentaires: [], allergenes: ['Gluten', 'Soja'], etapes: [], etapes_sections: null,
  created_at: '2026-01-01', updated_at: '2026-01-01', recette_ingredients: [],
}

describe('RecetteCard', () => {
  it('affiche titre, types, durée, personnes, saison et allergènes en minuscules', () => {
    render(<RecetteCard recette={mapRecetteAny(brute)} />)
    expect(screen.getByText('Tempura')).toBeInTheDocument()
    expect(screen.getByText('Plat, Sandwich')).toBeInTheDocument()
    expect(screen.getByText('1 h · 6 pers.')).toBeInTheDocument()
    expect(screen.getByText('Été')).toBeInTheDocument()
    expect(screen.getByText('Contient : gluten, soja')).toBeInTheDocument()
  })
  it('pointe vers la fiche et prend la couleur du premier type de plat', () => {
    render(<RecetteCard recette={mapRecetteAny(brute)} />)
    const lien = screen.getByRole('link')
    expect(lien).toHaveAttribute('href', '/recettes/abc')
    expect(lien).toHaveStyle({ backgroundColor: '#F4E0C8' }) // Plat → Pêche
  })
  it('utilise la couleur enregistrée du type quand elle existe', () => {
    render(<RecetteCard recette={mapRecetteAny(brute)} types={[{ nom: 'Plat', couleur: '#B0CCEA' }]} />)
    expect(screen.getByRole('link')).toHaveStyle({ backgroundColor: '#B0CCEA' })
  })
  it('marque « ✓ Vérifiée » ou « À vérifier » pour Léah', () => {
    const { rerender } = render(<RecetteCard recette={mapRecetteAny(brute)} />)
    expect(screen.getByText('✓ Vérifiée')).toBeInTheDocument()
    rerender(<RecetteCard recette={mapRecetteAny({ ...brute, verifiee: false })} />)
    expect(screen.getByText('À vérifier')).toBeInTheDocument()
  })
  it('n\'affiche jamais « À vérifier » aux invités', () => {
    render(<RecetteCard invite recette={mapRecetteAny({ ...brute, verifiee: false })} />)
    expect(screen.queryByText('À vérifier')).toBeNull()
  })
  it('masque les lignes vides', () => {
    const vide = mapRecetteAny({
      ...brute, verifiee: false, nb_personnes: null, temps_preparation: null, temps_cuisson: null,
      types_plat: [], saisons: [], allergenes: [],
    })
    render(<RecetteCard recette={vide} />)
    expect(screen.queryByText(/pers\./)).toBeNull()
    expect(screen.queryByText(/Contient/)).toBeNull()
  })
})

describe('formatTemps', () => {
  it('formate minutes et heures', () => {
    expect(formatTemps(45)).toBe('45 min')
    expect(formatTemps(60)).toBe('1 h')
    expect(formatTemps(90)).toBe('1 h 30')
  })
})
