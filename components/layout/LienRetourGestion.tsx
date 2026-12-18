import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

// Téléphone uniquement : retour vers la page /gestion depuis Accès, Import, Paramétrage
export function LienRetourGestion({ surVert = false }: { surVert?: boolean }) {
  return (
    <Link
      href="/gestion"
      className={`mb-3 inline-flex min-h-11 items-center gap-2 text-sm md:hidden ${surVert ? 'text-sur-vert' : 'text-foret'}`}
    >
      <ArrowLeft className="size-4" aria-hidden />
      Gestion
    </Link>
  )
}
