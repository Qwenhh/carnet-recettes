'use client'

import * as React from 'react'
import { CopyIcon, FileTextIcon, MoreHorizontalIcon, PrinterIcon, Trash2Icon } from 'lucide-react'

import type { Recette } from '@/types'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { useDupliquer } from '@/components/recettes/BoutonDupliquer'
import { DialogueSupprimerRecette } from '@/components/recettes/BoutonSupprimer'

// Boutons « Fiche technique » et « Fiche ingrédients » (ordinateur : dans l'en-tête, secondaires sur fond vert)
export function BoutonsFiches({ id }: { id: string }) {
  return (
    <>
      <Button variant="contour-clair" render={<a href={`/api/recettes/${id}/fiche-technique`} download />}>
        <PrinterIcon className="size-4" />
        Fiche technique
      </Button>
      <Button variant="contour-clair" render={<a href={`/api/recettes/${id}/fiche-ingredients`} download />}>
        <FileTextIcon className="size-4" />
        Fiche ingrédients
      </Button>
    </>
  )
}

// « ⋯ » : sur ordinateur un menu (Dupliquer, Supprimer) ; sur téléphone une feuille du bas
// (Fiche technique, Fiche ingrédients, Dupliquer, Supprimer en rouge). La confirmation de suppression est inchangée.
export function MenuActionsFiche({ recette }: { recette: Recette }) {
  const { dupliquer, loading } = useDupliquer(recette)
  const [confirmation, setConfirmation] = React.useState(false)
  const [feuille, setFeuille] = React.useState(false)

  const ligne = 'flex min-h-14 w-full items-center gap-4 border-b border-filet px-4 text-left text-base last:border-b-0'

  return (
    <>
      {/* Ordinateur */}
      <div className="hidden md:block">
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="Plus d'actions"
            className="flex size-11 items-center justify-center rounded-full border border-trait-clair text-white hover:bg-white/10"
          >
            <MoreHorizontalIcon className="size-5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={8} className="w-52 rounded-xl bg-card p-2 shadow-lg">
            <DropdownMenuItem onClick={dupliquer} disabled={loading} className="min-h-11 gap-3 rounded-lg px-3">
              <CopyIcon className="size-4" />
              {loading ? 'Duplication…' : 'Dupliquer'}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={() => setConfirmation(true)} className="min-h-11 gap-3 rounded-lg px-3">
              <Trash2Icon className="size-4" />
              Supprimer
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Téléphone */}
      <div className="md:hidden">
        <Sheet open={feuille} onOpenChange={setFeuille}>
          <SheetTrigger
            aria-label="Plus d'actions"
            className="flex size-11 items-center justify-center rounded-full border border-trait-clair text-white"
          >
            <MoreHorizontalIcon className="size-5" />
          </SheetTrigger>
          <SheetContent side="bottom" showCloseButton={false} className="gap-0 rounded-t-2xl p-0 pb-[env(safe-area-inset-bottom)]">
            <SheetHeader className="border-b border-filet">
              <SheetTitle>Actions</SheetTitle>
            </SheetHeader>
            <a href={`/api/recettes/${recette.id}/fiche-technique`} download className={ligne}>
              <PrinterIcon className="size-5 text-foret" aria-hidden /> Fiche technique
            </a>
            <a href={`/api/recettes/${recette.id}/fiche-ingredients`} download className={ligne}>
              <FileTextIcon className="size-5 text-foret" aria-hidden /> Fiche ingrédients
            </a>
            <button type="button" className={ligne} disabled={loading} onClick={() => { setFeuille(false); dupliquer() }}>
              <CopyIcon className="size-5 text-foret" aria-hidden /> {loading ? 'Duplication…' : 'Dupliquer'}
            </button>
            <button type="button" className={`${ligne} text-[var(--rouge)]`} onClick={() => { setFeuille(false); setConfirmation(true) }}>
              <Trash2Icon className="size-5" aria-hidden /> Supprimer
            </button>
          </SheetContent>
        </Sheet>
      </div>

      <DialogueSupprimerRecette id={recette.id} open={confirmation} onOpenChange={setConfirmation} />
    </>
  )
}
