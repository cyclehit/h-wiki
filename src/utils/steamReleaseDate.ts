export function formatSteamReleaseDate(value?: string | null): string {
  if (value == null) return '?'
  if (value === 'synced') return ''
  return new Date(value).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
