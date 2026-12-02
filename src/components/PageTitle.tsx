import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { characters, remembrances } from '../data/zone-nova'

interface PageTitleProps {
  ageAccepted: boolean
}

const staticPageTitles: Record<string, string> = {
  '/contribute': 'nav.contribute',
  '/zone-nova': 'games.zoneNova',
  '/zone-nova/guides/beginner': 'nav.beginner',
  '/zone-nova/tier-list': 'nav.tier',
  '/zone-nova/characters': 'nav.characters',
  '/zone-nova/remembrances': 'nav.remembrances',
  '/zone-nova/tools/team-building': 'nav.teamBuilding',
  '/zone-nova/tools/tier-list-maker': 'nav.tierListMaker',
}

export default function PageTitle({ ageAccepted }: PageTitleProps) {
  const location = useLocation()
  const { t, i18n } = useTranslation()

  useEffect(() => {
    if (!ageAccepted) {
      document.title = `${t('ageGate.title')} - ${t('brand')}`
      return
    }

    let pageTitle: string
    const pathname = location.pathname.replace(/\/+$/, '') || '/'

    const staticTitleKey = Object.entries(staticPageTitles)
      .find(([route]) => route === pathname)?.[1]

    if (staticTitleKey) {
      pageTitle = t(staticTitleKey)
    } else {
      const characterId = pathname.match(/^\/zone-nova\/characters\/([^/]+)$/)?.[1]
      const remembranceId = pathname.match(/^\/zone-nova\/remembrances\/([^/]+)$/)?.[1]
      const character = characterId
        ? characters.find((item) => item.id === decodeURIComponent(characterId))
        : undefined
      const remembrance = remembranceId
        ? remembrances.find((item) => item.id === decodeURIComponent(remembranceId))
        : undefined

      pageTitle = character?.name ?? remembrance?.name ?? t('brand')
    }

    document.title = pathname === '/' || pageTitle === t('brand')
      ? pageTitle
      : `${pageTitle} - ${t('brand')}`
  }, [ageAccepted, i18n.language, location.pathname, t])

  return null
}
