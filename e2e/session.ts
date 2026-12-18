import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

const MESSAGE = 'Relance npm run test:connexion'

// Chemin de la session enregistrée ; s'arrête avec un message clair si absente ou expirée.
export function session(role: 'admin' | 'invite'): string {
  const fichier = path.join(__dirname, '.sessions', `${role}.json`)
  if (!existsSync(fichier)) throw new Error(`Session ${role} introuvable. ${MESSAGE}`)
  const etat = JSON.parse(readFileSync(fichier, 'utf8')) as { cookies: { name: string; expires: number }[] }
  const cookie = etat.cookies.find((c) => c.name === 'carnet_session')
  if (!cookie || (cookie.expires > 0 && cookie.expires * 1000 < Date.now())) {
    throw new Error(`Session ${role} expirée. ${MESSAGE}`)
  }
  return fichier
}
