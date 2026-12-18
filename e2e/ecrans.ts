// Écrans parcourus par les mesures d'accessibilité et les captures. `id` = première recette de la liste.
export type Ecran = { nom: string; chemin: string | ((id: string) => string); role: 'admin' | 'invite' | 'aucun' }

export const ECRANS: Ecran[] = [
  { nom: 'connexion', chemin: '/login', role: 'aucun' },
  { nom: 'liste', chemin: '/', role: 'admin' },
  { nom: 'fiche', chemin: (id) => `/recettes/${id}`, role: 'admin' },
  { nom: 'formulaire-modifier', chemin: (id) => `/recettes/${id}/modifier`, role: 'admin' },
  { nom: 'formulaire-nouvelle', chemin: '/recettes/nouvelle', role: 'admin' },
  { nom: 'tips', chemin: '/tips', role: 'admin' },
  { nom: 'ingredients', chemin: '/ingredients', role: 'admin' },
  { nom: 'acces', chemin: '/acces', role: 'admin' },
  { nom: 'import', chemin: '/import', role: 'admin' },
  { nom: 'parametrage', chemin: '/parametrage', role: 'admin' },
  { nom: 'invite-liste', chemin: '/invite', role: 'invite' },
  { nom: 'invite-fiche', chemin: (id) => `/recettes/${id}`, role: 'invite' },
]
