import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { PaletteCouleurs } from '@/components/parametrage/PaletteCouleurs'

describe('PaletteCouleurs', () => {
  it('affiche les 20 couleurs, la couleur actuelle cochée et son nom', () => {
    render(<PaletteCouleurs couleurActuelle="#F3E5BD" prises={new Set()} onChoisir={() => {}} />)
    expect(screen.getAllByRole('button')).toHaveLength(20)
    expect(screen.getByRole('button', { name: 'Jaune' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Jaune', { selector: 'strong' })).toBeInTheDocument()
  })
  it('signale les couleurs déjà utilisées sans les bloquer', () => {
    const onChoisir = vi.fn()
    render(<PaletteCouleurs couleurActuelle="#F3E5BD" prises={new Set(['#F4E0C8'])} onChoisir={onChoisir} />)
    const peche = screen.getByRole('button', { name: 'Pêche (déjà utilisée)' })
    fireEvent.click(peche)
    expect(onChoisir).toHaveBeenCalledWith('#F4E0C8')
  })
  it('un clic sur une couleur renvoie sa valeur', () => {
    const onChoisir = vi.fn()
    render(<PaletteCouleurs couleurActuelle="#F3E5BD" prises={new Set()} onChoisir={onChoisir} />)
    fireEvent.click(screen.getByRole('button', { name: 'Bleu' }))
    expect(onChoisir).toHaveBeenCalledWith('#CFE2F6')
  })
})
