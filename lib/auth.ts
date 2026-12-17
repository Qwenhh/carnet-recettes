import { cookies } from 'next/headers'

import { COOKIE_SESSION, verifierSession, type SessionPayload } from '@/lib/session'
import { supabase } from '@/lib/supabase'

// Session de la requête en cours (cookie signé), ou null si non connecté
export async function sessionCourante(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(COOKIE_SESSION)?.value
  return token ? verifierSession(token) : null
}

// Un accès invité existe-t-il, est-il actif et non expiré ? (en cas d'erreur : refus)
export async function accesActif(accesId: string): Promise<{ id: string; nom: string } | null> {
  const { data, error } = await supabase
    .from('acces')
    .select('id, nom, expire_le')
    .eq('id', accesId)
    .eq('actif', true)
    .maybeSingle()
  if (error || !data) return null
  if (data.expire_le && new Date(data.expire_le).getTime() < Date.now()) return null
  return { id: data.id, nom: data.nom }
}

// Cet accès invité est-il actif ET autorisé à voir cette recette ? (refus par défaut)
export async function inviteAAccesARecette(accesId: string, recetteId: string): Promise<boolean> {
  if (!(await accesActif(accesId))) return false
  const { data, error } = await supabase
    .from('acces_recettes')
    .select('recette_id')
    .eq('acces_id', accesId)
    .eq('recette_id', recetteId)
    .maybeSingle()
  return !error && !!data
}
