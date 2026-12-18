import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeftIcon } from 'lucide-react'

import { supabase } from '@/lib/supabase'
import { mapRecetteAny } from '@/lib/mappers'
import { EnteteVert } from '@/components/layout/EnteteVert'
import { RecetteForm } from '@/components/recettes/RecetteForm'

export default async function PageModifierRecette({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const { data, error } = await supabase
    .from('recettes')
    .select('*, recette_ingredients(quantite, unite, groupe, ordre, ingredients(id, nom, saisons, allergenes))')
    .eq('id', id)
    .single()

  if (error || !data) notFound()

  return (
    <>
      <EnteteVert
        titre="Modifier la recette"
        retour={
          <Link href={`/recettes/${id}`} className="mb-2 flex min-h-11 w-fit items-center gap-2 text-sm text-sur-vert hover:text-white">
            <ArrowLeftIcon className="size-4" aria-hidden />
            Retour
          </Link>
        }
        className="pb-2! md:pb-3!"
      />
      <RecetteForm recette={mapRecetteAny(data)} />
    </>
  )
}
