import { test, expect, listeChargee } from './fixtures'
import { session } from './session'

test.use({ storageState: session('admin') })

async function premieresFiches(page: import('@playwright/test').Page, n = 6): Promise<string[]> {
  await page.goto('/')
  await listeChargee(page)
  const hrefs = await page.locator('a[href^="/recettes/"]:not([href="/recettes/nouvelle"])').evaluateAll((els) => els.map((e) => e.getAttribute('href') as string))
  return [...new Set(hrefs)].filter((h) => /^\/recettes\/[0-9a-f-]{36}$/.test(h)).slice(0, n)
}

test.describe('fiche recette (Léah)', () => {
  test('affiche le titre et les boutons d\'action', async ({ page, isMobile }) => {
    const [fiche] = await premieresFiches(page)
    await page.goto(fiche)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('link', { name: /modifier/i }).first()).toBeVisible()
    // Sur téléphone, les fiches sont dans la feuille « ⋯ » (testée plus bas)
    if (!isMobile) {
      await expect(page.getByText(/fiche technique/i).first()).toBeVisible()
      await expect(page.getByText(/fiche ingrédients/i).first()).toBeVisible()
    }
  })

  test('changer le nombre de personnes recalcule les quantités, puis on revient', async ({ page }) => {
    const fiches = await premieresFiches(page, 12)
    let teste = false
    for (const fiche of fiches) {
      await page.goto(fiche)
      const champ = page.getByLabel('Nombre de personnes')
      if (!(await champ.isVisible().catch(() => false))) continue
      const avant = await page.locator('main li, article li').allInnerTexts()
      const base = await champ.inputValue()
      await page.getByRole('button', { name: 'Une personne de plus' }).click()
      await page.getByRole('button', { name: 'Une personne de plus' }).click()
      await expect(champ).toHaveValue(String(Number(base) + 2))
      await expect(page.getByRole('button', { name: /Revenir à/ })).toBeVisible()
      const apres = await page.locator('main li, article li').allInnerTexts()
      if (JSON.stringify(avant) === JSON.stringify(apres)) continue // recette sans quantité numérique
      await page.getByRole('button', { name: /Revenir à/ }).click()
      await expect(champ).toHaveValue(base)
      expect(await page.locator('main li, article li').allInnerTexts()).toEqual(avant)
      teste = true
      break
    }
    test.skip(!teste, 'aucune des premières recettes n\'a de quantité numérique à ajuster')
  })

  test('aucun bloc vide : chaque rubrique affichée a un contenu', async ({ page }) => {
    for (const fiche of await premieresFiches(page, 6)) {
      await page.goto(fiche)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      for (const rubrique of ['Matériel', 'Conservation', 'Conseils & concept', 'Déclinaisons']) {
        const titre = page.getByText(rubrique, { exact: true })
        if (await titre.count()) {
          const bloc = (await titre.first().locator('xpath=..').innerText()).replace(rubrique, '').trim()
          expect(bloc.length, `${rubrique} vide sur ${fiche}`).toBeGreaterThan(0)
        }
      }
    }
  })
  test('encadré Allergènes : présent seulement si la recette a des allergènes, jamais « sans allergène »', async ({ page, isMobile }) => {
    let vus = 0
    for (const fiche of await premieresFiches(page, 12)) {
      await page.goto(fiche)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const encadre = page.getByTestId('encadre-allergenes')
      if (await encadre.count()) {
        await expect(encadre).toContainText(/^Allergènes : \S/)
        // une seule ligne de texte en minuscules, sans pastilles
        expect(await encadre.locator('li').count()).toBe(0)
        const liste = (await encadre.innerText()).replace(/^Allergènes :\s*/, '')
        expect(liste).toBe(liste.toLowerCase())
        const largeurs = await encadre.evaluate((e) => [e.getBoundingClientRect().width, (e.closest('section') as HTMLElement).getBoundingClientRect().width])
        if (!isMobile && liste.length < 40) expect(largeurs[0]).toBeLessThan(largeurs[1] * 0.8) // largeur du contenu, pas pleine largeur
      }
      await expect(page.getByText(/sans allergène/i)).toHaveCount(0)
      vus++
    }
    expect(vus).toBeGreaterThan(0)
  })

  test('menu « ⋯ » : Dupliquer et Supprimer (sans les exécuter) ; feuille du bas sur téléphone', async ({ page, isMobile }) => {
    const [fiche] = await premieresFiches(page)
    await page.goto(fiche)
    await page.getByRole('button', { name: "Plus d'actions" }).filter({ visible: true }).click()
    if (isMobile) {
      await expect(page.getByRole('link', { name: 'Fiche technique' })).toBeVisible()
      await expect(page.getByRole('link', { name: 'Fiche ingrédients' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Dupliquer' })).toBeVisible()
      await page.getByRole('button', { name: 'Supprimer' }).click()
    } else {
      await expect(page.getByRole('menuitem', { name: 'Dupliquer' })).toBeVisible()
      await page.getByRole('menuitem', { name: 'Supprimer' }).click()
    }
    // La confirmation existante s'affiche ; on annule : rien n'est supprimé
    await expect(page.getByText('Supprimer cette recette ?')).toBeVisible()
    await page.getByRole('button', { name: 'Annuler' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })

  test('téléphone : onglets Ingrédients / Préparation ancrés', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'téléphone seulement')
    const [fiche] = await premieresFiches(page)
    await page.goto(fiche)
    await page.getByRole('link', { name: 'Préparation', exact: true }).click()
    await expect(page).toHaveURL(/#preparation$/)
  })

  test('téléphone : « Ingrédients » ne cache ni le titre ni le réglage des personnes', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'téléphone seulement')
    const [fiche] = await premieresFiches(page)
    await page.goto(fiche)
    await page.getByRole('navigation', { name: 'Sections de la recette' }).getByRole('link', { name: 'Ingrédients' }).click()
    await page.waitForTimeout(800)
    const bas = await page.getByRole('navigation', { name: 'Sections de la recette' }).evaluate((n) => n.getBoundingClientRect().bottom)
    const titre = await page.locator('#ingredients h2').first().evaluate((n) => n.getBoundingClientRect().top)
    expect(titre).toBeGreaterThanOrEqual(bas)
    const champ = page.getByLabel('Nombre de personnes')
    if (await champ.count()) expect(await champ.evaluate((n) => n.getBoundingClientRect().top)).toBeGreaterThanOrEqual(bas)
  })
})
