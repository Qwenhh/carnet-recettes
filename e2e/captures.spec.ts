import { test, expect } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { session } from './session'
import { ECRANS } from './ecrans'

// Captures d'écran de tous les écrans. Lancer : CAPTURES=avant npx playwright test captures
// (ou CAPTURES=apres). Les images vont dans docs/redesign/<avant|apres>/ (jamais versionnées).
const MODE = process.env.CAPTURES
test.skip(!MODE, 'Définir CAPTURES=avant ou CAPTURES=apres')

for (const ecran of ECRANS) {
  test(`capture : ${ecran.nom}`, async ({ browser, baseURL }, info) => {
    const dossier = `docs/redesign/${MODE}`
    mkdirSync(dossier, { recursive: true })
    const projet = info.project.name
    const ctxAdmin = await browser.newContext({ storageState: session('admin'), baseURL })
    const p0 = await ctxAdmin.newPage()
    await p0.goto('/')
    await expect(p0.locator('a[href^="/recettes/"]:not([href="/recettes/nouvelle"])').first()).toBeVisible()
    const id = ((await p0.locator('a[href^="/recettes/"]:not([href="/recettes/nouvelle"])').first().getAttribute('href')) as string).split('/')[2]
    await ctxAdmin.close()

    const chemin = typeof ecran.chemin === 'function' ? ecran.chemin(id) : ecran.chemin
    const ctx = await browser.newContext({
      storageState: ecran.role === 'aucun' ? undefined : session(ecran.role),
      viewport: info.project.use.viewport ?? undefined,
      hasTouch: info.project.use.hasTouch,
      isMobile: info.project.use.isMobile,
      baseURL,
    })
    const page = await ctx.newPage()
    await page.goto(chemin)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(600)
    // Page entière, plafonnée à 6000 px (la liste des ingrédients fait des dizaines de milliers de pixels)
    const hauteur = Math.min(await page.evaluate(() => document.documentElement.scrollHeight), 6000)
    const largeur = page.viewportSize()?.width ?? 1280
    await page.screenshot({ path: `${dossier}/${ecran.nom}-${projet}.png`, fullPage: true, clip: { x: 0, y: 0, width: largeur, height: hauteur } })
    await ctx.close()
  })
}
