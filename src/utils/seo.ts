import { games, gameIds } from '../data/games'

const siteUrl = 'https://cyclehit.github.io/h-wiki'
const siteImage = `${siteUrl}/favicon.png`

export function getSeoPage(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/'

  if (path === '/') {
    return {
      title: 'H Wiki - Zone Nova and Sin Phantom Wiki',
      description: 'Explore character and remembrance tier lists and guides for Zone Nova and Sin Phantom. Regularly updated with the latest meta.',
      url: `${siteUrl}/`,
      gameId: undefined,
      type: 'home',
    }
  }

  const gameId = gameIds.find((id) => path === `/${id}/tier-list` || path === `/${id}/characters` || path.startsWith(`/${id}/characters/`))
  if (!gameId) return undefined

  const name = games[gameId].name
  const characterId = path.match(/^\/[^/]+\/characters\/([^/]+)$/)?.[1]
  if (characterId) {
    const character = games[gameId].characters.find((item) => item.id === characterId)
    if (!character) return undefined

    return {
      title: `${character.name} - ${name} Character | H Wiki`,
      description: `Explore ${character.name} in ${name}: ${character.rarity} ${character.element} ${character.role} from ${character.faction}. Includes character guides and a tier list.`,
      url: `${siteUrl}/${gameId}/characters/${encodeURIComponent(character.id)}/`,
      gameId,
      type: 'character',
      character,
    }
  }

  if (path !== `/${gameId}/characters` && path !== `/${gameId}/tier-list`) return undefined

  if (path === `/${gameId}/characters`) {
    return {
      title: `${name} - Character Database | H Wiki`,
      description: `Browse ${name} characters and compare their roles, elements, rarities and factions. Includes characters guides and a tier list.`,
      url: `${siteUrl}/${gameId}/characters/`,
      gameId,
      type: 'characters',
    }
  }

  return {
    title: `${name} - Tier List - PvE, PvP and Remembrances | H Wiki`,
    description: `Explore the ${name} tier list, with character rankings by role for PvE and PvP and remembrance rankings, always updated. Includes characters guides.`,
    url: `${siteUrl}/${gameId}/tier-list/`,
    gameId,
    type: 'tier-list',
  }
}

export function getSeoMetaTags(page: NonNullable<ReturnType<typeof getSeoPage>>) {
  return [
    { attribute: 'property', key: 'og:site_name', content: 'H Wiki' },
    { attribute: 'property', key: 'og:type', content: 'website' },
    { attribute: 'property', key: 'og:title', content: page.title },
    { attribute: 'property', key: 'og:description', content: page.description },
    { attribute: 'property', key: 'og:url', content: page.url },
    { attribute: 'property', key: 'og:image', content: siteImage },
    { attribute: 'name', key: 'twitter:card', content: 'summary' },
    { attribute: 'name', key: 'twitter:title', content: page.title },
    { attribute: 'name', key: 'twitter:description', content: page.description },
    { attribute: 'name', key: 'twitter:image', content: siteImage },
  ] as const
}

export function getSeoStructuredData(page: NonNullable<ReturnType<typeof getSeoPage>>) {
  if (page.type === 'home') {
    return { '@context': 'https://schema.org', '@type': 'WebSite', name: 'H Wiki', url: page.url }
  }
  if (page.type === 'characters' && page.gameId) {
    return {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: `${games[page.gameId].name} Characters`,
      itemListElement: games[page.gameId].characters.map((character, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: character.name,
        url: `${page.url}${encodeURIComponent(character.id)}/`,
      })),
    }
  }
  return undefined
}
