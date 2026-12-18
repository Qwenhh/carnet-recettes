import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

import { COOKIE_SESSION, verifierSession } from '@/lib/session'

// Fiche d'une recette uniquement (pas /modifier, pas /nouvelle…)
const RE_FICHE_RECETTE = /^\/recettes\/[0-9a-fA-F-]{36}\/?$/

function refuser(request: NextRequest, estApi: boolean, vers: string, statut: number) {
  if (estApi) {
    return NextResponse.json({ error: statut === 401 ? 'Non authentifié' : 'Accès refusé' }, { status: statut })
  }
  const url = request.nextUrl.clone()
  url.pathname = vers
  url.search = ''
  return NextResponse.redirect(url)
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Laisser passer : connexion, déconnexion, ping, assets statiques
  if (
    pathname === '/login' ||
    pathname.startsWith('/api/login') ||
    pathname.startsWith('/api/logout') ||
    pathname.startsWith('/api/ping') ||
    pathname.startsWith('/_next') ||
    pathname === '/favicon.ico' ||
    pathname === '/manifest.webmanifest' ||
    pathname === '/sw.js' ||
    pathname.startsWith('/icons/')
  ) {
    return NextResponse.next()
  }

  const estApi = pathname.startsWith('/api/')
  const token = request.cookies.get(COOKIE_SESSION)?.value
  const session = token ? await verifierSession(token) : null

  if (!session) return refuser(request, estApi, '/login', 401)

  if (session.r === 'admin') {
    // L'espace invité n'a pas de sens pour l'administratrice
    if (pathname === '/invite' || pathname.startsWith('/api/invite')) {
      return refuser(request, estApi, '/', 403)
    }
    return NextResponse.next()
  }

  // Invité : lecture seule, uniquement sa liste et les fiches de ses recettes
  // (la vérification recette par recette se fait côté serveur)
  const autorise =
    pathname === '/invite' ||
    pathname === '/api/invite/recettes' ||
    RE_FICHE_RECETTE.test(pathname)

  if (autorise) return NextResponse.next()
  return refuser(request, estApi, '/invite', 403)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|icons/).*)'],
}
