import { test, expect } from './fixtures'

// Sans session : la page de connexion est la seule accessible.
test.describe('connexion', () => {
  test('une page protégée renvoie vers la connexion', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL(/\/login$/)
  })

  test('un mauvais code affiche le message d\'erreur', async ({ page }) => {
    // Réponse simulée : on évite de multiplier les vraies tentatives (limite de 5 échecs / 15 min).
    await page.route('**/api/login', (route) =>
      route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'Mot de passe ou code incorrect' }) })
    )
    await page.goto('/login')
    await page.getByLabel(/code d.accès|mot de passe/i).fill('MAUVAIS-CODE')
    await page.getByRole('button', { name: /entrer/i }).click()
    await expect(page.getByText(/incorrect/i)).toBeVisible()
    await expect(page).toHaveURL(/\/login$/)
  })

  test('le bouton œil affiche puis masque la saisie', async ({ page }) => {
    await page.goto('/login')
    const champ = page.getByLabel(/code d.accès|mot de passe/i)
    await champ.fill('ABCD-1234')
    await expect(champ).toHaveAttribute('type', 'password')
    await page.locator('form button[type="button"]').click()
    await expect(champ).toHaveAttribute('type', 'text')
  })
  test('nouvel écran : titre, libellé, champ XXXX-XXXX, sans navigation ni anciennes explications', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByRole('heading', { level: 1, name: 'Carnet de recettes' })).toBeVisible()
    await expect(page.getByText('Les recettes de Léah')).toBeVisible()
    await expect(page.getByLabel(/code d.accès/i)).toHaveAttribute('placeholder', 'XXXX-XXXX')
    await expect(page.getByRole('navigation')).toHaveCount(0)
    await expect(page.getByText(/Léah vous l.a envoyé/)).toHaveCount(0)
    await expect(page.getByText(/Vous êtes Léah/)).toHaveCount(0)
  })

  test('erreur : message en rouge sous le champ, champ marqué invalide', async ({ page }) => {
    await page.route('**/api/login', (route) =>
      route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'Mot de passe ou code incorrect' }) })
    )
    await page.goto('/login')
    await page.getByLabel(/code d.accès/i).fill('FAUX-0000')
    await page.getByRole('button', { name: /entrer/i }).click()
    await expect(page.locator('#erreur-connexion')).toContainText(/incorrect/i)
    await expect(page.getByLabel(/code d.accès/i)).toHaveAttribute('aria-invalid', 'true')
  })
})
