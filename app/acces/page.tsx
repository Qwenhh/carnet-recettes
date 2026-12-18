'use client'

import * as React from 'react'
import { LienRetourGestion } from '@/components/layout/LienRetourGestion'
import { PlusIcon, CopyIcon, Share2Icon, PencilIcon, SearchIcon, RefreshCwIcon, Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'

import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog'

interface Acces {
  id: string
  nom: string
  code: string
  actif: boolean
  created_at: string
  expire_le: string | null
  derniere_connexion: string | null
}

const formaterDate = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

const formaterDateHeure = (iso: string) =>
  new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

const estExpire = (a: Acces) => !!a.expire_le && new Date(a.expire_le).getTime() < Date.now()

// "YYYY-MM-DD" (heure locale) <-> fin de journée locale en ISO
function versChampDate(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function depuisChampDate(jour: string): string | null {
  if (!jour) return null
  const [a, m, j] = jour.split('-').map(Number)
  return new Date(a, m - 1, j, 23, 59, 59).toISOString()
}

interface RecetteLegere {
  id: string
  titre: string
  created_at: string
  verifiee: boolean
}

type TriRecettes = 'recent' | 'ancien' | 'alpha'

interface Confirmation {
  titre: string
  description: string
  libelle: string
  action: () => Promise<void>
}

// Pas de 0/O ni 1/I : le code est recopié à la main par la personne invitée.
// 32 caractères exactement : un octet aléatoire modulo 32 n'introduit aucun biais.
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'

function genererCode(): string {
  const octets = new Uint8Array(8)
  crypto.getRandomValues(octets)
  return Array.from(octets, (o) => ALPHABET[o % ALPHABET.length]).join('')
}

const formaterCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`

const sansAccent = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

// Supabase plafonne chaque requête à 1000 lignes : on lit par lots
async function lireTout<T>(table: string, colonnes: string, filtre?: { colonne: string; valeur: string }): Promise<T[]> {
  let tout: T[] = []
  for (let debut = 0; ; debut += 1000) {
    let requete = supabase.from(table).select(colonnes)
    if (filtre) requete = requete.eq(filtre.colonne, filtre.valeur)
    const { data, error } = await requete.range(debut, debut + 999)
    if (error) throw error
    tout = tout.concat((data ?? []) as T[])
    if (!data || data.length < 1000) break
  }
  return tout
}

export default function PageAcces() {
  const [acces, setAcces] = React.useState<Acces[]>([])
  const [nbParAcces, setNbParAcces] = React.useState<Map<string, number>>(new Map())
  const [recettes, setRecettes] = React.useState<RecetteLegere[]>([])
  const [loading, setLoading] = React.useState(true)
  const [erreurChargement, setErreurChargement] = React.useState(false)

  // Création
  const [creationOuverte, setCreationOuverte] = React.useState(false)
  const [nouveauNom, setNouveauNom] = React.useState('')
  const [creationEnCours, setCreationEnCours] = React.useState(false)

  // Édition
  const [edition, setEdition] = React.useState<Acces | null>(null)
  const [nomEdition, setNomEdition] = React.useState('')
  const [actifEdition, setActifEdition] = React.useState(true)
  const [expirationEdition, setExpirationEdition] = React.useState('')
  const [selection, setSelection] = React.useState<Set<string>>(new Set())
  const [selectionInitiale, setSelectionInitiale] = React.useState<Set<string>>(new Set())
  const [chargementSelection, setChargementSelection] = React.useState(false)
  const [rechercheRecettes, setRechercheRecettes] = React.useState('')
  const [seulementCochees, setSeulementCochees] = React.useState(false)
  const [seulementVerifiees, setSeulementVerifiees] = React.useState(false)
  const [triRecettes, setTriRecettes] = React.useState<TriRecettes>('recent')
  const [enregistrement, setEnregistrement] = React.useState(false)

  const [confirmation, setConfirmation] = React.useState<Confirmation | null>(null)
  const [confirmationEnCours, setConfirmationEnCours] = React.useState(false)

  const charger = React.useCallback(async () => {
    try {
      const [listeAcces, liaisons, listeRecettes] = await Promise.all([
        supabase.from('acces').select('*').order('created_at', { ascending: false }),
        lireTout<{ acces_id: string }>('acces_recettes', 'acces_id'),
        lireTout<RecetteLegere>('recettes', 'id, titre, created_at, verifiee'),
      ])
      if (listeAcces.error) throw listeAcces.error

      const compteur = new Map<string, number>()
      for (const l of liaisons) compteur.set(l.acces_id, (compteur.get(l.acces_id) ?? 0) + 1)

      setAcces((listeAcces.data ?? []) as Acces[])
      setNbParAcces(compteur)
      setRecettes(listeRecettes)
      setErreurChargement(false)
    } catch {
      setErreurChargement(true)
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => { charger() }, [charger])

  // ── Création ─────────────────────────────────────────────────────────────

  async function creerAcces() {
    const nom = nouveauNom.trim()
    if (!nom) { toast.error('Le nom est obligatoire'); return }
    setCreationEnCours(true)

    let cree: Acces | null = null
    for (let essai = 0; essai < 5 && !cree; essai++) {
      const { data, error } = await supabase.from('acces').insert({ nom, code: genererCode() }).select().single()
      if (!error && data) cree = data as Acces
      else if (error?.code !== '23505') break // 23505 = code déjà pris : on en tire un autre
    }
    setCreationEnCours(false)

    if (!cree) { toast.error("Erreur lors de la création de l'accès"); return }
    toast.success('Accès créé')
    setNouveauNom('')
    setCreationOuverte(false)
    await charger()
    ouvrirEditeur(cree)
  }

  // ── Édition ──────────────────────────────────────────────────────────────

  async function ouvrirEditeur(a: Acces) {
    setEdition(a)
    setNomEdition(a.nom)
    setActifEdition(a.actif)
    setExpirationEdition(versChampDate(a.expire_le))
    setRechercheRecettes('')
    setSeulementCochees(false)
    setSeulementVerifiees(false)
    setTriRecettes('recent')
    setSelection(new Set())
    setSelectionInitiale(new Set())
    setChargementSelection(true)
    try {
      const liaisons = await lireTout<{ recette_id: string }>('acces_recettes', 'recette_id', { colonne: 'acces_id', valeur: a.id })
      const ids = new Set(liaisons.map((l) => l.recette_id))
      setSelection(new Set(ids))
      setSelectionInitiale(ids)
    } catch {
      toast.error('Impossible de charger les recettes de cet accès')
    } finally {
      setChargementSelection(false)
    }
  }

  function fermerEditeur() {
    setEdition(null)
  }

  const recettesVisibles = recettes
    .filter(
      (r) =>
        (!rechercheRecettes.trim() || sansAccent(r.titre).includes(sansAccent(rechercheRecettes.trim()))) &&
        (!seulementCochees || selection.has(r.id)) &&
        (!seulementVerifiees || r.verifiee)
    )
    .sort((a, b) =>
      triRecettes === 'alpha'
        ? a.titre.localeCompare(b.titre, 'fr', { sensitivity: 'base' })
        : triRecettes === 'ancien'
          ? a.created_at.localeCompare(b.created_at)
          : b.created_at.localeCompare(a.created_at)
    )

  function basculer(id: string) {
    setSelection((prev) => {
      const suivant = new Set(prev)
      if (suivant.has(id)) suivant.delete(id)
      else suivant.add(id)
      return suivant
    })
  }

  function cocherVisibles(cocher: boolean) {
    setSelection((prev) => {
      const suivant = new Set(prev)
      for (const r of recettesVisibles) {
        if (cocher) suivant.add(r.id)
        else suivant.delete(r.id)
      }
      return suivant
    })
  }

  async function enregistrer() {
    if (!edition) return
    if (!nomEdition.trim()) { toast.error('Le nom est obligatoire'); return }
    setEnregistrement(true)

    const { error: errAcces } = await supabase
      .from('acces')
      .update({ nom: nomEdition.trim(), actif: actifEdition, expire_le: depuisChampDate(expirationEdition) })
      .eq('id', edition.id)
    if (errAcces) { toast.error("Erreur lors de l'enregistrement"); setEnregistrement(false); return }

    const aAjouter = Array.from(selection).filter((id) => !selectionInitiale.has(id))
    const aRetirer = Array.from(selectionInitiale).filter((id) => !selection.has(id))

    for (let i = 0; i < aAjouter.length; i += 500) {
      const { error } = await supabase
        .from('acces_recettes')
        .insert(aAjouter.slice(i, i + 500).map((recette_id) => ({ acces_id: edition.id, recette_id })))
      if (error) { toast.error("Erreur lors de l'ajout des recettes"); setEnregistrement(false); return }
    }
    for (let i = 0; i < aRetirer.length; i += 50) {
      const { error } = await supabase
        .from('acces_recettes')
        .delete()
        .eq('acces_id', edition.id)
        .in('recette_id', aRetirer.slice(i, i + 50))
      if (error) { toast.error('Erreur lors du retrait des recettes'); setEnregistrement(false); return }
    }

    setEnregistrement(false)
    toast.success('Accès enregistré')
    fermerEditeur()
    charger()
  }

  // ── Actions confirmées ───────────────────────────────────────────────────

  async function copier(code: string) {
    try {
      await navigator.clipboard.writeText(formaterCode(code))
      toast.success('Code copié')
    } catch {
      toast.error('Copie impossible : sélectionnez le code à la main')
    }
  }

  // Message prêt à envoyer : feuille de partage sur écran tactile, sinon copie dans le presse-papiers
  // (sur ordinateur, la fenêtre de partage de Windows/Mac est peu utile)
  async function partager(a: Acces) {
    const message = `Pour accéder à mes recettes, connecte-toi sur ${window.location.origin} avec le code ${formaterCode(a.code)}`
    const ecranTactile = window.matchMedia('(pointer: coarse)').matches
    if (ecranTactile && typeof navigator.share === 'function') {
      try {
        await navigator.share({ text: message })
        return
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return // fenêtre fermée par l'utilisateur
      }
    }
    try {
      await navigator.clipboard.writeText(message)
      toast.success('Message copié, prêt à coller')
    } catch {
      toast.error('Copie impossible')
    }
  }

  function demanderNouveauCode(a: Acces) {
    setConfirmation({
      titre: 'Générer un nouveau code ?',
      description: `L'ancien code de « ${a.nom} » cessera de fonctionner immédiatement : il faudra transmettre le nouveau à la personne.`,
      libelle: 'Nouveau code',
      action: async () => {
        for (let essai = 0; essai < 5; essai++) {
          const code = genererCode()
          const { error } = await supabase.from('acces').update({ code }).eq('id', a.id)
          if (!error) {
            setEdition((courant) => (courant && courant.id === a.id ? { ...courant, code } : courant))
            toast.success('Nouveau code généré')
            charger()
            return
          }
          if (error.code !== '23505') break
        }
        toast.error('Erreur lors de la génération du code')
      },
    })
  }

  function demanderSuppression(a: Acces) {
    setConfirmation({
      titre: `Supprimer l'accès « ${a.nom} » ?`,
      description: 'La personne ne pourra plus se connecter avec son code. Les recettes elles-mêmes ne sont pas touchées.',
      libelle: 'Supprimer',
      action: async () => {
        const { error } = await supabase.from('acces').delete().eq('id', a.id)
        if (error) { toast.error('Erreur lors de la suppression'); return }
        toast.success('Accès supprimé')
        setEdition(null)
        charger()
      },
    })
  }

  async function executerConfirmation() {
    if (!confirmation) return
    setConfirmationEnCours(true)
    await confirmation.action()
    setConfirmationEnCours(false)
    setConfirmation(null)
  }

  // ── Rendu ────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-6">
      <LienRetourGestion />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Accès invités</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Chaque accès a son propre code. La personne le saisit sur la page de connexion et ne voit que les
            recettes que vous avez cochées, en lecture seule.
          </p>
        </div>
        <Button onClick={() => setCreationOuverte(true)} className="shrink-0">
          <PlusIcon className="size-4" />
          Nouvel accès
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl border border-border bg-muted" />
          ))}
        </div>
      ) : erreurChargement ? (
        <div className="rounded-xl border border-border bg-card p-6 text-sm">
          <p className="font-medium text-destructive">Impossible de charger les accès.</p>
          <p className="mt-1 text-muted-foreground">
            Les tables « acces » et « acces_recettes » existent-elles dans Supabase ? Le script SQL doit avoir été exécuté.
          </p>
        </div>
      ) : acces.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted-foreground">
          <span className="text-5xl">🔑</span>
          <p className="text-lg font-medium">Aucun accès pour l'instant</p>
          <p className="text-sm">Créez un accès pour partager des recettes avec quelqu'un.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {acces.map((a) => {
            const nb = nbParAcces.get(a.id) ?? 0
            return (
              <li
                key={a.id}
                className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 md:flex-row md:items-center md:justify-between md:gap-6"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="break-words font-semibold">{a.nom}</span>
                    {!a.actif ? (
                      <Badge variant="outline">Désactivé</Badge>
                    ) : estExpire(a) ? (
                      <Badge variant="destructive">Expiré</Badge>
                    ) : (
                      <Badge variant="default">Actif</Badge>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {nb} recette{nb > 1 ? 's' : ''} partagée{nb > 1 ? 's' : ''}
                    {a.expire_le && ` · ${estExpire(a) ? 'a expiré' : 'expire'} le ${formaterDate(a.expire_le)}`}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {a.derniere_connexion
                      ? `Dernière connexion : ${formaterDateHeure(a.derniere_connexion)}`
                      : 'Jamais utilisé'}
                  </p>
                </div>

                <div className="flex flex-col gap-2 md:shrink-0 md:flex-row md:flex-nowrap md:items-center">
                  <code className="w-fit rounded-md bg-muted px-2.5 py-1 font-mono text-sm tracking-wider">
                    {formaterCode(a.code)}
                  </code>
                  {/* Téléphone : 3 boutons à parts égales. Ordinateur : une seule ligne, jamais coupée. */}
                  <div className="grid grid-cols-3 gap-2 md:flex md:flex-nowrap [&>button]:px-2 md:[&>button]:px-3.5">
                  <Button variant="outline" size="sm" onClick={() => copier(a.code)}>
                    <CopyIcon className="size-4" />
                    Copier
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => partager(a)} disabled={!a.actif || estExpire(a)}>
                    <Share2Icon className="size-4" />
                    Partager
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => ouvrirEditeur(a)}>
                    <PencilIcon className="size-4" />
                    Modifier
                  </Button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {/* ── Création ── */}
      <Dialog open={creationOuverte} onOpenChange={setCreationOuverte}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Nouvel accès</DialogTitle>
          </DialogHeader>
          <div>
            <Label htmlFor="nouvel-acces-nom">Nom de la personne ou du groupe</Label>
            <Input
              id="nouvel-acces-nom"
              value={nouveauNom}
              onChange={(e) => setNouveauNom(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); creerAcces() } }}
              placeholder="Ex : Équipe Villa Yoga"
              className="mt-1"
              autoFocus
            />
            <p className="mt-2 text-xs text-muted-foreground">
              Un code est généré automatiquement. Vous choisirez ensuite les recettes à partager.
            </p>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
            <Button onClick={creerAcces} disabled={creationEnCours}>
              {creationEnCours ? 'Création…' : 'Créer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Édition ── */}
      <Dialog open={!!edition} onOpenChange={(ouvert) => { if (!ouvert) fermerEditeur() }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          {edition && (
            <>
              <DialogHeader>
                <DialogTitle>Modifier l'accès</DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="edition-nom">Nom</Label>
                  <Input
                    id="edition-nom"
                    value={nomEdition}
                    onChange={(e) => setNomEdition(e.target.value)}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label>Code d'accès</Label>
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="rounded-md bg-muted px-2.5 py-1 font-mono text-sm tracking-wider">
                      {formaterCode(edition.code)}
                    </code>
                    <Button type="button" variant="outline" size="sm" onClick={() => copier(edition.code)}>
                      <CopyIcon className="size-4" />
                      Copier
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => demanderNouveauCode(edition)}>
                      <RefreshCwIcon className="size-4" />
                      Nouveau code
                    </Button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActifEdition((v) => !v)}
                  className="flex items-center gap-2 text-sm font-medium"
                >
                  <Checkbox checked={actifEdition} className="pointer-events-none" tabIndex={-1} />
                  Accès actif
                  <span className="font-normal text-muted-foreground">(décoché : le code ne fonctionne plus)</span>
                </button>

                <div>
                  <Label htmlFor="edition-expiration">Date d'expiration (facultatif)</Label>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <Input
                      id="edition-expiration"
                      type="date"
                      value={expirationEdition}
                      onChange={(e) => setExpirationEdition(e.target.value)}
                      className="w-auto"
                    />
                    {expirationEdition && (
                      <Button type="button" variant="outline" size="sm" onClick={() => setExpirationEdition('')}>
                        Sans expiration
                      </Button>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    L'accès cesse de fonctionner à la fin de cette journée, même pour une personne déjà connectée.
                  </p>
                </div>

                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <Label className="mb-0">
                      Recettes partagées ({selection.size} sur {recettes.length})
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" variant="outline" size="sm" onClick={() => cocherVisibles(true)}>
                        Tout cocher
                      </Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => cocherVisibles(false)}>
                        Tout décocher
                      </Button>
                    </div>
                  </div>

                  <div className="relative mb-2">
                    <SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={rechercheRecettes}
                      onChange={(e) => setRechercheRecettes(e.target.value)}
                      placeholder="Rechercher une recette…"
                      className="pl-9"
                    />
                  </div>

                  <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <select
                      value={triRecettes}
                      onChange={(e) => setTriRecettes(e.target.value as TriRecettes)}
                      className="h-11 cursor-pointer rounded-[10px] border border-input bg-card px-3 text-base"
                      aria-label="Trier les recettes"
                    >
                      <option value="recent">Plus récent</option>
                      <option value="ancien">Plus ancien</option>
                      <option value="alpha">A → Z</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => setSeulementVerifiees((v) => !v)}
                      className="flex items-center gap-2 text-sm"
                    >
                      <Checkbox checked={seulementVerifiees} className="pointer-events-none" tabIndex={-1} />
                      Vérifiées uniquement
                    </button>
                    <button
                      type="button"
                      onClick={() => setSeulementCochees((v) => !v)}
                      className="flex items-center gap-2 text-sm"
                    >
                      <Checkbox checked={seulementCochees} className="pointer-events-none" tabIndex={-1} />
                      Cochées uniquement
                    </button>
                  </div>

                  <p className="mb-1 text-xs text-muted-foreground">
                    « Tout cocher » et « Tout décocher » s'appliquent aux recettes affichées ci-dessous.
                  </p>

                  <div className="max-h-64 overflow-y-auto rounded-lg border border-border">
                    {chargementSelection ? (
                      <p className="p-4 text-sm text-muted-foreground">Chargement…</p>
                    ) : recettesVisibles.length === 0 ? (
                      <p className="p-4 text-sm text-muted-foreground">Aucune recette.</p>
                    ) : (
                      recettesVisibles.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => basculer(r.id)}
                          className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-muted/50"
                        >
                          <Checkbox checked={selection.has(r.id)} className="pointer-events-none" tabIndex={-1} />
                          <span className="min-w-0 break-words">{r.titre}</span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  className="text-destructive hover:text-destructive sm:mr-auto"
                  onClick={() => demanderSuppression(edition)}
                >
                  <Trash2Icon className="size-4" />
                  Supprimer
                </Button>
                <Button type="button" variant="outline" onClick={fermerEditeur} disabled={enregistrement}>
                  Annuler
                </Button>
                <Button type="button" onClick={enregistrer} disabled={enregistrement || chargementSelection}>
                  {enregistrement ? 'Enregistrement…' : 'Enregistrer'}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Confirmation (nouveau code, suppression) ── */}
      <AlertDialog open={!!confirmation} onOpenChange={(ouvert) => { if (!ouvert) setConfirmation(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmation?.titre}</AlertDialogTitle>
            <AlertDialogDescription>{confirmation?.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={confirmationEnCours}>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={executerConfirmation} disabled={confirmationEnCours}>
              {confirmationEnCours ? 'En cours…' : confirmation?.libelle}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
