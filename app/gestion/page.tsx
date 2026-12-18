import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

import { ENTREES_GESTION } from '@/lib/navigation'
import { Conteneur, EnteteVert } from '@/components/layout/EnteteVert'
import { BoutonDeconnexion } from '@/components/layout/BoutonDeconnexion'
import { BlocInstallation } from '@/components/pwa/BlocInstallation'

// Page « Gestion » : les trois pages d'administration + déconnexion (utile surtout sur téléphone).
// Réservée à Léah : refusée aux invités par middleware.ts.
export default function PageGestion() {
  return (
    <>
      <EnteteVert titre="Gestion" />
      <Conteneur className="flex flex-col gap-4">
        <ul className="overflow-hidden rounded-xl border border-border bg-card">
          {ENTREES_GESTION.map(({ href, label, description, icon: Icone }) => (
            <li key={href} className="border-b border-border last:border-b-0">
              <Link href={href} className="flex min-h-[4.5rem] items-center gap-4 px-4">
                <Icone className="size-5 shrink-0 text-foret" aria-hidden />
                <span className="flex flex-1 flex-col">
                  <span className="text-base font-semibold text-encre">{label}</span>
                  <span className="text-sm text-texte-secondaire">{description}</span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-texte-secondaire" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
        <BlocInstallation />
        <BoutonDeconnexion />
      </Conteneur>
    </>
  )
}
