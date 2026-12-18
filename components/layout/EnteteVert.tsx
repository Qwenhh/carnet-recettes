import * as React from 'react'

// Titre de page dans le bandeau vert (prolonge la barre de navigation du layout).
// `actions` : boutons à droite du titre ; `children` : contenu sous le titre (recherche, etc.).
export function EnteteVert({
  titre,
  sousTitre,
  actions,
  retour,
  className,
  children,
}: {
  titre: React.ReactNode
  sousTitre?: React.ReactNode
  actions?: React.ReactNode
  retour?: React.ReactNode
  className?: string
  children?: React.ReactNode
}) {
  return (
    <section data-bloc className="bg-foret text-white">
      <div className={`mx-auto max-w-[1216px] px-4 pt-5 pb-6 md:px-8 md:pt-6 md:pb-8 ${className ?? ''}`}>
        {retour}
        <div className="flex items-start justify-between gap-4">
          <h1 className="font-titre text-4xl leading-[1.05] font-normal [overflow-wrap:anywhere] md:text-[56px]">{titre}</h1>
          {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </div>
        {sousTitre && <p className="mt-2 max-w-2xl text-[0.9375rem] text-sur-vert">{sousTitre}</p>}
        {children}
      </div>
    </section>
  )
}

// Contenu sous le bandeau : largeur max 1216 px, marges 16 px (téléphone) / 32 px (ordinateur)
export function Conteneur({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div data-bloc className={`mx-auto w-full max-w-[1216px] px-4 py-6 md:px-8 ${className ?? ''}`}>
      {children}
    </div>
  )
}
