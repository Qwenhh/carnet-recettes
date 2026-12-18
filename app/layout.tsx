import type { Metadata, Viewport } from 'next'
import { Figtree, Fraunces } from 'next/font/google'
import './globals.css'
import { NavBar } from '@/components/layout/NavBar'
import { sessionCourante } from '@/lib/auth'
import { Toaster } from '@/components/ui/sonner'
import { EnregistrementPWA } from '@/components/pwa/EnregistrementPWA'

// Texte : Figtree. Titres : Fraunces (400 grands titres, 500 marque / sections / cartes).
const figtree = Figtree({
  variable: '--font-figtree',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

const fraunces = Fraunces({
  variable: '--font-fraunces',
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Carnet de Recettes',
  description: 'Mon carnet de recettes professionnel',
  icons: { apple: '/icons/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'Recettes', statusBarStyle: 'black-translucent' },
}

export const viewport: Viewport = {
  themeColor: '#2A6353',
  viewportFit: 'cover',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const session = await sessionCourante()
  const role = session?.r ?? null

  return (
    <html
      lang="fr"
      className={`${figtree.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background">
        <NavBar role={role} />
        <main className={`flex-1 ${role === 'admin' ? 'pb-20 md:pb-0' : ''}`}>
          {children}
        </main>
        <Toaster richColors position="top-right" />
        <EnregistrementPWA />
      </body>
    </html>
  )
}
