'use client'

import * as React from 'react'

import { cn } from '@/lib/utils'

export interface SegmentOption<T extends string> {
  value: T
  label: string
}

// Contrôle segmenté : fond sauge doux, segments de 44 px, segment actif en jaune.
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: {
  options: SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  ariaLabel: string
  className?: string
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-slot="segmented"
      className={cn('inline-flex w-full gap-0 rounded-full bg-sauge-doux p-1', className)}
    >
      {options.map((option) => {
        const actif = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={actif}
            onClick={() => onChange(option.value)}
            className={cn(
              'min-h-11 flex-1 rounded-full px-3 text-sm font-medium whitespace-nowrap transition-colors',
              actif ? 'bg-jaune font-semibold text-encre' : 'text-foreground/80 hover:bg-white/50'
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
