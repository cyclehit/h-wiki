import { games, gameIds } from '../data/games'

const siteUrl = 'https://cyclehit.github.io/h-wiki'

export function getSeoPage(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/'

  if (path === '/') {
    return {
      title: 'H Wiki – Zone Nova and Sin Phantom Tier Lists',
      description: 'Explore character and remembrance tier lists for Zone Nova and Sin Phantom.',
      url: `${siteUrl}/`,
      gameId: undefined,
      type: 'home',
    }
  }

  const gameId = gameIds.find((id) => path === `/${id}/tier-list` || path === `/${id}/characters`)
  if (!gameId) return undefined

  const name = games[gameId].name
  if (path === `/${gameId}/characters`) {
    return {
      title: `${name} Characters – Character Database | H Wiki`,
      description: `Browse ${name} characters and compare their roles, elements, rarities and factions.`,
      url: `${siteUrl}/${gameId}/characters/`,
      gameId,
      type: 'characters',
    }
  }

  return {
    title: `${name} Tier List – PvE, PvP and Remembrances | H Wiki`,
    description: `Explore the ${name} tier list, with character rankings by role for PvE and PvP and remembrance rankings.`,
    url: `${siteUrl}/${gameId}/tier-list/`,
    gameId,
    type: 'tier-list',
  }
}
