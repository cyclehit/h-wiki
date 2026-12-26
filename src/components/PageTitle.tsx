import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { gameIds, games } from '../data/games'

interface PageTitleProps {
  ageAccepted: boolean
}

const staticPageTitles: Record<string, string> = {
  '/contribute': 'nav.contribute',
}

export default function PageTitle({ ageAccepted }: PageTitleProps) {
  const location = useLocation()
  const { t, i18n } = useTranslation()

  useEffect(() => {
    if (!ageAccepted) {
      document.title = `${t('ageGate.title')} - ${t('brand')}`
      return
    }

    let pageTitle = t('brand')
    const pathname = location.pathname.replace(/\/+$/, '') || '/'

    const staticTitleKey = Object.entries(staticPageTitles)
      .find(([route]) => route === pathname)?.[1]

    if (staticTitleKey) {
      pageTitle = t(staticTitleKey)
    } else {
      const routeMatch = pathname.match(/^\/([^/]+)(?:\/([^/]+))?(?:\/([^/]+))?/)
      const gameId = gameIds.find((id) => id === routeMatch?.[1])
      const game = gameId ? games[gameId] : undefined
      if (game && routeMatch?.[2] === undefined) {
        pageTitle = t(game.translationKey)
      } else if (game && routeMatch?.[2]) {
        const pageKeys: Record<string, string> = {
          'tier-list': 'nav.tier',
          characters: 'nav.characters',
          remembrances: 'nav.remembrances',
          guides: 'nav.beginner',
          tools: routeMatch[3] === 'tier-list-maker' ? 'nav.tierListMaker' : routeMatch[3] === 'timers' ? 'nav.timers' : 'nav.teamBuilding',
        }
        pageTitle = t(pageKeys[routeMatch[2]] ?? game.translationKey)
      }
      const characterId = game && routeMatch?.[2] === 'characters' ? routeMatch?.[3] : undefined
      const remembranceId = game && routeMatch?.[2] === 'remembrances' ? routeMatch?.[3] : undefined
      const character = characterId
        ? game?.characters.find((item) => item.id === decodeURIComponent(characterId))
        : undefined
      const remembrance = remembranceId
        ? game?.remembrances.find((item) => item.id === decodeURIComponent(remembranceId))
        : undefined

      if (character?.name) pageTitle = character.name
      else if (remembrance?.name) pageTitle = remembrance.name
    }

    document.title = pathname === '/' || pageTitle === t('brand')
      ? pageTitle
      : `${pageTitle} - ${t('brand')}`
  }, [ageAccepted, i18n.language, location.pathname, t])

  return null
}
