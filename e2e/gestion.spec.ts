import { test, expect } from './fixtures'
import { session } from './session'

test.use({ storageState: session('admin') })

const PAGES = [
  { libelle: 'Accès invités', url: /\/acces$/ },
  { libelle: 'Import / Export', url: /\/import$/ },
  { libelle: 'Paramétrage', url: /\/parametrage$/ },
]

test.describe('menu Gestion', () => {
  test('ordinateur : le menu s\'ouvre, liste les 3 pages + Déconnexion, Échap le ferme', async ({ page, isMobile }) => {
    test.skip(!!isMobile, 'ordinateur seulement')
    await page.goto('/')
    const declencheur = page.getByRole('button', { name: 'Gestion' })
    await declencheur.click()
    for (const { libelle } of PAGES) await expect(page.getByRole('menuitem', { name: new RegExp(libelle) })).toBeVisible()
    await expect(page.getByRole('menuitem', { name: /Déconnexion/ })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('menuitem', { name: /Accès invités/ })).toBeHidden()
  })

  test('ordinateur : le menu se ferme au clic extérieur', async ({ page, isMobile }) => {
    test.skip(!!isMobile, 'ordinateur seulement')
    await page.goto('/')
    await page.getByRole('button', { name: 'Gestion' }).click()
    await expect(page.getByRole('menuitem', { name: /Paramétrage/ })).toBeVisible()
    await page.mouse.click(300, 400)
    await expect(page.getByRole('menuitem', { name: /Paramétrage/ })).toBeHidden()
  })

  for (const { libelle, url } of PAGES) {
    test(`ordinateur : « ${libelle} » mène à la bonne page`, async ({ page, isMobile }) => {
      test.skip(!!isMobile, 'ordinateur seulement')
      await page.goto('/')
      await page.getByRole('button', { name: 'Gestion' }).click()
      await page.getByRole('menuitem', { name: new RegExp(libelle) }).click()
      await expect(page).toHaveURL(url)
      await expect(page.getByRole('button', { name: 'Gestion' })).toBeVisible()
    })
  }

  test('ordinateur : pas de barre d\'onglets', async ({ page, isMobile }) => {
    test.skip(!!isMobile, 'ordinateur seulement')
    await page.goto('/')
    await expect(page.getByRole('link', { name: 'Gestion' })).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Tips' })).toBeVisible()
  })

  test('téléphone : barre d\'onglets à 4 entrées', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'téléphone seulement')
    await page.goto('/')
    const barre = page.getByRole('navigation', { name: 'Navigation principale' })
    for (const nom of ['Recettes', 'Tips', 'Ingrédients', 'Gestion']) await expect(barre.getByRole('link', { name: nom })).toBeVisible()
  })

  for (const { libelle, url } of PAGES) {
    test(`téléphone : onglet Gestion → « ${libelle} » → « ← Gestion »`, async ({ page, isMobile }) => {
      test.skip(!isMobile, 'téléphone seulement')
      await page.goto('/')
      await page.getByRole('navigation', { name: 'Navigation principale' }).getByRole('link', { name: 'Gestion' }).click()
      await expect(page).toHaveURL(/\/gestion$/)
      await expect(page.getByRole('heading', { level: 1, name: 'Gestion' })).toBeVisible()
      await page.getByRole('link', { name: new RegExp(libelle) }).click()
      await expect(page).toHaveURL(url)
      await page.locator('main').getByRole('link', { name: 'Gestion' }).click()
      await expect(page).toHaveURL(/\/gestion$/)
    })
  }

  test('téléphone : Déconnexion présente sur la page Gestion', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'téléphone seulement')
    await page.goto('/gestion')
    await expect(page.getByRole('button', { name: 'Déconnexion' })).toBeVisible()
  })

  test('/gestion est affichée aussi sur ordinateur (accès direct)', async ({ page }) => {
    await page.goto('/gestion')
    await expect(page.getByRole('heading', { level: 1, name: 'Gestion' })).toBeVisible()
  })
})
