import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { RecetteCard } from '@/components/recettes/RecetteCard'
import { mapRecetteAny } from '@/lib/mappers'

const brute = {
  id: 'abc', titre: 'Tempura', descriptif: null, photo_url: null, verifiee: true, declinaisons: null,
  materiel: null, conservation: null, conseils: null, nb_personnes: 6, temps_preparation: 30,
  temps_cuisson: 30, temps_repos: null, types_plat: ['Plat', 'Sandwich'], saisons: ['Été'],
  contraintes_alimentaires: [], allergenes: ['Gluten', 'Soja'], etapes: [], etapes_sections: null,
  created_at: '2026-01-01', updated_at: '2026-01-01', recette_ingredients: [],
}

describe('RecetteCard (état actuel)', () => {
  it('affiche titre, types, personnes, durée totale et allergènes', () => {
    render(<RecetteCard recette={mapRecetteAny(brute)} />)
    expect(screen.getByText('Tempura')).toBeInTheDocument()
    expect(screen.getByText('Plat')).toBeInTheDocument()
    expect(screen.getByText('Sandwich')).toBeInTheDocument()
    expect(screen.getByText('6 pers.')).toBeInTheDocument()
    expect(screen.getByText('1h')).toBeInTheDocument()
    expect(screen.getByText('Gluten')).toBeInTheDocument()
    expect(screen.getByText('Soja')).toBeInTheDocument()
  })
  it('pointe vers la fiche de la recette', () => {
    render(<RecetteCard recette={mapRecetteAny(brute)} />)
    expect(screen.getByRole('link')).toHaveAttribute('href', '/recettes/abc')
  })
  it('marque la recette vérifiée', () => {
    render(<RecetteCard recette={mapRecetteAny(brute)} />)
    expect(screen.getByLabelText('Recette vérifiée')).toBeInTheDocument()
  })
  it('masque les lignes vides (pas de vérifiée, de durée, de personnes, de types, d\'allergènes)', () => {
    const vide = mapRecetteAny({
      ...brute, verifiee: false, nb_personnes: null, temps_preparation: null, temps_cuisson: null,
      types_plat: [], saisons: [], allergenes: [],
    })
    render(<RecetteCard recette={vide} />)
    expect(screen.queryByLabelText('Recette vérifiée')).toBeNull()
    expect(screen.queryByText(/pers\./)).toBeNull()
    expect(screen.queryByText(/min|\dh/)).toBeNull()
    expect(screen.queryByText('Gluten')).toBeNull()
  })
})
