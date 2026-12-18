import { test as base, expect, type Page } from '@playwright/test'

// Chaque test échoue si le navigateur a signalé une erreur dans la console (ou une exception).
// Les ressources bloquées volontairement (réponses 401/403 testées) sont ignorées.
const IGNORE = [/Failed to load resource.*(401|403|404)/i]

export const test = base.extend<{ erreursConsole: string[] }>({
  erreursConsole: [
    async ({ page }, use) => {
      const erreurs: string[] = []
      page.on('console', (m) => {
        if (m.type() === 'error' && !IGNORE.some((r) => r.test(m.text()))) erreurs.push(m.text())
      })
      page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`))
      await use(erreurs)
      expect(erreurs, 'erreurs dans la console du navigateur').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

// Pastille « Filtres » : sur téléphone, le panneau s'ouvre dans une feuille ; sur ordinateur il est dans la page.
export async function zoneFiltres(page: Page, mobile: boolean) {
  if (!mobile) return page
  await page.getByRole('button', { name: /^Filtres/ }).click()
  const feuille = page.locator('[data-slot="sheet-content"]')
  await expect(feuille).toBeVisible()
  return feuille
}

export async function fermerFeuille(page: Page, mobile: boolean) {
  if (!mobile) return
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-slot="sheet-content"]')).toBeHidden()
}

// Attend la fin du chargement de la liste (au moins une carte, ou le message « aucune recette »).
export async function listeChargee(page: Page) {
  await expect(page.locator('a[href^="/recettes/"]:not([href="/recettes/nouvelle"])').first().or(page.getByText('Aucune recette trouvée'))).toBeVisible()
}

// Espace invité : l'accès « Test » doit être actif, sans date d'expiration dépassée.
export async function verifierAccesInvite(page: Page) {
  const rep = await page.request.get('/api/invite/recettes?page=1')
  if (rep.status() === 401) {
    throw new Error("L'accès invité « Test » est désactivé ou expiré (ou sa session a expiré). Réactive-le dans Accès, puis relance npm run test:connexion.")
  }
}
