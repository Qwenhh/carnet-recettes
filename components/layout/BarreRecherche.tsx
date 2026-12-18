'use client'

import * as React from 'react'
import { ArrowUpDownIcon, ChevronDownIcon, SearchIcon } from 'lucide-react'

export interface OptionTri<T extends string> {
  value: T
  label: string
}

// Barre de recherche + tri (SPEC §2.3).
// Ordinateur : une pilule blanche (loupe, champ, séparateur, « Trier par » + select).
// Téléphone : champ pleine largeur, puis le tri (pilule vert profond) et, en `children`, le bouton Filtres.
// Un seul <select> et un seul <input> dans la page, quelle que soit la largeur.
export function BarreRecherche<T extends string>({
  recherche,
  onRecherche,
  placeholder = 'Un plat, un ingrédient…',
  tri,
  onTri,
  optionsTri,
  children,
}: {
  recherche: string
  onRecherche: (v: string) => void
  placeholder?: string
  // Tri facultatif (absent = barre de recherche seule, ex. page Ingrédients)
  tri?: T
  onTri?: (v: T) => void
  optionsTri?: OptionTri<T>[]
  children?: React.ReactNode
}) {
  return (
    <div className="mt-5 flex flex-col gap-3 md:h-14 md:flex-row md:items-center md:rounded-full md:border-[1.5px] md:border-trait md:bg-white md:pr-2 md:pl-5">
      <div className="relative flex items-center md:flex-1">
        <SearchIcon aria-hidden className="pointer-events-none absolute left-4 size-5 text-foret md:static md:mr-3" />
        <input
          type="search"
          value={recherche}
          onChange={(e) => onRecherche(e.target.value)}
          placeholder={placeholder}
          aria-label="Rechercher"
          className="h-[52px] w-full rounded-full border-[1.5px] border-trait bg-white pr-4 pl-12 text-base text-encre placeholder:text-texte-secondaire md:h-full md:rounded-none md:border-0 md:bg-transparent md:p-0"
        />
      </div>

      {optionsTri && <span aria-hidden className="hidden h-7 w-px bg-trait md:block" />}

      <div className="flex gap-2 md:contents">
        {optionsTri && tri !== undefined && onTri && (
        <div className="relative flex min-w-0 flex-1 items-center md:flex-none">
          <ArrowUpDownIcon aria-hidden className="pointer-events-none absolute left-4 size-4 text-white md:hidden" />
          <span aria-hidden className="pointer-events-none mr-1 hidden pl-4 text-texte-secondaire md:inline">Trier par</span>
          <select
            value={tri}
            onChange={(e) => onTri(e.target.value as T)}
            aria-label="Trier par"
            className="h-12 w-full cursor-pointer appearance-none rounded-full bg-foret-profond pr-4 pl-10 text-[0.9375rem] font-semibold text-white md:w-auto md:bg-transparent md:pr-8 md:pl-1 md:text-base md:text-encre"
          >
            {optionsTri.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <ChevronDownIcon aria-hidden className="pointer-events-none absolute right-3 hidden size-4 text-foret md:block" />
        </div>
        )}
        {children}
      </div>
    </div>
  )
}
