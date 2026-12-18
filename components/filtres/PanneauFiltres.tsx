'use client'

import * as React from 'react'
import { SlidersHorizontalIcon, XIcon } from 'lucide-react'

import type { FiltresRecettes, FiltreVerification, Saison } from '@/types'
import { FILTRES_DEFAUT, SAISONS } from '@/types'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Slider } from '@/components/ui/slider'
import { SegmentedControl } from '@/components/ui/segmented'
import { compterFiltresActifs } from '@/lib/filtres'
import { MultiSelect } from '@/components/filtres/MultiSelect'

interface Props {
  filtres: FiltresRecettes
  onChange: (f: Partial<FiltresRecettes>) => void
  options: {
    types_plat: string[]
    contraintes_alimentaires: string[]
    allergenes: string[]
  }
  nbResultats: number
}

const SAISON_EMOJIS: Record<Saison, string> = {
  Printemps: '🌸',
  Été: '☀️',
  Automne: '🍂',
  Hiver: '❄️',
}

const TRANCHES_PERSONNES = [
  { label: '1–2', value: '1-2' },
  { label: '4–6', value: '4-6' },
  { label: '8–10', value: '8-10' },
  { label: '10+', value: '10-999' },
]

const OPTIONS_VERIFICATION: { label: string; value: FiltreVerification }[] = [
  { label: 'Toutes', value: 'toutes' },
  { label: 'Vérifiées', value: 'verifiees' },
  { label: 'Non vérifiées', value: 'non_verifiees' },
]

const TITRE_SECTION = 'mb-2 text-xs font-semibold uppercase tracking-wide text-texte-secondaire'

function LigneTemps({ titre, valeur, onChange }: { titre: string; valeur: number; onChange: (v: number) => void }) {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <p className={TITRE_SECTION + ' !mb-0'}>{titre}</p>
        <span className="text-sm font-bold text-encre">{valeur < 240 ? `Jusqu'à ${valeur} min` : 'Sans limite'}</span>
      </div>
      <Slider min={0} max={240} step={5} value={valeur} onValueChange={(v) => onChange(v as number)} aria-label={titre} />
    </section>
  )
}

