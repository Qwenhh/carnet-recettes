import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-full border border-transparent bg-clip-padding font-semibold whitespace-nowrap transition-all outline-none select-none active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Principal sur fond clair : vert forêt
        default: "bg-primary text-primary-foreground hover:bg-foret-profond",
        // Principal sur fond vert : jaune
        jaune: "bg-jaune text-encre hover:brightness-95",
        // Secondaire sur fond clair
        outline:
          "border-trait bg-transparent text-foret hover:bg-brume aria-expanded:bg-brume",
        // Secondaire sur fond vert (contour clair)
        "contour-clair":
          "border-trait-clair bg-transparent text-white hover:bg-white/10 aria-expanded:bg-white/10",
        // Posé sur l'en-tête vert : tri, « Filtres » sur téléphone
        profond: "bg-foret-profond text-white hover:brightness-110",
        secondary: "bg-secondary text-secondary-foreground hover:bg-sauge",
        ghost: "text-foreground hover:bg-brume aria-expanded:bg-brume",
        // Destructif : texte rouge (toujours suivi d'une confirmation)
        destructive: "text-[var(--rouge)] hover:bg-[var(--rouge)]/10",
        link: "text-primary underline-offset-4 hover:underline",
      },
      // Cibles tactiles : 44 px minimum sur écran tactile (pointer-coarse)
      size: {
        default: "h-10 gap-1.5 px-4 text-[0.9375rem] pointer-coarse:h-11",
        xs: "h-7 gap-1 px-2.5 text-xs pointer-coarse:h-11 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 px-3.5 text-sm pointer-coarse:h-11 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 gap-2 px-6 text-base",
        icon: "size-10 pointer-coarse:size-11",
        "icon-xs": "size-8 pointer-coarse:size-11 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9 pointer-coarse:size-11",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

// Un bouton rendu comme lien (<Link>, <a>) garde le rôle « link » (et non « button »)
function renduEstUnLien(render: ButtonPrimitive.Props["render"]): boolean {
  return typeof render === "object" && render !== null && "props" in render && (render.props as { href?: string }).href !== undefined
}

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      {...(props.render ? { nativeButton: false, role: renduEstUnLien(props.render) ? "link" : undefined } : {})}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
