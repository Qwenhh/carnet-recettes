import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeftIcon, PencilIcon, TriangleAlertIcon } from 'lucide-react'

import { supabase } from '@/lib/supabase'
import { sessionCourante, inviteAAccesARecette } from '@/lib/auth'
import { mapRecetteAny } from '@/lib/mappers'
import type { Saison } from '@/types'
import { Button } from '@/components/ui/button'
import { BoutonsFiches, MenuActionsFiche } from '@/components/recettes/MenuActionsFiche'
import { Conteneur, EnteteVert } from '@/components/layout/EnteteVert'
import { IngredientsAjustables } from '@/components/recettes/IngredientsAjustables'

const SAISON_EMOJIS: Record<Saison, string> = {
  Printemps: '🌸',
  Été: '☀️',
  Automne: '🍂',
  Hiver: '❄️',
}

// « 45 min », « 1 h », « 1 h 30 »
function duree(min: number): string {
  const h = Math.floor(min / 60)
  const m = min % 60
  return h > 0 ? (m > 0 ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`) : `${m} min`
}

export default async function PageDetail({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  // Un invité ne voit que les recettes de son accès (et seulement si l'accès est actif)
  const session = await sessionCourante()
  const estInvite = session?.r === 'guest'
  if (session?.r === 'guest' && !(await inviteAAccesARecette(session.a, id))) notFound()

  const { data, error } = await supabase
    .from('recettes')
    .select('*, recette_ingredients(quantite, unite, groupe, ordre, ingredients(id, nom, saisons, allergenes))')
    .eq('id', id)
    .single()

  if (error || !data) notFound()
  const recette = mapRecetteAny(data)


  // Grouper les ingrédients par section
  type GroupeIngr = { nom: string; items: typeof recette.ingredients }
  const groupesIngredients: GroupeIngr[] = []
  const seenGroupes = new Map<string, GroupeIngr>()
  for (const ri of recette.ingredients) {
    const g = ri.groupe ?? ''
    if (!seenGroupes.has(g)) {
      const grp: GroupeIngr = { nom: g, items: [] }
      groupesIngredients.push(grp)
      seenGroupes.set(g, grp)
    }
    seenGroupes.get(g)!.items.push(ri)
  }

  const sansEtapes = recette.etapes_sections.every((s) => s.etapes.length === 0)
  const ingredientsVides = groupesIngredients.every((g) => g.items.length === 0)
  const aConseilsEtDeclinaisons = !!recette.conseils && !!recette.declinaisons

  // Titres de rubrique et sous-titres (SPEC §3.2)
  const titreRubrique = 'font-titre text-2xl font-medium text-foret'
  const titreSection = 'mb-2 text-xs font-semibold uppercase tracking-wide text-foret'

  return (
    <>
      <EnteteVert
        titre={recette.titre}
        retour={
          <div className="mb-3 flex items-center justify-between gap-2">
            <Link href={estInvite ? '/invite' : '/'} className="flex min-h-11 items-center gap-2 text-sm text-sur-vert hover:text-white">
              <ArrowLeftIcon className="size-4" aria-hidden />
              {estInvite ? 'Retour' : 'Recettes'}
            </Link>
            {!estInvite && (
              <div className="flex flex-wrap items-center justify-end gap-2">
                <div className="hidden gap-2 md:flex">
                  <BoutonsFiches id={id} />
                </div>
                <Button variant="jaune" render={<Link href={`/recettes/${id}/modifier`} />}>
                  <PencilIcon className="size-4" />
                  Modifier
                </Button>
                <MenuActionsFiche recette={recette} />
              </div>
            )}
          </div>
        }
      >
        {recette.descriptif && (
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-sur-vert md:text-lg">{recette.descriptif}</p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.9375rem]">
          {recette.types_plat.length > 0 && <span className="font-semibold">{recette.types_plat.join(', ')}</span>}
          {recette.temps_preparation ? <span className="font-bold text-jaune-doux">{duree(recette.temps_preparation)} de préparation</span> : null}
          {recette.temps_cuisson ? <span>Cuisson : {duree(recette.temps_cuisson)}</span> : null}
          {recette.temps_repos ? <span>Repos : {duree(recette.temps_repos)}</span> : null}
          {recette.nb_personnes ? <span>{recette.nb_personnes} personne{recette.nb_personnes > 1 ? 's' : ''}</span> : null}
          {recette.saisons.length > 0 && <span>{recette.saisons.map((x) => `${SAISON_EMOJIS[x]} ${x}`).join(', ')}</span>}
          {recette.contraintes_alimentaires.length > 0 && <span>{recette.contraintes_alimentaires.join(', ')}</span>}
          {recette.verifiee && <span className="font-bold">✓ Recette vérifiée</span>}
        </div>

        {/* Encadré Allergènes (discret) : une seule ligne de texte, largeur du contenu.
            Jamais affiché quand rien n'est renseigné (on n'écrit jamais « sans allergène »). */}
        {recette.allergenes.length > 0 && (
          <p
            className="mt-5 flex w-fit max-w-full items-start gap-2 rounded-lg bg-peche px-3.5 py-2.5 text-[0.9375rem] leading-snug text-peche-texte"
            data-testid="encadre-allergenes"
          >
            <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              <strong className="font-bold">Allergènes :</strong> {recette.allergenes.map((x) => x.toLowerCase()).join(', ')}
            </span>
          </p>
        )}
      </EnteteVert>

      <Conteneur className="pt-0 md:pt-0">
        {/* Téléphone : deux onglets ancrés qui font défiler vers la section */}
        <nav aria-label="Sections de la recette" className="sticky top-[env(safe-area-inset-top)] z-30 -mx-4 mb-4 flex gap-2 bg-background px-4 py-3 md:hidden">
          <a href="#ingredients" className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-sauge-doux text-sm font-semibold text-encre">Ingrédients</a>
          <a href="#preparation" className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-sauge-doux text-sm font-semibold text-encre">Préparation</a>
        </nav>

        <div className="grid gap-8 md:mt-8 md:grid-cols-[320px_1fr] md:items-start">
          {/* Colonne gauche : ingrédients, matériel, conservation */}
          <div className="flex scroll-mt-[calc(5rem+env(safe-area-inset-top))] flex-col gap-6 md:rounded-lg md:border md:border-filet md:bg-carte md:p-5" id="ingredients">
            <IngredientsAjustables groupes={groupesIngredients} nbPersonnes={recette.nb_personnes} />

            {recette.materiel && (
              <section>
                <h2 className={titreSection}>Matériel</h2>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{recette.materiel}</p>
              </section>
            )}
            {recette.conservation && (
              <section>
                <h2 className={titreSection}>Conservation</h2>
                <p className="text-sm leading-relaxed">{recette.conservation}</p>
              </section>
            )}
          </div>

          {/* Colonne droite : photo, préparation, conseils et déclinaisons */}
          <div className="flex min-w-0 flex-col gap-10">
            {recette.photo_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={recette.photo_url}
                alt={recette.titre}
                className="max-h-[60vh] w-full rounded-lg border border-filet object-contain"
              />
            )}

            <section id="preparation" className="scroll-mt-[calc(5rem+env(safe-area-inset-top))]">
              <h2 className={`mb-4 ${titreRubrique}`}>Préparation</h2>
              {sansEtapes ? (
                <p className="text-sm text-texte-secondaire">Aucune étape renseignée.</p>
              ) : (
                <div className="space-y-6">
                  {recette.etapes_sections.map((section, si) => (
                    <div key={si}>
                      {section.nom && <p className={`mb-3 ${titreSection}`}>{section.nom}</p>}
                      <ol className="divide-y divide-filet">
                        {section.etapes.map((etape, ei) => (
                          <li key={ei} className="flex gap-4 py-4 first:pt-0">
                            <span className="w-8 shrink-0 font-titre text-2xl leading-none text-foret">{ei + 1}</span>
                            <p className="text-base leading-relaxed">{etape}</p>
                          </li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {(recette.conseils || recette.declinaisons) && (
              <div className={`grid gap-8 ${aConseilsEtDeclinaisons ? 'md:grid-cols-2' : ''}`}>
                {recette.conseils && (
                  <section>
                    <h2 className={`mb-2 ${titreRubrique}`}>Conseils &amp; concept</h2>
                    <p className="whitespace-pre-wrap text-base leading-relaxed">{recette.conseils}</p>
                  </section>
                )}
                {recette.declinaisons && (
                  <section>
                    <h2 className={`mb-2 ${titreRubrique}`}>Déclinaisons &amp; alternatives</h2>
                    <p className="whitespace-pre-wrap text-base leading-relaxed">{recette.declinaisons}</p>
                  </section>
                )}
              </div>
            )}
          </div>
        </div>
      </Conteneur>
    </>
  )
}
