// Couleurs des types de plat (fond des cartes recette) — docs/redesign/SPEC.md §1 et §4.2.
// Fonctionne même si la colonne `couleur` n'existe pas encore en base ou vaut null.

export interface CouleurPalette {
  nom: string
  hex: string
}

export const PALETTE: CouleurPalette[] = [
  { nom: 'Pêche', hex: '#F4E0C8' }, { nom: 'Corail', hex: '#F6D8D2' }, { nom: 'Rose', hex: '#EFDDE0' },
  { nom: 'Mauve', hex: '#EAD9EE' }, { nom: 'Lavande', hex: '#E6DEEC' }, { nom: 'Bleu', hex: '#CFE2F6' },
  { nom: 'Lagon', hex: '#D3E3E3' }, { nom: 'Menthe', hex: '#CBE7DC' }, { nom: 'Vert tendre', hex: '#DCE7D3' },
  { nom: 'Jaune', hex: '#F3E5BD' }, { nom: 'Abricot', hex: '#E1C3A6' }, { nom: 'Brique', hex: '#E9BDB4' },
  { nom: 'Framboise', hex: '#E8BBC4' }, { nom: 'Prune', hex: '#D9BEDD' }, { nom: 'Violette', hex: '#C9C3E9' },
  { nom: 'Bleuet', hex: '#B0CCEA' }, { nom: 'Canard', hex: '#A2D3DC' }, { nom: 'Sauge', hex: '#A9D4C2' },
  { nom: 'Pistache', hex: '#BBD1AF' }, { nom: 'Moutarde', hex: '#D5C9A3' },
]

const PECHE = PALETTE[0].hex

const nomCouleur = (nom: string) => PALETTE.find((c) => c.nom === nom)!.hex

// Couleurs par défaut des types existants (SPEC §1)
export const COULEURS_PAR_DEFAUT: Record<string, string> = {
  Plat: nomCouleur('Pêche'), Entrée: nomCouleur('Vert tendre'), Dessert: nomCouleur('Jaune'),
  Base: nomCouleur('Rose'), Sauce: nomCouleur('Lagon'), Snack: nomCouleur('Lavande'),
  'Amuse-bouche': nomCouleur('Corail'), Accompagnement: nomCouleur('Pistache'), Sandwich: nomCouleur('Brique'),
  Boisson: nomCouleur('Bleu'), Salade: nomCouleur('Menthe'), Soupe: nomCouleur('Canard'),
  Pain: nomCouleur('Abricot'), 'Petit-déjeuner': nomCouleur('Moutarde'),
}

export interface TypePlat {
  nom: string
  couleur?: string | null
}

const norm = (hex: string) => hex.trim().toUpperCase()

// Première couleur de la palette pas encore utilisée (par une couleur enregistrée ou par défaut) ; sinon Pêche.
export function premiereCouleurLibre(types: TypePlat[]): string {
  const prises = new Set(types.map((t) => norm(t.couleur || COULEURS_PAR_DEFAUT[t.nom] || '')))
  return PALETTE.find((c) => !prises.has(norm(c.hex)))?.hex ?? PECHE
}

// Couleur d'un type : valeur enregistrée, sinon défaut du nom, sinon première libre, sinon Pêche.
export function couleurDuType(nom: string | undefined, types: TypePlat[] = []): string {
  if (!nom) return PECHE
  const trouve = types.find((t) => t.nom === nom)
  if (trouve?.couleur) return trouve.couleur
  if (COULEURS_PAR_DEFAUT[nom]) return COULEURS_PAR_DEFAUT[nom]
  return premiereCouleurLibre(types.filter((t) => t.nom !== nom))
}

// Couleur d'une carte = couleur du premier type de plat de la recette.
export function couleurCarte(typesPlatRecette: string[], types: TypePlat[] = []): string {
  return couleurDuType(typesPlatRecette[0], types)
}

// Chargement des types de plat (avec couleur). Tolère l'absence de la colonne `couleur`.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function chargerTypesPlat(client: any): Promise<TypePlat[]> {
  // select('*') : pas d'erreur si la colonne `couleur` n'existe pas encore
  const res = await client.from('listes_reference').select('*').eq('type', 'type_plat').order('nom')
  return ((res.data ?? []) as TypePlat[]).map((t) => ({ nom: t.nom, couleur: t.couleur ?? null }))
}
