import * as React from 'react'
import { ArrowUpDownIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

// Liste déroulante native avec l'icône de tri à gauche, centrée verticalement.
// L'icône est dans la même boîte que le select (hauteur identique) : elle ne peut plus glisser sous le texte.
export function SelectTri({ className, children, ...props }: React.ComponentProps<'select'>) {
  return (
    <div className="relative flex items-center">
      <ArrowUpDownIcon
        aria-hidden
        className="pointer-events-none absolute left-3 size-4 shrink-0 text-muted-foreground"
      />
      <select
        {...props}
        className={cn(
          'h-11 cursor-pointer appearance-none rounded-[10px] border border-input bg-card pl-9 pr-3 text-base text-foreground',
          className
        )}
      >
        {children}
      </select>
    </div>
  )
}