function ContenuFiltres({ filtres, onChange, options, nbResultats, pied }: Props & { pied?: React.ReactNode }) {
  const nbActifs = compterFiltresActifs(filtres)

  function toggleSaison(saison: Saison) {
    const next = filtres.saisons.includes(saison)
      ? filtres.saisons.filter((s) => s !== saison)
      : [...filtres.saisons, saison]
    onChange({ saisons: next })
  }

  function reinitialiser() {
    onChange(FILTRES_DEFAUT)
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Titre (ordinateur) : « Filtres » + « Tout effacer » quand au moins un filtre est actif */}
      <div className="hidden items-center justify-between md:flex">
        <h2 className="font-titre text-2xl font-medium text-foret">Filtres</h2>
        {nbActifs > 0 && (
          <button type="button" onClick={reinitialiser} className="min-h-11 text-sm font-semibold text-foret underline underline-offset-4">
            Tout effacer
          </button>
        )}
      </div>

      <section>
        <p className={TITRE_SECTION}>Vérification</p>
        <SegmentedControl
          ariaLabel="Vérification"
          options={OPTIONS_VERIFICATION}
          value={filtres.verification}
          onChange={(v) => onChange({ verification: v })}
        />
      </section>

      <section>
        <p className={TITRE_SECTION}>Saison</p>
        <div className="grid grid-cols-2 gap-2">
          {SAISONS.map((saison) => {
            const active = filtres.saisons.includes(saison)
            return (
              <button
                key={saison}
                type="button"
                aria-pressed={active}
                onClick={() => toggleSaison(saison)}
                className={`flex min-h-11 items-center gap-2 rounded-full px-2 pr-3 text-sm font-medium ${active ? 'bg-jaune font-semibold text-encre' : 'bg-sauge-doux text-encre hover:bg-sauge'}`}
              >
                <span aria-hidden className="flex size-8 items-center justify-center rounded-full bg-white text-base">{SAISON_EMOJIS[saison]}</span>
                {saison}
              </button>
            )
          })}
        </div>
      </section>

      <div className="overflow-hidden rounded-xl border border-filet bg-white">
        <MultiSelect
          libelle="Type de plat"
          unite="types"
          options={options.types_plat}
          selected={filtres.types_plat}
          onChange={(v) => onChange({ types_plat: v })}
          placeholder="Tous les types"
        />
        <MultiSelect
          libelle="Contraintes alimentaires"
          unite="contraintes"
          options={options.contraintes_alimentaires}
          selected={filtres.contraintes_alimentaires}
          onChange={(v) => onChange({ contraintes_alimentaires: v })}
          placeholder="Aucune contrainte"
        />
        <MultiSelect
          libelle="Exclure les allergènes"
          unite="allergènes"
          options={options.allergenes}
          selected={filtres.allergenes_exclure}
          onChange={(v) => onChange({ allergenes_exclure: v })}
          placeholder="Aucun allergène exclu"
        />
      </div>

      <LigneTemps titre="Préparation" valeur={filtres.temps_preparation_max} onChange={(v) => onChange({ temps_preparation_max: v })} />
      <LigneTemps titre="Cuisson" valeur={filtres.temps_cuisson_max} onChange={(v) => onChange({ temps_cuisson_max: v })} />

      <section>
        <p className={TITRE_SECTION}>Nombre de personnes</p>
        <SegmentedControl
          ariaLabel="Nombre de personnes"
          options={TRANCHES_PERSONNES}
          value={filtres.nb_personnes_tranche ?? ''}
          onChange={(v) => onChange({ nb_personnes_tranche: filtres.nb_personnes_tranche === v ? null : v })}
        />
      </section>

      {pied ?? (
        <p className="text-center text-sm text-texte-secondaire">
          {nbResultats} recette{nbResultats !== 1 ? 's' : ''} trouvée{nbResultats !== 1 ? 's' : ''}
        </p>
      )}
    </div>
  )
}

// Ordinateur : colonne fixe de 284 px à gauche des cartes, sans boîte autour.
export function PanneauFiltres(props: Props) {
  return (
    <aside className="hidden w-[284px] shrink-0 md:block">
      <div className="sticky top-4">
        <ContenuFiltres {...props} />
      </div>
    </aside>
  )
}

// Téléphone : bouton « Filtres » (pastille jaune = nombre de filtres actifs) qui ouvre un panneau plein écran.
export function FiltresMobileTrigger(props: Props) {
  const nbActifs = compterFiltresActifs(props.filtres)
  const [ouvert, setOuvert] = React.useState(false)

  return (
    <div className="md:hidden">
      <Sheet open={ouvert} onOpenChange={setOuvert}>
        <SheetTrigger className="flex h-12 items-center gap-2 rounded-full bg-foret-profond px-5 text-[0.9375rem] font-semibold text-white">
          <SlidersHorizontalIcon className="size-4" aria-hidden />
          Filtres
          {nbActifs > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-jaune text-xs font-bold text-encre">
              {nbActifs}
            </span>
          )}
        </SheetTrigger>
        <SheetContent side="right" showCloseButton={false} className="h-full w-full max-w-none gap-0 p-0 data-[side=right]:w-full data-[side=right]:max-w-none data-[side=right]:sm:max-w-none">
          <SheetHeader className="flex-row items-center justify-between border-b border-filet px-4 py-3">
            <SheetTitle className="text-2xl">Filtres</SheetTitle>
            <SheetClose render={<Button variant="ghost" size="icon" aria-label="Fermer" />}>
              <XIcon className="size-5" />
            </SheetClose>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-4 py-5">
            <ContenuFiltres {...props} pied={<span />} />
          </div>
          <div className="flex gap-2 border-t border-filet bg-card p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <Button variant="outline" className="flex-1" onClick={() => props.onChange(FILTRES_DEFAUT)}>
              Tout effacer
            </Button>
            <Button className="flex-1" onClick={() => setOuvert(false)}>
              Voir {props.nbResultats} recette{props.nbResultats !== 1 ? 's' : ''}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
