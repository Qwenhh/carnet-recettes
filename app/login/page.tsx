'use client'

import * as React from 'react'
import { EyeIcon, EyeOffIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Legume1, Legume2, Legume3, Legume4, Legume5, Legume6, TAILLES_TELEPHONE } from '@/components/login/Legumes'

export default function PageLogin() {
  const [password, setPassword] = React.useState('')
  const [visible, setVisible] = React.useState(false)
  const [erreur, setErreur] = React.useState('')
  const [loading, setLoading] = React.useState(false)

  async function soumettre(e: React.FormEvent) {
    e.preventDefault()
    setErreur('')
    setLoading(true)

    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })

    if (res.ok) {
      const data = await res.json().catch(() => ({}))
      window.location.href = data.role === 'guest' ? '/invite' : '/'
    } else {
      const data = await res.json().catch(() => ({}))
      setErreur(data.error || 'Mot de passe ou code incorrect.')
      setLoading(false)
    }
  }

  return (
    <div data-bloc className="flex min-h-screen flex-col bg-background md:flex-row">
      {/* Ordinateur : moitié gauche sauge avec 6 légumes. Téléphone : bandeau sauge avec 3 légumes (mangue, piments, carottes). */}
      <div aria-hidden className="hidden flex-1 items-center justify-center overflow-hidden bg-sauge p-12 md:flex">
        <div className="grid grid-cols-3 items-end justify-items-center gap-x-7 gap-y-11">
          <Legume1 />
          <Legume2 />
          <Legume3 />
          <Legume4 />
          <Legume5 />
          <Legume6 />
        </div>
      </div>
      <div aria-hidden className="flex items-end justify-around gap-2 bg-sauge px-6 pt-8 pb-5 md:hidden">
        <Legume4 width={TAILLES_TELEPHONE[4][0]} height={TAILLES_TELEPHONE[4][1]} />
        <Legume5 width={TAILLES_TELEPHONE[5][0]} height={TAILLES_TELEPHONE[5][1]} />
        <Legume3 width={TAILLES_TELEPHONE[3][0]} height={TAILLES_TELEPHONE[3][1]} />
      </div>

      <div className="flex flex-1 items-start justify-center px-6 py-8 md:items-center md:px-8 md:py-12">
        <div className="w-full max-w-[420px]">
          <h1 className="font-titre text-[42px] leading-[1.05] font-medium md:text-[60px] md:leading-[1.02]">Carnet de recettes</h1>
          <p className="mt-2.5 mb-7 text-lg text-texte-secondaire md:mt-3.5 md:mb-9 md:text-xl">Les recettes de Léah</p>

          <form onSubmit={soumettre}>
            <Label htmlFor="password" className="mb-3 text-[1.0625rem] leading-snug font-semibold">
              Entrez votre code d&apos;accès
            </Label>
            <div className="relative">
              <input
                id="password"
                type={visible ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="XXXX-XXXX"
                autoComplete="off"
                autoFocus
                required
                aria-invalid={erreur ? true : undefined}
                aria-describedby={erreur ? 'erreur-connexion' : undefined}
                className={`h-[58px] w-full rounded-[10px] border-[1.5px] bg-carte pr-16 pl-[18px] text-[1.375rem] tracking-[0.08em] placeholder:text-texte-secondaire ${erreur ? 'border-destructive' : 'border-[#8FA89A]'}`}
              />
              <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? 'Masquer le code' : 'Afficher le code'}
                className="absolute top-[5px] right-[5px] flex size-12 items-center justify-center text-texte-secondaire"
              >
                {visible ? <EyeOffIcon className="size-[22px]" /> : <EyeIcon className="size-[22px]" />}
              </button>
            </div>

            {erreur && (
              <p id="erreur-connexion" role="alert" className="mt-2.5 leading-snug font-semibold text-destructive">
                {erreur}
              </p>
            )}

            <Button type="submit" size="lg" className="mt-[18px] h-[54px] w-full text-lg" disabled={loading || !password}>
              {loading ? 'Vérification…' : 'Entrer'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
