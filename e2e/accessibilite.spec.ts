import AxeBuilder from '@axe-core/playwright'
import { test, expect } from './fixtures'
import { session } from './session'
import { ECRANS } from './ecrans'

// Lot 0 : MESURE SEULEMENT (non bloquant). Mettre E2E_AXE_STRICT=1 pour exiger zéro violation
// « serious » ou « critical » (sera le mode normal à la fin de la refonte).
const STRICT = process.env.E2E_AXE_STRICT === '1'

async function premiereRecette(browser: import('@playwright/test').Browser): Promise<string> {
  const ctx = await browser.newContext({ storageState: session('admin') })
  const page = await ctx.newPage()
  await page.goto('/')
  await expect(page.locator('a[href^="/recettes/"]:not([href="/recettes/nouvelle"])').first()).toBeVisible()
  const href = (await page.locator('a[href^="/recettes/"]:not([href="/recettes/nouvelle"])').first().getAttribute('href')) as string
  await ctx.close()
  return href.split('/')[2]
}

for (const ecran of ECRANS) {
  test(`axe : ${ecran.nom}`, async ({ browser, baseURL }) => {
    const id = await premiereRecette(browser)
    const chemin = typeof ecran.chemin === 'function' ? ecran.chemin(id) : ecran.chemin
    const ctx = await browser.newContext({
      storageState: ecran.role === 'aucun' ? undefined : session(ecran.role),
      viewport: test.info().project.use.viewport ?? undefined,
      hasTouch: test.info().project.use.hasTouch,
      isMobile: test.info().project.use.isMobile,
      baseURL,
    })
    const page = await ctx.newPage()
    await page.goto(chemin)
    await page.waitForLoadState('networkidle')
    const { violations } = await new AxeBuilder({ page }).analyze()
    const graves = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    const resume = graves.map((v) => `${v.id} (${v.nodes.length})`).join(', ') || 'aucune'
    console.log(`[axe] ${ecran.nom} / ${test.info().project.name} : ${violations.length} violation(s), graves : ${resume}`)
    await test.info().attach('axe.json', { body: JSON.stringify(violations, null, 2), contentType: 'application/json' })
    await ctx.close()
    if (STRICT) expect(graves, resume).toEqual([])
  })
}
