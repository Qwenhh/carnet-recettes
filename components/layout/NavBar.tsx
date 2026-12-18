'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, ChevronDown, Leaf, Lightbulb, LogOut, SlidersHorizontal } from 'lucide-react'

import { cn } from '@/lib/utils'
import { ENTREES_GESTION, estLienActif, estPageGestion } from '@/lib/navigation'
import { deconnecter } from '@/components/layout/deconnexion'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const LIENS_PRINCIPAUX = [
  { href: '/', label: 'Recettes', icon: BookOpen },
  { href: '/tips', label: 'Tips', icon: Lightbulb },
  { href: '/ingredients', label: 'Ingrédients', icon: Leaf },
]

type Role = 'admin' | 'guest' | null

function Marque({ href }: { href: string }) {
  return (
    <Link href={href} className="font-titre text-xl text-white">
      Carnet de recettes
    </Link>
  )
}

// Bandeau vert du haut : marque + navigation. Le titre de la page vient juste dessous (EnteteVert).
export function NavBar({ role }: { role: Role }) {
  const pathname = usePathname()
  const gestionActive = estPageGestion(pathname)

  if (role === null) {
    return (
      <header className="bg-foret">
        <div className="mx-auto flex h-14 max-w-[1216px] items-center px-4 md:px-8">
          <Marque href="/" />
        </div>
      </header>
    )
  }

  if (role === 'guest') {
    return (
      <header className="bg-foret">
        <div className="mx-auto flex h-14 max-w-[1216px] items-center justify-between px-4 md:px-8">
          <Marque href="/invite" />
          <button
            type="button"
            onClick={deconnecter}
            className="flex min-h-11 items-center gap-2 rounded-full px-3 text-sm text-sur-vert hover:text-white"
          >
            <LogOut className="size-4" aria-hidden />
            Déconnexion
          </button>
        </div>
      </header>
    )
  }

  return (
    <>
      {/* Ordinateur : marque + navigation à droite. Téléphone : la navigation est la barre d'onglets du bas. */}
      <header className="hidden bg-foret md:block">
        <div className="mx-auto flex h-16 max-w-[1216px] items-center justify-between px-8">
          <Marque href="/" />
          <nav aria-label="Navigation principale" className="flex items-center gap-1 text-[0.9375rem]">
            {LIENS_PRINCIPAUX.map(({ href, label }) => {
              const actif = estLienActif(pathname, href)
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={actif ? 'page' : undefined}
                  className={cn(
                    'flex min-h-11 items-center rounded-full px-3.5',
                    actif ? 'font-bold text-white' : 'text-sur-vert hover:text-white'
                  )}
                >
                  {label}
                </Link>
              )
            })}

            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(
                  'flex min-h-11 items-center gap-1 rounded-full px-3.5',
                  gestionActive ? 'font-bold text-white' : 'text-sur-vert hover:text-white'
                )}
              >
                Gestion
                <ChevronDown className="size-4" aria-hidden />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={8} className="w-[22rem] rounded-xl bg-card p-2 shadow-lg">
                {ENTREES_GESTION.map(({ href, label, description, icon: Icone }) => (
                  <DropdownMenuItem
                    key={href}
                    render={<Link href={href} />}
                    className="min-h-12 gap-3 rounded-lg px-3 py-2"
                  >
                    <Icone className="size-5 text-foret" aria-hidden />
                    <span className="flex flex-col">
                      <span className="text-sm font-semibold text-encre">{label}</span>
                      <span className="text-xs text-texte-secondaire">{description}</span>
                    </span>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={deconnecter} className="min-h-11 gap-3 rounded-lg px-3 py-2">
                  <LogOut className="size-5 text-foret" aria-hidden />
                  <span className="text-sm font-semibold text-encre">Déconnexion</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>
        </div>
      </header>

      {/* Téléphone : barre d'onglets fixe en bas */}
      <nav
        aria-label="Navigation principale"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="grid grid-cols-4">
          {[...LIENS_PRINCIPAUX, { href: '/gestion', label: 'Gestion', icon: SlidersHorizontal }].map(
            ({ href, label, icon: Icone }) => {
              const actif = href === '/gestion' ? gestionActive : estLienActif(pathname, href)
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={actif ? 'page' : undefined}
                    className={cn(
                      'flex min-h-16 flex-col items-center justify-center gap-1 text-xs',
                      actif ? 'font-semibold text-foret' : 'text-texte-secondaire'
                    )}
                  >
                    <Icone className="size-6" aria-hidden />
                    {label}
                  </Link>
                </li>
              )
            }
          )}
        </ul>
      </nav>
    </>
  )
}
