'use client'

import * as React from 'react'
import { ChevronDownIcon, XIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

interface MultiSelectProps {
  options: string[]
  selected: string[]
  onChange: (v: string[]) => void
  placeholder: string
  // Rendu « ligne » (libellé en petit + valeur en gras) au lieu du bouton classique
  libelle?: string
  // Pluriel affiché au-delà de 2 choix : « 3 types »
  unite?: string
}

export function MultiSelect({ options, selected, onChange, placeholder, libelle, unite }: MultiSelectProps) {
  const [open, setOpen] = React.useState(false)

  function toggle(option: string) {
    if (selected.includes(option)) {
      onChange(selected.filter((s) => s !== option))
    } else {
      onChange([...selected, option])
    }
  }

  function clearAll() {
    onChange([])
  }

  const label =
    selected.length === 0
      ? placeholder
      : selected.length <= 2 || !unite
        ? selected.length === 1 || !unite
          ? selected.length === 1 ? selected[0] : `${selected.length} sélectionnés`
          : selected.join(', ')
        : `${selected.length} ${unite}`

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {libelle ? (
        <PopoverTrigger
          className="flex min-h-14 w-full items-center justify-between gap-3 border-b border-filet px-4 py-2 text-left last:border-b-0"
        >
          <span className="min-w-0">
            <span className="block text-xs text-texte-secondaire">{libelle}</span>
            <span className="block truncate text-base font-bold text-encre">{label}</span>
          </span>
          <ChevronDownIcon aria-hidden className="size-4 shrink-0 text-texte-secondaire" />
        </PopoverTrigger>
      ) : (
        <PopoverTrigger
          render={<Button variant="outline" className="w-full justify-between font-normal" />}
        >
          <span className="truncate text-left">{label}</span>
          <ChevronDownIcon className="ml-2 shrink-0 opacity-50" />
        </PopoverTrigger>
      )}
      <PopoverContent className="w-64 p-0" align="start">
        <Command>
          <CommandInput placeholder="Rechercher…" />
          <CommandList>
            <CommandEmpty>Aucun résultat.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const isSelected = selected.includes(option)
                return (
                  <CommandItem
                    key={option}
                    onSelect={() => toggle(option)}
                    data-checked={isSelected}
                  >
                    <Checkbox
                      checked={isSelected}
                      className="pointer-events-none"
                      tabIndex={-1}
                    />
                    <span>{option}</span>
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
          {selected.length > 0 && (
            <div className="border-t p-1">
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-muted-foreground"
                onClick={clearAll}
              >
                <XIcon />
                Tout effacer
              </Button>
            </div>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  )
}
