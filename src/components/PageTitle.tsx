import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { gameIds, games } from '../data/games'
import { getSeoMetaTags, getSeoPage, getSeoStructuredData } from '../utils/seo'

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
    const seoPage = getSeoPage(location.pathname)
    if (seoPage) {
      document.title = seoPage.title
      let description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
      if (!description) {
        description = document.createElement('meta')
        description.name = 'description'
        document.head.append(description)
      }
      description.content = seoPage.description
      let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
      if (!canonical) {
        canonical = document.createElement('link')
        canonical.rel = 'canonical'
        document.head.append(canonical)
      }
      canonical.href = seoPage.url

      for (const { attribute, key, content } of getSeoMetaTags(seoPage)) {
        let meta = document.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
        if (!meta) {
          meta = document.createElement('meta')
          meta.setAttribute(attribute, key)
          document.head.append(meta)
        }
        meta.content = content
      }
      const structuredData = getSeoStructuredData(seoPage)
      let script = document.querySelector<HTMLScriptElement>('script[type="application/ld+json"][data-seo]')
      if (structuredData) {
        if (!script) {
          script = document.createElement('script')
          script.type = 'application/ld+json'
          script.dataset.seo = ''
          document.head.append(script)
        }
        script.textContent = JSON.stringify(structuredData).replaceAll('<', '\\u003c')
      } else {
        script?.remove()
      }
      return
    }

    document.querySelector('meta[name="description"]')?.remove()
    document.querySelector('link[rel="canonical"]')?.remove()
    document.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"], script[type="application/ld+json"][data-seo]').forEach((element) => element.remove())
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
