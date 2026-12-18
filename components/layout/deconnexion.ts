// Déconnexion : efface la session côté serveur puis retourne à la connexion
export async function deconnecter() {
  await fetch('/api/logout', { method: 'POST' })
  window.location.href = '/login'
}
