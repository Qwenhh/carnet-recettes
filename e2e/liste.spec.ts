import { test, expect, zoneFiltres, fermerFeuille, listeChargee } from './fixtures'
import { session } from './session'

test.use({ storageState: session('admin') })

const recherche = (page: import('@playwright/test').Page) => page.getByPlaceholder(/ingrédient/i)
const demandeRecettes = (page: import('@playwright/test').Page, motif: RegExp) =>
  page.waitForRequest((r) => r.url().includes('/rest/v1/recettes') && motif.test(decodeURIComponent(r.url())))

test.describe('liste des recettes (Léah)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => sessionStorage.clear())
    await page.reload()
    await listeChargee(page)
  })

  test('affiche le titre, des cartes et le bouton Nouvelle recette', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1, name: 'Mes recettes' })).toBeVisible()
    await expect(page.getByRole('link', { name: /nouvelle recette/i })).toBeVisible()
    expect(await page.locator('a[href^="/recettes/"]:not([href="/recettes/nouvelle"])').count()).toBeGreaterThan(0)
  })

  test('la recherche retrouve une recette par son titre', async ({ page }) => {
    const titre = (await page.locator('a[href^="/recettes/"]:not([href="/recettes/nouvelle"])').first().locator('h3').first().innerText()).trim()
    await recherche(page).fill(titre)
    await expect(page.locator('a[href^="/recettes/"]:not([href="/recettes/nouvelle"])').filter({ hasText: titre }).first()).toBeVisible()
    await recherche(page).fill('zzzzqqqq-introuvable')
    await expect(page.getByText('Aucune recette trouvée')).toBeVisible()
  })

  for (const [libelle, motif] of [
    ['Plus ancien', /order=created_at\.asc/],
    ['A → Z', /order=titre\.asc/],
    ['Plus récent', /order=created_at\.desc/],
  ] as const) {
    test(`tri « ${libelle} »`, async ({ page }) => {
      // On part d'un autre tri pour forcer une nouvelle requête
      const select = page.locator('select').first()
      const autre = libelle === 'Plus ancien' ? 'A → Z' : 'Plus ancien'
      await select.selectOption({ label: autre })
      await listeChargee(page)
      const demande = demandeRecettes(page, motif)
      await select.selectOption({ label: libelle })
      await demande
    })
  }

  test('filtre Vérification et bouton de réinitialisation', async ({ page, isMobile }) => {
    let zone = await zoneFiltres(page, !!isMobile)
    let demande = demandeRecettes(page, /verifiee=eq\.true/)
    await zone.getByRole('button', { name: 'Vérifiées', exact: true }).click()
    await demande
    demande = demandeRecettes(page, /verifiee=eq\.false/)
    await zone.getByRole('button', { name: 'Non vérifiées', exact: true }).click()
    await demande
    await fermerFeuille(page, !!isMobile)
    // Réinitialiser (bouton de la barre d'outils, ou du panneau)
    const sansFiltre = page.waitForRequest((r) => r.url().includes('/rest/v1/recettes') && !/verifiee=eq/.test(decodeURIComponent(r.url())))
    zone = await zoneFiltres(page, !!isMobile)
    await zone.getByRole('button', { name: /réinitialiser|tout effacer/i }).first().click()
    await sansFiltre
    await fermerFeuille(page, !!isMobile)
  })

  test('filtre Saison (multi-sélection)', async ({ page, isMobile }) => {
    const zone = await zoneFiltres(page, !!isMobile)
    await zone.getByRole('button', { name: /Printemps/ }).click()
    const demande = demandeRecettes(page, /saisons=ov\.\{.*Hiver.*\}|saisons=ov\.\{.*Été.*\}/)
    await zone.getByRole('button', { name: /Été/ }).click()
    await zone.getByRole('button', { name: /Hiver/ }).click()
    await demande
    await fermerFeuille(page, !!isMobile)
  })

  test('filtre Type de plat : choix multiple', async ({ page, isMobile }) => {
    const zone = await zoneFiltres(page, !!isMobile)
    await zone.getByRole('button', { name: /Tous les types/ }).click()
    const options = page.locator('[cmdk-item]')
    await expect(options.first()).toBeVisible()
    test.skip((await options.count()) < 2, 'moins de deux types de plat en base')
    const demande = demandeRecettes(page, /types_plat=ov\.\{[^}]+,[^}]+\}/)
    await options.nth(0).click()
    await options.nth(1).click()
    await demande
    await page.keyboard.press('Escape')
    await fermerFeuille(page, !!isMobile)
  })

  test('filtres Contraintes et Allergènes à exclure s\'ouvrent', async ({ page, isMobile }) => {
    const zone = await zoneFiltres(page, !!isMobile)
    await zone.getByRole('button', { name: /Aucune contrainte/ }).click()
    await expect(page.getByPlaceholder('Rechercher…')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByPlaceholder('Rechercher…')).toBeHidden() // attend la fin de l'animation de fermeture
    await zone.getByRole('button', { name: /Aucun allergène exclu/ }).click()
    await expect(page.getByPlaceholder('Rechercher…')).toBeVisible()
    await page.keyboard.press('Escape')
    await fermerFeuille(page, !!isMobile)
  })

  test('filtre Nombre de personnes', async ({ page, isMobile }) => {
    const zone = await zoneFiltres(page, !!isMobile)
    const demande = demandeRecettes(page, /nb_personnes=gte\.4/)
    await zone.getByRole('button', { name: /^4[–-]6/ }).click()
    await demande
    await fermerFeuille(page, !!isMobile)
  })

  test('pagination : page suivante puis première page', async ({ page }) => {
    const suivant = page.getByRole('button', { name: /suivant/i })
    test.skip(!(await suivant.isVisible().catch(() => false)), 'une seule page de recettes')
    const demande = demandeRecettes(page, /offset=20|range/i).catch(() => null)
    await suivant.click()
    await expect(page.locator('input[type="number"]')).toHaveValue('2')
    await demande
    await page.getByRole('button', { name: 'Première page' }).click()
    await expect(page.locator('input[type="number"]')).toHaveValue('1')
  })

  test('le retour depuis une fiche restaure recherche et tri', async ({ page }) => {
    const titre = (await page.locator('a[href^="/recettes/"]:not([href="/recettes/nouvelle"])').first().locator('h3').first().innerText()).trim()
    const mot = titre.split(/\s+/)[0]
    await page.waitForTimeout(800) // l'app n'enregistre l'état qu'après 500 ms (comme un vrai utilisateur)
    await recherche(page).fill(mot)
    await page.locator('select').first().selectOption({ label: 'A → Z' })
    const carte = page.locator('a[href^="/recettes/"]:not([href="/recettes/nouvelle"])').first()
    await expect(carte).toBeVisible()
    await carte.click()
    await expect(page).toHaveURL(/\/recettes\/[0-9a-f-]{36}$/)
    await page.goBack()
    await expect(recherche(page)).toHaveValue(mot)
    await expect(page.locator('select').first()).toHaveValue('alpha')
  })
})
