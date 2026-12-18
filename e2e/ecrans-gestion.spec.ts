import { test, expect } from './fixtures'
import { session } from './session'

test.use({ storageState: session('admin') })

// Lecture seule : on ouvre des dialogues pour les annuler, on ne crée / modifie / supprime rien.
test.describe('Tips', () => {
  test('en-tête, recherche, cartes et dialogue de création (annulé)', async ({ page }) => {
    await page.goto('/tips')
    await expect(page.getByRole('heading', { level: 1, name: 'Tips' })).toBeVisible()
    await expect(page.getByPlaceholder('Rechercher un tip…')).toBeVisible()
    await expect(page.locator('main h3').first()).toBeVisible()
    await page.getByRole('button', { name: 'Nouveau tip' }).click()
    await expect(page.getByRole('heading', { name: 'Nouveau tip' })).toBeVisible()
    await page.getByRole('button', { name: 'Annuler' }).click()
    await expect(page.getByRole('heading', { name: 'Nouveau tip' })).toBeHidden()
  })
  test('ouvrir un tip affiche Modifier et Supprimer', async ({ page }) => {
    await page.goto('/tips')
    await page.locator('main h3').first().click()
    await expect(page.getByRole('button', { name: 'Modifier' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Supprimer' })).toBeVisible()
    await page.keyboard.press('Escape')
  })
})

test.describe('Ingrédients', () => {
  test('en-tête, compteur, filtre Tous / Non utilisés, liste', async ({ page }) => {
    await page.goto('/ingredients')
    await expect(page.getByRole('heading', { level: 1, name: 'Ingrédients' })).toBeVisible()
    await expect(page.getByPlaceholder('Rechercher un ingrédient…')).toBeVisible()
    await expect(page.getByText(/\d+ ingrédients?/).first()).toBeVisible()
    await expect(page.getByRole('button', { name: 'Tous', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await page.getByRole('button', { name: /^Non utilisés/ }).click()
    await expect(page.getByRole('button', { name: /^Non utilisés/ })).toHaveAttribute('aria-pressed', 'true')
  })
  test('la recherche filtre la liste', async ({ page }) => {
    await page.goto('/ingredients')
    await page.getByPlaceholder('Rechercher un ingrédient…').fill('zzzzqqqq-introuvable')
    await expect(page.getByText('Aucun ingrédient trouvé.')).toBeVisible()
  })
})

test.describe('Accès invités', () => {
  test('en-tête, bouton Nouvel accès, cartes avec code et boutons', async ({ page }) => {
    await page.goto('/acces')
    await expect(page.getByRole('heading', { level: 1, name: 'Accès invités' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Nouvel accès' })).toBeVisible()
    await expect(page.locator('li code').first()).toBeVisible()
    await page.getByRole('button', { name: 'Nouvel accès' }).click()
    await expect(page.getByLabel('Nom de la personne ou du groupe')).toBeVisible()
    await page.keyboard.press('Escape')
  })
})

test.describe('Import / Export', () => {
  test('en-tête, export, workflow, zone JSON, bouton désactivé tant que vide', async ({ page }) => {
    await page.goto('/import')
    await expect(page.getByRole('heading', { level: 1, name: 'Import / Export' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Exporter la BDD' })).toBeVisible()
    await expect(page.getByRole('heading', { name: /Workflow d.import/ })).toBeVisible()
    await expect(page.getByLabel('JSON retourné par Claude')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Importer les recettes' })).toBeDisabled()
    await page.getByRole('button', { name: /Voir le prompt/ }).click()
    await expect(page.getByRole('button', { name: 'Copier le prompt' })).toBeVisible()
  })
})

test.describe('Paramétrage', () => {
  test('trois blocs de listes', async ({ page }) => {
    await page.goto('/parametrage')
    await expect(page.getByRole('heading', { level: 1, name: 'Paramétrage' })).toBeVisible()
    for (const titre of ['Allergènes', 'Types de plat', 'Contraintes alimentaires']) {
      await expect(page.getByRole('heading', { level: 2, name: titre })).toBeVisible()
    }
  })
  test('palette de couleurs des types de plat (si la migration SQL est appliquée) : une seule ouverte à la fois', async ({ page }) => {
    await page.goto('/parametrage')
    await expect(page.getByRole('heading', { level: 2, name: 'Types de plat' })).toBeVisible()
    const pastilles = page.getByRole('button', { name: /^Couleur de « / })
    await page.waitForTimeout(800)
    test.skip((await pastilles.count()) === 0, 'colonne « couleur » absente : migration SQL pas encore lancée')
    await pastilles.nth(0).click()
    await expect(page.getByTestId('palette-couleurs')).toHaveCount(1)
    await expect(page.getByTestId('palette-couleurs').getByRole('button')).toHaveCount(20)
    await pastilles.nth(1).click()
    await expect(page.getByTestId('palette-couleurs')).toHaveCount(1) // l'autre s'est refermée
    await pastilles.nth(1).click()
    await expect(page.getByTestId('palette-couleurs')).toHaveCount(0)
  })
})
