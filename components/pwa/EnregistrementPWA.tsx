'use client'

import * as React from 'react'

export const EVENEMENT_INSTALLATION = 'pwa-installable'

type EvenementInstallation = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

declare global {
  interface Window {
    __promptInstallation?: EvenementInstallation | null
  }
}

// Enregistre le service worker (sans cache) et garde l'événement « beforeinstallprompt »
// (Android / Chrome) pour que le bouton de Paramétrage puisse le déclencher plus tard.
export function EnregistrementPWA() {
  React.useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
    function surPrompt(e: Event) {
      e.preventDefault()
      window.__promptInstallation = e as EvenementInstallation
      window.dispatchEvent(new Event(EVENEMENT_INSTALLATION))
    }
    function surInstalle() {
      window.__promptInstallation = null
      window.dispatchEvent(new Event(EVENEMENT_INSTALLATION))
    }
    window.addEventListener('beforeinstallprompt', surPrompt)
    window.addEventListener('appinstalled', surInstalle)
    return () => {
      window.removeEventListener('beforeinstallprompt', surPrompt)
      window.removeEventListener('appinstalled', surInstalle)
    }
  }, [])
  return null
}
