import { ArrowDownUp, KeyRound, SlidersHorizontal, type LucideIcon } from 'lucide-react'

// Pages regroupées sous « Gestion » (menu déroulant sur ordinateur, page /gestion sur téléphone)
export interface EntreeGestion {
  href: string
  label: string
  description: string
  icon: LucideIcon
}

export const ENTREES_GESTION: EntreeGestion[] = [
  { href: '/acces', label: 'Accès invités', description: 'Codes et recettes partagées', icon: KeyRound },
  { href: '/import', label: 'Import / Export', description: 'Ajouter des recettes, sauvegarder', icon: ArrowDownUp },
  { href: '/parametrage', label: 'Paramétrage', description: 'Allergènes, types de plat, contraintes', icon: SlidersHorizontal },
]

// « Gestion » est actif sur /gestion et sur ses trois pages
export function estPageGestion(pathname: string): boolean {
  return pathname === '/gestion' || ENTREES_GESTION.some((e) => pathname === e.href || pathname.startsWith(`${e.href}/`))
}

export function estLienActif(pathname: string, href: string): boolean {
  return href === '/' ? pathname === '/' || pathname.startsWith('/recettes') : pathname === href || pathname.startsWith(`${href}/`)
}
