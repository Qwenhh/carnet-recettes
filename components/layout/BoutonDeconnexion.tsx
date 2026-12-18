'use client'

import { LogOut } from 'lucide-react'

import { deconnecter } from '@/components/layout/deconnexion'

export function BoutonDeconnexion() {
  return (
    <button
      type="button"
      onClick={deconnecter}
      className="flex min-h-14 w-full items-center gap-4 rounded-xl border border-border bg-card px-4 text-left text-base text-encre"
    >
      <LogOut className="size-5 text-foret" aria-hidden />
      Déconnexion
    </button>
  )
}
