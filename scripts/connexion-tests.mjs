// Ouvre Chromium sur la page de connexion de `npm run dev`. Tu t'y connectes toi-même
// (1) avec le mot de passe de Léah, (2) avec le code invité « Test ».
// Les sessions sont enregistrées dans e2e/.sessions/ (jamais versionné). Aucun secret n'est lu ni écrit.
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const base = process.env.E2E_BASE_URL ?? 'http://localhost:3000'
mkdirSync('e2e/.sessions', { recursive: true })

const browser = await chromium.launch({ headless: false })
const context = await browser.newContext()
const page = await context.newPage()

async function etape(titre, fichier, pageAttendue) {
  console.log(`\n→ ${titre}`)
  await page.goto(`${base}/login`)
  await page.waitForURL((u) => u.pathname === pageAttendue, { timeout: 5 * 60_000 })
  await page.waitForLoadState('networkidle')
  await context.storageState({ path: `e2e/.sessions/${fichier}` })
  console.log(`  ✓ session enregistrée (${fichier})`)
}

try {
  await etape('Connecte-toi avec le MOT DE PASSE DE LÉAH dans la fenêtre qui vient de s\'ouvrir.', 'admin.json', '/')
  await context.clearCookies()
  await etape('Connecte-toi maintenant avec le CODE INVITÉ « Test ».', 'invite.json', '/invite')
  console.log('\nTerminé. Tu peux lancer : npm run test:e2e')
} catch (e) {
  console.error('\nConnexion non terminée :', e.message)
  process.exitCode = 1
} finally {
  await browser.close()
}
