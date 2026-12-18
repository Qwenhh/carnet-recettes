import { test, expect, listeChargee } from './fixtures'
import { session } from './session'

test.use({ storageState: session('admin') })

// Lecture seule : on ouvre les formulaires sans jamais enregistrer.
const SECTIONS = ['Informations générales', 'Temps & couverts', 'Classification', 'Ingrédients', 'Préparation', 'Infos complémentaires', 'Déclinaisons & alternatives']

test.describe('formulaire de recette', () => {
  test('modification : mêmes sections dans le même ordre, barre d\'actions collante', async ({ page }) => {
    await page.goto('/')
    await listeChargee(page)
    const fiche = await page.locator('a[href^="/recettes/"]:not([href="/recettes/nouvelle"])').first().getAttribute('href')
    await page.goto(`${fiche}/modifier`)
    await expect(page.getByRole('heading', { level: 1, name: 'Modifier la recette' })).toBeVisible()
    const titres = await page.locator('form h2').allInnerTexts()
    expect(titres.map((t) => t.trim())).toEqual(SECTIONS)
    await expect(page.getByLabel(/^Titre/)).toBeVisible()
    // La barre reste visible après défilement
    await page.mouse.wheel(0, 2500)
    await expect(page.getByRole('button', { name: 'Mettre à jour' })).toBeInViewport()
    await expect(page.getByRole('button', { name: 'Annuler' })).toBeInViewport()
  })

  test('création : titre « Nouvelle recette » et bouton « Créer la recette » (sans enregistrer)', async ({ page }) => {
    await page.goto('/recettes/nouvelle')
    await expect(page.getByRole('heading', { level: 1, name: 'Nouvelle recette' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Créer la recette' })).toBeVisible()
    await expect(page.getByRole('link', { name: /retour/i })).toBeVisible()
  })

  test('annuler revient en arrière sans rien enregistrer', async ({ page }) => {
    await page.goto('/')
    await listeChargee(page)
    const fiche = await page.locator('a[href^="/recettes/"]:not([href="/recettes/nouvelle"])').first().getAttribute('href')
    await page.goto(fiche!)
    await page.getByRole('link', { name: 'Modifier' }).first().click()
    await page.getByRole('button', { name: 'Annuler' }).click()
    await expect(page).toHaveURL(new RegExp(`${fiche}$`))
  })
})
