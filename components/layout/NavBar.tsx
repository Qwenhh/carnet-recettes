'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, KeyRound, Leaf, Lightbulb, LogOut, Settings, Upload } from 'lucide-react'

const navItems = [
  { href: '/',            label: 'Recettes',     icon: BookOpen  },
  { href: '/tips',        label: 'Tips',         icon: Lightbulb },
  { href: '/ingredients', label: 'Ingrédients',  icon: Leaf      },
  { href: '/import',      label: 'Import',       icon: Upload    },
  { href: '/acces',       label: 'Accès',        icon: KeyRound  },
  { href: '/parametrage', label: 'Paramétrage',  icon: Settings  },
]

export function NavBar({ role }: { role: 'admin' | 'guest' | null }) {
  const pathname = usePathname()

  async function deconnecter() {
    await fetch('/api/logout', { method: 'POST' })
    window.location.href = '/login'
  }

  // Page d'accueil selon le rôle ; sans session (page de connexion) : logo seul
  const accueil = role === 'guest' ? '/invite' : '/'

  return (
    <header className="sticky top-0 z-50 bg-card border-b border-border shadow-sm">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-16">
        {/* Logo */}
        <Link href={accueil} className="flex items-center gap-2 font-semibold text-lg text-primary">
          <span className="text-2xl">🍽️</span>
          <span className="hidden sm:inline">Carnet de Recettes</span>
        </Link>

        {/* Navigation */}
        {role && (
          <nav className="flex items-center gap-1">
            {role === 'admin' && navItems.map(({ href, label, icon: Icon }) => {
              const isActive =
                href === '/' ? pathname === '/' : pathname.startsWith(href)
              return (
                <Link
                  key={href}
                  href={href}
                  className={`
                    flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors
                    ${isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground/70 hover:bg-secondary hover:text-foreground'
                    }
                  `}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden md:inline">{label}</span>
                </Link>
              )
            })}
            <button
              type="button"
              onClick={deconnecter}
              className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-foreground/70 transition-colors hover:bg-secondary hover:text-foreground"
              aria-label="Se déconnecter"
              title="Se déconnecter"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden md:inline">Déconnexion</span>
            </button>
          </nav>
        )}
      </div>
    </header>
  )
}
