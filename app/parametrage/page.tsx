'use client'

import * as React from 'react'
import { LienRetourGestion } from '@/components/layout/LienRetourGestion'
import { PlusIcon, PencilIcon, Trash2Icon, CheckIcon, XIcon, ChevronDownIcon } from 'lucide-react'
import { toast } from 'sonner'

import { supabase } from '@/lib/supabase'
import type { TypeListe } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Conteneur, EnteteVert } from '@/components/layout/EnteteVert'
import { BlocInstallation } from '@/components/pwa/BlocInstallation'
import { PaletteCouleurs } from '@/components/parametrage/PaletteCouleurs'
import { couleurDuType, premiereCouleurLibre } from '@/lib/couleurs-types'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

interface Item {
  id: string
  nom: string
  type: TypeListe
  // Présente seulement après la migration SQL « couleur par type de plat »
  couleur?: string | null
}

const SECTIONS: { type: TypeListe; label: string; description: string }[] = [
  { type: 'allergene', label: 'Allergènes', description: '14 allergènes réglementaires européens + vos ajouts' },
  { type: 'type_plat', label: 'Types de plat', description: 'Entrée, plat, dessert, sauce…' },
  { type: 'contrainte_alimentaire', label: 'Contraintes alimentaires', description: 'Sans gluten, vegan…' },
]

