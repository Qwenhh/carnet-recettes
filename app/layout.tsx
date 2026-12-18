import type { Metadata } from 'next'
import { Figtree, Young_Serif } from 'next/font/google'
import './globals.css'
import { NavBar } from '@/components/layout/NavBar'
import { sessionCourante } from '@/lib/auth'
import { Toaster } from '@/components/ui/sonner'

// Texte : Figtree. Titres : Young Serif (une seule graisse, 400).
const figtree = Figtree({
  variable: '--font-figtree',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

const youngSerif = Young_Serif({
  variable: '--font-young-serif',
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Carnet de Recettes',
  description: 'Mon carnet de recettes professionnel',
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
      className={`${figtree.variable} ${youngSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background">
        <NavBar role={role} />
        <main className={`flex-1 ${role === 'admin' ? 'pb-20 md:pb-0' : ''}`}>
          {children}
        </main>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  )
}
