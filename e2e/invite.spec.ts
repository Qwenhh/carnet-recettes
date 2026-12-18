import { test as base, expect, type Page } from '@playwright/test'
import { session } from './session'
import { listeChargee, verifierAccesInvite } from './fixtures'

const test = base
const PAGES_ADMIN = ['/', '/gestion', '/acces', '/parametrage', '/import', '/tips', '/ingredients', '/recettes/nouvelle']

async function idsListe(page: Page): Promise<string[]> {
  const hrefs = await page.locator('a[href^="/recettes/"]:not([href="/recettes/nouvelle"])').evaluateAll((els) => els.map((e) => e.getAttribute('href') as string))
  return hrefs.map((h) => h.split('/')[2])
}

test.describe('espace invité', () => {
  test.use({ storageState: session('invite') })

  test('accueil : pas de navigation d\'administration, pas de « À vérifier »', async ({ page }) => {
    await page.goto('/invite')
    await verifierAccesInvite(page)
    await listeChargee(page)
    await expect(page.getByRole('link', { name: /^(tips|ingrédients|import|paramétrage|accès|gestion)$/i })).toHaveCount(0)
    await expect(page.getByRole('link', { name: /nouvelle recette/i })).toHaveCount(0)
    await expect(page.getByText('À vérifier')).toHaveCount(0)
    await expect(page.getByRole('button', { name: /déconnexion|déconnecter/i }).or(page.getByRole("link", { name: /déconnexion|déconnecter/i }))).toBeVisible()
  })

  test('fiche : sans Modifier, Dupliquer, Supprimer ni fiches téléchargeables', async ({ page }) => {
    await page.goto('/invite')
    await verifierAccesInvite(page)
    await listeChargee(page)
    await page.locator('a[href^="/recettes/"]:not([href="/recettes/nouvelle"])').first().click()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    for (const nom of [/modifier/i, /dupliquer/i, /supprimer/i, /fiche technique/i, /fiche ingrédients/i]) {
      await expect(page.getByRole('link', { name: nom })).toHaveCount(0)
      await expect(page.getByRole('button', { name: nom })).toHaveCount(0)
    }
  })

  for (const chemin of [...PAGES_ADMIN, '/recettes/00000000-0000-0000-0000-000000000000/modifier']) {
    test(`accès direct à ${chemin} : refusé`, async ({ page }) => {
      await page.goto(chemin)
      await expect(page).toHaveURL(/\/invite$/)
    })
  }

  for (const api of ['/api/export', '/api/recettes/00000000-0000-0000-0000-000000000000/fiche-technique', '/api/recettes/00000000-0000-0000-0000-000000000000/fiche-ingredients']) {
    test(`API ${api} : 403`, async ({ request }) => {
      expect((await request.get(api, { maxRedirects: 0 })).status()).toBe(403)
    })
  }

  test('une recette non partagée avec cet accès est introuvable', async ({ browser, page }) => {
    // 1. identifiants des recettes partagées (liste invité, lue page par page)
    await page.goto('/invite')
    await verifierAccesInvite(page)
    await listeChargee(page)
    const partagees = new Set<string>()
    for (let p = 1; p <= 10; p++) {
      const rep = await page.request.get(`/api/invite/recettes?page=${p}`)
      const corps = await rep.json()
      for (const r of corps.recettes) partagees.add(r.id)
      if (p * corps.parPage >= corps.total) break
    }
    // 2. une recette que Léah voit mais pas l'invité
    const ctx = await browser.newContext({ storageState: session('admin') })
    const pageAdmin = await ctx.newPage()
    let nonPartagee: string | undefined
    await pageAdmin.goto('/')
    await listeChargee(pageAdmin)
    for (let p = 1; p <= 10 && !nonPartagee; p++) {
      nonPartagee = (await idsListe(pageAdmin)).find((id) => !partagees.has(id))
      const suivant = pageAdmin.getByRole('button', { name: /suivant/i })
      if (nonPartagee || !(await suivant.isEnabled().catch(() => false))) break
      await suivant.click()
      await pageAdmin.waitForTimeout(800)
    }
    await ctx.close()
    test.skip(!nonPartagee, 'toutes les recettes visibles sont partagées avec cet accès')
    const rep = await page.goto(`/recettes/${nonPartagee}`)
    expect(rep?.status()).toBe(404)
  })
})
