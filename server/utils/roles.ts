export enum Categoria {
  Utente = 'Utente',
  Amministratore = 'Amministratore', // rimane il valore originale
  SuperAmministratore = 'SuperAmministratore'
}

// Label da mostrare ovunque (es: card, table, badge)
export const categoriaLabels: Record<string, string> = {
  [Categoria.Utente]: 'Utente',
  [Categoria.Amministratore]: 'SuperUtente',
  [Categoria.SuperAmministratore]: 'SuperAmministratore'
}

// Per usare nelle USelect (label visivo + valore reale)
export const categoriaOptions = [
  { label: categoriaLabels[Categoria.Utente], value: Categoria.Utente },
  { label: categoriaLabels[Categoria.Amministratore], value: Categoria.Amministratore },
  { label: categoriaLabels[Categoria.SuperAmministratore], value: Categoria.SuperAmministratore }
]
