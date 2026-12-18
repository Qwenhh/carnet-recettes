'use client'

import * as React from 'react'
import { ShareIcon, SquarePlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EVENEMENT_INSTALLATION } from '@/components/pwa/EnregistrementPWA'

type Etat = 'inconnu' | 'installe' | 'android' | 'ios' | 'indisponible'

function detecter(): Etat {
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  if (standalone) return 'installe'
  if (window.__promptInstallation) return 'android'
  const ua = navigator.userAgent
  const iphone = /iPhone|iPad|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1)
  if (iphone) return 'ios'
  return 'indisponible'
}

// Bloc « Application » de Paramétrage : installation sur l'écran d'accueil du téléphone.
export function BlocInstallation() {
  const [etat, setEtat] = React.useState<Etat>('inconnu')
  const [aideIos, setAideIos] = React.useState(false)

  React.useEffect(() => {
    const maj = () => setEtat(detecter())
    maj()
    window.addEventListener(EVENEMENT_INSTALLATION, maj)
    return () => window.removeEventListener(EVENEMENT_INSTALLATION, maj)
  }, [])

  async function installer() {
    if (etat === 'ios') return setAideIos(true)
    const prompt = window.__promptInstallation
    if (!prompt) return
    await prompt.prompt()
    await prompt.userChoice
    window.__promptInstallation = null
    setEtat(detecter())
  }

  if (etat === 'inconnu' || etat === 'installe') return null

  return (
    <section data-testid="bloc-application" className="rounded-xl border border-filet bg-white p-5">
      <h2 className="font-titre text-xl font-medium text-foret">Application</h2>
      {etat === 'indisponible' ? (
        <p className="mt-2 text-sm text-texte-secondaire">Ouvrez cette page sur votre téléphone pour installer l&apos;app.</p>
      ) : (
        <>
          <p className="mt-1 mb-3 text-sm text-texte-secondaire">
            Ajoutez le carnet sur l&apos;écran d&apos;accueil de ce téléphone, comme une application.
          </p>
          <Button onClick={installer}>Installer l&apos;app sur ce téléphone</Button>
        </>
      )}

      <Dialog open={aideIos} onOpenChange={setAideIos}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Installer sur iPhone</DialogTitle>
            <DialogDescription>Depuis Safari, en deux gestes :</DialogDescription>
          </DialogHeader>
          <ol className="space-y-3 text-sm">
            <li className="flex items-center gap-3">
              <ShareIcon className="size-5 shrink-0 text-foret" aria-hidden />
              <span>Touchez le bouton <strong>Partager</strong> de Safari (le carré avec une flèche vers le haut).</span>
            </li>
            <li className="flex items-center gap-3">
              <SquarePlusIcon className="size-5 shrink-0 text-foret" aria-hidden />
              <span>Choisissez <strong>« Sur l&apos;écran d&apos;accueil »</strong>, puis <strong>Ajouter</strong>.</span>
            </li>
          </ol>
          <DialogFooter>
            <Button onClick={() => setAideIos(false)}>J&apos;ai compris</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}
