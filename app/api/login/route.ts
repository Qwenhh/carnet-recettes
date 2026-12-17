import { createHash, timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

import { supabase } from '@/lib/supabase'
import { COOKIE_SESSION, DUREE_SESSION_S, sessionConfiguree, signerSession } from '@/lib/session'
import type { SessionPayload } from '@/lib/session'

const ANCIEN_COOKIE = 'carnet_auth'
const MAX_ECHECS = 5
const FENETRE_MS = 15 * 60 * 1000

// Comparaison en temps constant (évite de deviner le mot de passe au chrono)
function egal(a: string, b: string): boolean {
  const ha = createHash('sha256').update(a).digest()
  const hb = createHash('sha256').update(b).digest()
  return timingSafeEqual(ha, hb)
}

function adresseIp(request: NextRequest): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'inconnue'
}

// En cas d'erreur de la base (table absente…), on ne bloque personne
async function tropDEchecs(ip: string): Promise<boolean> {
  const depuis = new Date(Date.now() - FENETRE_MS).toISOString()
  const { count, error } = await supabase
    .from('tentatives_connexion')
    .select('id', { count: 'exact', head: true })
    .eq('ip', ip)
    .gte('created_at', depuis)
  return !error && (count ?? 0) >= MAX_ECHECS
}

async function enregistrerEchec(ip: string) {
  await supabase.from('tentatives_connexion').insert({ ip })
  // ménage : on ne garde pas les tentatives de plus d'un jour
  await supabase
    .from('tentatives_connexion')
    .delete()
    .lt('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
}

export async function POST(request: NextRequest) {
  let saisie = ''
  try {
    const body = await request.json()
    saisie = typeof body?.password === 'string' ? body.password : ''
  } catch {
    return NextResponse.json({ error: 'Requête invalide' }, { status: 400 })
  }

  const motDePasseAdmin = process.env.ACCESS_PASSWORD
  if (!motDePasseAdmin || !sessionConfiguree()) {
    return NextResponse.json({ error: 'Accès non configuré' }, { status: 500 })
  }

  const ip = adresseIp(request)
  if (await tropDEchecs(ip)) {
    return NextResponse.json(
      { error: 'Trop de tentatives. Réessayez dans quelques minutes.' },
      { status: 429 }
    )
  }

  let session: SessionPayload | null = null

  if (saisie && egal(saisie, motDePasseAdmin)) {
    session = { r: 'admin' }
  } else {
    // Code d'accès invité : 8 caractères, on ignore casse, espaces et tirets
    const code = saisie.toUpperCase().replace(/[^A-Z0-9]/g, '')
    if (code.length === 8) {
      const { data } = await supabase
        .from('acces')
        .select('id, expire_le')
        .eq('code', code)
        .eq('actif', true)
        .maybeSingle()
      if (data) {
        if (data.expire_le && new Date(data.expire_le).getTime() < Date.now()) {
          return NextResponse.json({ error: 'Cet accès a expiré.' }, { status: 401 })
        }
        session = { r: 'guest', a: data.id }
        // Mémorise la dernière connexion (sans bloquer la connexion si ça échoue)
        await supabase.from('acces').update({ derniere_connexion: new Date().toISOString() }).eq('id', data.id)
      }
    }
  }

  if (!session) {
    await enregistrerEchec(ip)
    return NextResponse.json({ error: 'Mot de passe ou code incorrect' }, { status: 401 })
  }

  const token = await signerSession(session)
  if (!token) {
    return NextResponse.json({ error: 'Accès non configuré' }, { status: 500 })
  }

  const response = NextResponse.json({ ok: true, role: session.r })
  response.cookies.set(COOKIE_SESSION, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: DUREE_SESSION_S,
    path: '/',
  })
  response.cookies.delete(ANCIEN_COOKIE)
  return response
}
