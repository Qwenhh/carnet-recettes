import { test, expect } from './fixtures'
import { session } from './session'

test.describe('PWA : fichiers publics (sans session)', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  test('le manifest répond sans connexion et décrit l\'app', async ({ request }) => {
    const r = await request.get('/manifest.webmanifest', { maxRedirects: 0 })
    expect(r.status()).toBe(200)
    const m = await r.json()
    expect(m).toMatchObject({
      name: 'Carnet de recettes',
      short_name: 'Recettes',
      start_url: '/',
      display: 'standalone',
      background_color: '#F7F4EC',
      theme_color: '#2A6353',
      lang: 'fr',
    })
    const purposes = m.icons.map((i: { src: string; purpose: string }) => `${i.src}|${i.purpose}`)
    expect(purposes).toContain('/icons/icon-192.png|any')
    expect(purposes).toContain('/icons/icon-512.png|any')
    expect(purposes).toContain('/icons/icon-maskable-512.png|maskable')
  })

  for (const chemin of ['/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon-maskable-512.png', '/icons/apple-touch-icon.png']) {
    test(`${chemin} répond sans connexion`, async ({ request }) => {
      const r = await request.get(chemin, { maxRedirects: 0 })
      expect(r.status()).toBe(200)
      expect(r.headers()['content-type']).toContain('image/png')
    })
  }

  test('sw.js répond sans connexion et ne met rien en cache', async ({ request }) => {
    const r = await request.get('/sw.js', { maxRedirects: 0 })
    expect(r.status()).toBe(200)
    expect(await r.text()).not.toMatch(/caches\./)
  })

  test('le reste reste protégé (une page et une API sans session sont refusées)', async ({ request }) => {
    const page = await request.get('/parametrage', { maxRedirects: 0 })
    expect(page.status()).toBeGreaterThanOrEqual(300)
    expect(page.status()).toBeLessThan(400)
    const api = await request.get('/api/export', { maxRedirects: 0 })
    expect(api.status()).toBe(401)
  })
})

test.describe('PWA : bloc « Application » (admin)', () => {
  test.use({ storageState: session('admin') })

  test('visible dans Paramétrage, en haut de page, avec la phrase « autre navigateur » sur ordinateur', async ({ page, isMobile }) => {
    await page.goto('/parametrage')
    const bloc = page.getByTestId('bloc-application')
    await expect(bloc).toBeVisible()
    await expect(bloc.getByRole('heading', { name: 'Application' })).toBeVisible()
    // Il est avant tous les autres blocs
    const ordre = await page.locator('main h2').first().innerText()
    expect(ordre).toBe('Application')
    if (!isMobile) await expect(bloc).toContainText('Ouvrez cette page sur votre téléphone pour installer l\'app')
  })

  test('iPhone / Safari : le bouton ouvre l\'explication Partager → Sur l\'écran d\'accueil', async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({
      storageState: session('admin'),
      baseURL,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
      viewport: { width: 390, height: 844 },
    })
    const page = await ctx.newPage()
    await page.goto('/parametrage')
    await page.getByRole('button', { name: 'Installer l\'app sur ce téléphone' }).click()
    const d = page.getByRole('dialog')
    await expect(d).toContainText('Partager')
    await expect(d).toContainText('Sur l\'écran d\'accueil')
    await d.getByRole('button', { name: 'J\'ai compris' }).click()
    await expect(d).toBeHidden()
    await ctx.close()
  })

  test('app déjà installée (mode standalone) : le bloc est caché', async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ storageState: session('admin'), baseURL })
    const page = await ctx.newPage()
    await page.addInitScript(() => {
      const orig = window.matchMedia.bind(window)
      window.matchMedia = (q: string) => (q.includes('display-mode: standalone') ? ({ ...orig(q), matches: true } as MediaQueryList) : orig(q))
    })
    await page.goto('/parametrage')
    await expect(page.getByRole('heading', { level: 1, name: 'Paramétrage' })).toBeVisible()
    await page.waitForTimeout(500)
    await expect(page.getByTestId('bloc-application')).toHaveCount(0)
    await ctx.close()
  })
})

test.describe('PWA : invité', () => {
  test.use({ storageState: session('invite') })
  test('un invité n\'a pas accès à Paramétrage', async ({ page }) => {
    await page.goto('/parametrage')
    await expect(page).toHaveURL(/\/invite$/)
    await expect(page.getByTestId('bloc-application')).toHaveCount(0)
  })
})
