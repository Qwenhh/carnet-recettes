// Calcul des quantités selon le nombre de personnes (affichage uniquement).
// Les quantités sont des textes libres : on ne convertit que ce qui est
// sans ambiguïté ("250", "1,5", "1/2", "1 1/2", "½", "2-3"). Le reste est
// laissé tel quel et signalé comme « non ajusté ».

const FRACTIONS_UNICODE: Record<string, number> = {
  '½': 0.5, '⅓': 1 / 3, '⅔': 2 / 3, '¼': 0.25, '¾': 0.75,
  '⅕': 0.2, '⅖': 0.4, '⅗': 0.6, '⅘': 0.8, '⅙': 1 / 6, '⅚': 5 / 6,
  '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875,
}

// Un nombre isolé : "250", "1,5", "1/2", "1 1/2", "½", "1½". Sinon null.
function lireNombre(texte: string): number | null {
  const t = texte.trim().replace(/\s+/g, ' ')
  if (!t) return null

  let m = t.match(/^(\d+)?\s?([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])$/)
  if (m) return (m[1] ? Number(m[1]) : 0) + FRACTIONS_UNICODE[m[2]]

  m = t.match(/^(?:(\d+) )?(\d+)\/(\d+)$/)
  if (m) {
    const den = Number(m[3])
    if (den === 0) return null
    return (m[1] ? Number(m[1]) : 0) + Number(m[2]) / den
  }

  if (/^\d+([.,]\d+)?$/.test(t)) return Number(t.replace(',', '.'))
  return null
}

function formaterNombre(v: number): string {
  const arrondi = v >= 100 ? Math.round(v) : v >= 10 ? Math.round(v * 10) / 10 : Math.round(v * 100) / 100
  return arrondi.toLocaleString('fr-FR', { maximumFractionDigits: 2 })
}

export interface QuantiteAjustee {
  texte: string
  ajustee: boolean // false : quantité non numérique, laissée telle quelle
}

// Multiplie une quantité texte par un facteur. Gère aussi les fourchettes ("2-3").
export function ajusterQuantite(quantite: string, facteur: number): QuantiteAjustee {
  const original = quantite.trim()
  if (!original) return { texte: quantite, ajustee: true }
  if (facteur === 1) return { texte: quantite, ajustee: true }

  const seul = lireNombre(original)
  if (seul !== null) return { texte: formaterNombre(seul * facteur), ajustee: true }

  const fourchette = original.split(/\s*(?:[-–—]|\sà\s)\s*/)
  if (fourchette.length === 2) {
    const a = lireNombre(fourchette[0])
    const b = lireNombre(fourchette[1])
    if (a !== null && b !== null) {
      return { texte: `${formaterNombre(a * facteur)}-${formaterNombre(b * facteur)}`, ajustee: true }
    }
  }

  // Sans chiffre ("qs", "une pincée"…), il n'y a rien à ajuster : pas d'avertissement
  return { texte: quantite, ajustee: !/\d/.test(original) }
}
