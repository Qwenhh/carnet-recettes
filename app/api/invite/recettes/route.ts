import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

import { supabase } from '@/lib/supabase'
import { accesActif, sessionCourante } from '@/lib/auth'
import { mapRecetteAny } from '@/lib/mappers'
import { chargerTypesPlat } from '@/lib/couleurs-types'

const PAR_PAGE = 20
const TAILLE_LOT = 1000

interface RecetteLegere {
  id: string
  titre: string
  created_at: string
}

// Liste des recettes de l'espace invité : uniquement celles de son accès,
// avec recherche (titre ou ingrédient), tri et pagination.
export async function GET(request: NextRequest) {
  const session = await sessionCourante()
  if (session?.r !== 'guest') {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }
  const acces = await accesActif(session.a)
  if (!acces) {
    return NextResponse.json({ error: 'Accès désactivé' }, { status: 401 })
  }

  const params = request.nextUrl.searchParams
  const terme = (params.get('q') ?? '').trim()
  const tri = params.get('tri') ?? 'recent'
  const page = Math.max(1, parseInt(params.get('page') ?? '1', 10) || 1)

  // 1. Recettes autorisées (colonnes légères, par lots pour passer la limite de 1000)
  let autorisees: RecetteLegere[] = []
  for (let debut = 0; ; debut += TAILLE_LOT) {
    const { data, error } = await supabase
      .from('acces_recettes')
      .select('recettes(id, titre, created_at)')
      .eq('acces_id', acces.id)
      .order('recette_id')
      .range(debut, debut + TAILLE_LOT - 1)
    if (error) return NextResponse.json({ error: 'Erreur de chargement' }, { status: 500 })
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const lot = (data ?? []).map((ligne: any) => ligne.recettes).filter(Boolean) as RecetteLegere[]
    autorisees = autorisees.concat(lot)
    if (!data || data.length < TAILLE_LOT) break
  }

  // 2. Recherche (insensible aux accents et à la casse), limitée aux recettes autorisées
  if (terme) {
    const { data, error } = await supabase.rpc('search_recette_ids', { terme })
    if (error) return NextResponse.json({ error: 'Erreur de recherche' }, { status: 500 })
    const trouvees = new Set((data ?? []).map((r: { id: string }) => r.id))
    autorisees = autorisees.filter((r) => trouvees.has(r.id))
  }

  // 3. Tri
  if (tri === 'ancien') autorisees.sort((a, b) => a.created_at.localeCompare(b.created_at))
  else if (tri === 'alpha') autorisees.sort((a, b) => a.titre.localeCompare(b.titre, 'fr', { sensitivity: 'base' }))
  else autorisees.sort((a, b) => b.created_at.localeCompare(a.created_at))

  // 4. Pagination, puis chargement complet des seules recettes de la page
  const total = autorisees.length
  const idsPage = autorisees.slice((page - 1) * PAR_PAGE, page * PAR_PAGE).map((r) => r.id)

  let recettes: ReturnType<typeof mapRecetteAny>[] = []
  if (idsPage.length > 0) {
    const { data, error } = await supabase.from('recettes').select('*').in('id', idsPage)
    if (error) return NextResponse.json({ error: 'Erreur de chargement' }, { status: 500 })
    const parId = new Map((data ?? []).map((r) => [r.id as string, r]))
    recettes = idsPage.map((id) => parId.get(id)).filter(Boolean).map(mapRecetteAny)
  }

  // Couleurs des types de plat (lecture seule, mêmes couleurs que chez Léah)
  const typesPlat = await chargerTypesPlat(supabase)

  return NextResponse.json({ recettes, total, parPage: PAR_PAGE, accesNom: acces.nom, typesPlat })
}
