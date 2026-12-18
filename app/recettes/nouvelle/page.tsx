import Link from 'next/link'
import { ArrowLeftIcon } from 'lucide-react'

import { EnteteVert } from '@/components/layout/EnteteVert'
import { RecetteForm } from '@/components/recettes/RecetteForm'

export default function PageNouvelleRecette() {
  return (
    <>
      <EnteteVert
        titre="Nouvelle recette"
        retour={
          <Link href="/" className="mb-2 flex min-h-11 w-fit items-center gap-2 text-sm text-sur-vert hover:text-white">
            <ArrowLeftIcon className="size-4" aria-hidden />
            Retour
          </Link>
        }
        // La barre d'actions collante du formulaire prolonge ce bandeau
        className="pb-2! md:pb-3!"
      />
      <RecetteForm />
    </>
  )
}