function SectionListe({
  type,
  label,
  description,
  items,
  colonneCouleur,
  onRefresh,
}: {
  type: TypeListe
  label: string
  description: string
  items: Item[]
  colonneCouleur: boolean
  onRefresh: () => void
}) {
  const [nouveauNom, setNouveauNom] = React.useState('')
  const [ajoutEnCours, setAjoutEnCours] = React.useState(false)
  const [edition, setEdition] = React.useState<{ id: string; nom: string } | null>(null)
  // Types de plat : une seule palette de couleurs ouverte à la fois
  const [paletteOuverte, setPaletteOuverte] = React.useState<string | null>(null)
  const avecCouleur = type === 'type_plat' && colonneCouleur

  async function ajouter() {
    if (!nouveauNom.trim()) return
    const { error } = await supabase
      .from('listes_reference')
      .insert(
        avecCouleur
          ? { nom: nouveauNom.trim(), type, couleur: premiereCouleurLibre(items.filter((i) => i.type === 'type_plat')) }
          : { nom: nouveauNom.trim(), type }
      )
    if (error) { toast.error('Erreur lors de l\'ajout'); return }
    toast.success('Élément ajouté')
    setNouveauNom('')
    setAjoutEnCours(false)
    onRefresh()
  }

  async function sauvegarderEdition() {
    if (!edition || !edition.nom.trim()) return
    const { error } = await supabase
      .from('listes_reference')
      .update({ nom: edition.nom.trim() })
      .eq('id', edition.id)
    if (error) { toast.error('Erreur lors de la modification'); return }
    toast.success('Élément modifié')
    setEdition(null)
    onRefresh()
  }

  async function supprimer(id: string) {
    const { error } = await supabase.from('listes_reference').delete().eq('id', id)
    if (error) { toast.error('Erreur lors de la suppression'); return }
    toast.success('Élément supprimé')
    onRefresh()
  }

  async function changerCouleur(item: Item, hex: string) {
    const { error } = await supabase.from('listes_reference').update({ couleur: hex }).eq('id', item.id)
    if (error) { toast.error('Erreur lors du changement de couleur'); return }
    toast.success('Couleur modifiée')
    setPaletteOuverte(null)
    onRefresh()
  }

  const liste = items.filter((i) => i.type === type)
  const typesPlat = items.filter((i) => i.type === 'type_plat')

  return (
    <section className="rounded-xl border border-filet bg-white p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-titre text-xl font-medium text-foret">{label}</h2>
          <p className="text-sm text-texte-secondaire">{description}</p>
        </div>
        <Button
          variant="outline"
          onClick={() => setAjoutEnCours(true)}
          className="shrink-0"
        >
          <PlusIcon className="size-4" />
          Ajouter
        </Button>
      </div>

      {/* Formulaire ajout */}
      {ajoutEnCours && (
        <div className="mb-3 flex gap-2">
          <Input
            value={nouveauNom}
            onChange={(e) => setNouveauNom(e.target.value)}
            placeholder="Nouveau nom…"
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ajouter() } }}
            autoFocus
          />
          <Button size="icon" onClick={ajouter}>
            <CheckIcon className="size-4" />
          </Button>
          <Button size="icon" variant="outline" onClick={() => { setAjoutEnCours(false); setNouveauNom('') }}>
            <XIcon className="size-4" />
          </Button>
        </div>
      )}

      {/* Liste */}
      {liste.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun élément.</p>
      ) : (
        <ul className="divide-y divide-filet">
          {liste.map((item) => (
            <li key={item.id} className="py-1">
            <div className="flex items-center gap-2 rounded-md px-1">
              {avecCouleur && (
                <button
                  type="button"
                  onClick={() => setPaletteOuverte((o) => (o === item.id ? null : item.id))}
                  aria-expanded={paletteOuverte === item.id}
                  aria-label={`Couleur de « ${item.nom} »`}
                  className="flex h-11 shrink-0 items-center gap-1 rounded-full pr-1 pl-1"
                >
                  <span aria-hidden className="size-7 rounded-full border border-black/10" style={{ backgroundColor: couleurDuType(item.nom, typesPlat) }} />
                  <ChevronDownIcon aria-hidden className={`size-4 text-texte-secondaire transition-transform ${paletteOuverte === item.id ? 'rotate-180' : ''}`} />
                </button>
              )}
              {edition?.id === item.id ? (
                <>
                  <Input
                    value={edition.nom}
                    onChange={(e) => setEdition({ ...edition, nom: e.target.value })}
                    className="flex-1"
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); sauvegarderEdition() } }}
                    autoFocus
                  />
                  <Button size="icon" onClick={sauvegarderEdition} aria-label="Enregistrer">
                    <CheckIcon className="size-4" />
                  </Button>
                  <Button size="icon" variant="outline" onClick={() => setEdition(null)} aria-label="Annuler">
                    <XIcon className="size-4" />
                  </Button>
                </>
              ) : (
                <>
                  <span className="flex-1 text-base">{item.nom}</span>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => setEdition({ id: item.id, nom: item.nom })}
                    aria-label={`Modifier « ${item.nom} »`}
                  >
                    <PencilIcon className="size-4 text-texte-secondaire" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger
                      render={
                        <Button size="icon" variant="ghost" aria-label={`Supprimer « ${item.nom} »`}>
                          <Trash2Icon className="size-4 text-texte-secondaire" />
                        </Button>
                      }
                    />
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Supprimer «&nbsp;{item.nom}&nbsp;» ?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Cette valeur sera retirée de la liste. Les recettes qui l'utilisent déjà ne seront pas modifiées.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={() => supprimer(item.id)}>
                          Supprimer
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </>
              )}
            </div>
            {avecCouleur && paletteOuverte === item.id && (
              <PaletteCouleurs
                couleurActuelle={couleurDuType(item.nom, typesPlat)}
                prises={new Set(typesPlat.filter((t) => t.id !== item.id).map((t) => couleurDuType(t.nom, typesPlat).toUpperCase()))}
                onChoisir={(hex) => changerCouleur(item, hex)}
              />
            )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default function PageParametrage() {
  const [items, setItems] = React.useState<Item[]>([])
  const [loading, setLoading] = React.useState(true)

  async function charger() {
    setLoading(true)
    const { data } = await supabase
      .from('listes_reference')
      .select('*')
      .order('nom')
    setItems((data as Item[]) ?? [])
    setLoading(false)
  }

  React.useEffect(() => { charger() }, [])

  const colonneCouleur = items.some((i) => Object.prototype.hasOwnProperty.call(i, 'couleur'))

  return (
    <>
      <EnteteVert
        titre="Paramétrage"
        retour={<LienRetourGestion surVert />}
        sousTitre="Gérez les listes de valeurs utilisées dans vos recettes."
      />

      <Conteneur className="flex flex-col gap-4">
        <BlocInstallation />
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-32 animate-pulse rounded-xl bg-brume" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {SECTIONS.map(({ type, label, description }) => (
              <SectionListe
                key={type}
                type={type}
                label={label}
                description={description}
                items={items}
                colonneCouleur={colonneCouleur}
                onRefresh={charger}
              />
            ))}
          </div>
        )}
      </Conteneur>
    </>
  )
}
