// Session signée (HMAC-SHA256) : le cookie contient le rôle et une date
// d'expiration, et ne peut pas être fabriqué sans SESSION_SECRET.
// Utilise uniquement l'API Web Crypto : fonctionne dans le middleware
// comme dans les routes et les composants serveur.

export const COOKIE_SESSION = 'carnet_session'
export const DUREE_SESSION_S = 60 * 60 * 24 * 30 // 30 jours

export type SessionPayload = { r: 'admin' } | { r: 'guest'; a: string }

const encodeur = new TextEncoder()
const decodeur = new TextDecoder()

function versBase64Url(octets: Uint8Array): string {
  let binaire = ''
  octets.forEach((o) => { binaire += String.fromCharCode(o) })
  return btoa(binaire).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function depuisBase64Url(texte: string): Uint8Array<ArrayBuffer> {
  const b64 = texte.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (texte.length % 4)) % 4)
  const binaire = atob(b64)
  const octets = new Uint8Array(binaire.length)
  for (let i = 0; i < binaire.length; i++) octets[i] = binaire.charCodeAt(i)
  return octets
}

export function sessionConfiguree(): boolean {
  const secret = process.env.SESSION_SECRET
  return !!secret && secret.length >= 32
}

async function cle(): Promise<CryptoKey | null> {
  const secret = process.env.SESSION_SECRET
  if (!secret || secret.length < 32) return null
  return crypto.subtle.importKey(
    'raw',
    encodeur.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  )
}

export async function signerSession(payload: SessionPayload): Promise<string | null> {
  const k = await cle()
  if (!k) return null
  const enveloppe = { ...payload, e: Date.now() + DUREE_SESSION_S * 1000 }
  const donnees = versBase64Url(encodeur.encode(JSON.stringify(enveloppe)))
  const signature = await crypto.subtle.sign('HMAC', k, encodeur.encode(donnees))
  return `${donnees}.${versBase64Url(new Uint8Array(signature))}`
}

export async function verifierSession(token: string): Promise<SessionPayload | null> {
  try {
    const k = await cle()
    if (!k) return null
    const parties = token.split('.')
    if (parties.length !== 2) return null
    const [donnees, signature] = parties

    const valide = await crypto.subtle.verify('HMAC', k, depuisBase64Url(signature), encodeur.encode(donnees))
    if (!valide) return null

    const enveloppe = JSON.parse(decodeur.decode(depuisBase64Url(donnees)))
    if (typeof enveloppe.e !== 'number' || enveloppe.e < Date.now()) return null

    if (enveloppe.r === 'admin') return { r: 'admin' }
    if (enveloppe.r === 'guest' && typeof enveloppe.a === 'string' && enveloppe.a) {
      return { r: 'guest', a: enveloppe.a }
    }
    return null
  } catch {
    return null
  }
}
