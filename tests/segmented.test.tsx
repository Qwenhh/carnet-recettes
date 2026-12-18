import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { SegmentedControl } from '@/components/ui/segmented'

const options = [
  { value: 'toutes', label: 'Toutes' },
  { value: 'verifiees', label: 'Vérifiées' },
] as const

describe('SegmentedControl', () => {
  it('marque le segment actif', () => {
    render(<SegmentedControl ariaLabel="Vérification" options={[...options]} value="verifiees" onChange={() => {}} />)
    expect(screen.getByRole('button', { name: 'Vérifiées' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Toutes' })).toHaveAttribute('aria-pressed', 'false')
  })
  it('appelle onChange avec la valeur choisie', () => {
    const onChange = vi.fn()
    render(<SegmentedControl ariaLabel="Vérification" options={[...options]} value="toutes" onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: 'Vérifiées' }))
    expect(onChange).toHaveBeenCalledWith('verifiees')
  })
  it('est un groupe nommé (accessibilité)', () => {
    render(<SegmentedControl ariaLabel="Vérification" options={[...options]} value="toutes" onChange={() => {}} />)
    expect(screen.getByRole('group', { name: 'Vérification' })).toBeInTheDocument()
  })
})
