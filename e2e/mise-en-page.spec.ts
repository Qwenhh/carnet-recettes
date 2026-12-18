import { test, expect } from './fixtures'
import { session } from './session'

test.use({ storageState: session('admin') })

// Les rangées de boutons ne doivent jamais se couper n'importe comment (retour de Quentin, étape 1).
const LARGEURS = [360, 390, 430, 900, 1280]

test.describe('Accès invités : disposition fixe des cartes', () => {
  for (const largeur of LARGEURS) {
    test(`à ${largeur} px : Copier, Partager, Modifier sur une seule ligne`, async ({ page, isMobile }) => {
      test.skip(!!isMobile, 'la largeur est fixée dans le test')
      await page.setViewportSize({ width: largeur, height: 900 })
      await page.goto('/acces')
      await page.locator('li code').first().waitFor()
      const cartes = await page.evaluate(() =>
        [...document.querySelectorAll('li')].filter((li) => li.querySelector('code')).map((li) => {
          const boutons = [...li.querySelectorAll('button')].filter((b) => /Copier|Partager|Modifier/.test(b.textContent ?? ''))
          const rects = boutons.map((b) => b.getBoundingClientRect())
          const code = li.querySelector('code')!.getBoundingClientRect()
          const carte = li.getBoundingClientRect()
          return {
            n: boutons.length,
            lignes: new Set(rects.map((r) => Math.round(r.top))).size,
            droite: Math.max(...rects.map((r) => r.right)) <= carte.right,
            largeurs: rects.map((r) => Math.round(r.width)),
            codeAuDessus: code.bottom <= rects[0].top + 1,
            codeMemeLigne: Math.abs(code.top - rects[0].top) < 30,
            coupe: boutons.some((b) => b.scrollWidth > b.clientWidth + 1),
          }
        })
      )
      expect(cartes.length).toBeGreaterThan(0)
      for (const c of cartes) {
        expect(c.n).toBe(3)
        expect(c.lignes, 'les 3 boutons sur une seule ligne').toBe(1)
        expect(c.droite, 'aucun débordement à droite').toBe(true)
        expect(c.coupe, 'aucun texte de bouton coupé').toBe(false)
        if (largeur < 900) {
          expect(c.codeAuDessus, 'téléphone : le code seul sur sa ligne').toBe(true)
          expect(new Set(c.largeurs).size, 'téléphone : parts égales').toBe(1)
        } else {
          expect(c.codeMemeLigne, 'ordinateur : code et boutons sur une même ligne').toBe(true)
        }
      }
    })
  }
})

// Retouche de Léah : police des titres Fraunces (plus large que l'ancienne) → rien ne doit déborder.
test.describe('titres : aucun débordement', () => {
  const debordements = (page: import('@playwright/test').Page, selecteur: string) =>
    page.evaluate((sel) => {
      const largeurPage = document.documentElement.clientWidth
      const mauvais: string[] = []
      document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.width === 0) return
        if (el.scrollWidth > el.clientWidth + 1 || r.right > largeurPage + 1 || r.left < -1) mauvais.push(el.innerText.slice(0, 50))
      })
      return { mauvais, pageDeborde: document.documentElement.scrollWidth > largeurPage + 1 }
    }, selecteur)

  test('liste : titres des cartes et titre de page', async ({ page }) => {
    await page.goto('/')
    await page.locator('a[href^="/recettes/"]:not([href="/recettes/nouvelle"]) h3').first().waitFor()
    const r = await debordements(page, 'main h1, main h3')
    expect(r.mauvais).toEqual([])
    expect(r.pageDeborde).toBe(false)
  })

  test('fiches : titre et rubriques (les 12 premières recettes)', async ({ page }) => {
    await page.goto('/')
    await page.locator('a[href^="/recettes/"]:not([href="/recettes/nouvelle"]) h3').first().waitFor()
    const hrefs = (await page.locator('a[href^="/recettes/"]:not([href="/recettes/nouvelle"])').evaluateAll((els) => els.map((e) => e.getAttribute('href') as string))).slice(0, 12)
    for (const href of hrefs) {
      await page.goto(href)
      await page.getByRole('heading', { level: 1 }).waitFor()
      const r = await debordements(page, 'main h1, main h2')
      expect(r.mauvais, href).toEqual([])
      expect(r.pageDeborde, href).toBe(false)
    }
  })
})
