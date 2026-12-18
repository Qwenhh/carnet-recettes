import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Carnet de recettes',
    short_name: 'Recettes',
    description: 'Mon carnet de recettes professionnel',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#F7F4EC',
    theme_color: '#2A6353',
    lang: 'fr',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
