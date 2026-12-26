import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { BookOpen, Menu, Sparkles, Users, Wrench, X, HeartHandshake } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useGame } from '../hooks/useGame'
import { gameIds, games } from '../data/games'

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { t } = useTranslation()
  const location = useLocation()
  const game = useGame()
  const inGame = location.pathname.startsWith(`/${game.id}`) && location.pathname !== '/'
  const isHome = location.pathname === '/'

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  const close = () => setOpen(false)

  return (
    <div className="app-shell">
      <button className="mobile-menu" onClick={() => setOpen(true)} aria-label={t('common.openMenu')}><Menu size={22} /></button>
      {open && <button className="sidebar-backdrop" aria-label={t('common.closeMenu')} onClick={close} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-top">
          <NavLink className="brand" to="/" onClick={close}>
            <span className="brand-mark"><Sparkles size={18} /></span>
            <span>{t('brand')}</span>
          </NavLink>
          <button className="close-menu" onClick={close} aria-label={t('common.closeMenu')}><X size={20} /></button>
        </div>
        <nav className="main-nav">
          {isHome && gameIds.map((gameId) => {
            const item = games[gameId]
            return (
              <NavLink to={`/${item.id}`} onClick={close} key={item.id}>
                <Sparkles size={18} />{t(item.translationKey)}
              </NavLink>
            )
          })}
          {inGame && (
            <>
              <NavLink to={`/${game.id}`} onClick={close}><Sparkles size={18} />{t(game.translationKey)}</NavLink>
              <span className="nav-category"><Users size={15} />{t('nav.database')}</span>
              <NavLink to={`/${game.id}/characters`} onClick={close} end><span className="nav-spacer" />{t('nav.characters')}</NavLink>
              <NavLink to={`/${game.id}/remembrances`} onClick={close}><span className="nav-spacer" />{t('nav.remembrances')}</NavLink>
              <span className="nav-category"><BookOpen size={15} />{t('nav.guides')}</span>
              <NavLink to={`/${game.id}/tier-list`} onClick={close}><span className="nav-spacer" />{t('nav.tier')}</NavLink>
              {game.hasGuides && <NavLink to={`/${game.id}/guides/beginner`} onClick={close}><span className="nav-spacer" />{t('nav.beginner')}</NavLink>}
              <span className="nav-category"><Wrench size={15} />{t('nav.tools')}</span>
              <NavLink to={`/${game.id}/tools/team-building`} onClick={close}><span className="nav-spacer" />{t('nav.teamBuilding')}</NavLink>
              <NavLink to={`/${game.id}/tools/tier-list-maker`} onClick={close}><span className="nav-spacer" />{t('nav.tierListMaker')}</NavLink>
              <NavLink to={`/${game.id}/tools/timers`} onClick={close}><span className="nav-spacer" />{t('nav.timers')}</NavLink>
            </>
          )}
          {!inGame && (
            <NavLink to="/contribute" onClick={close}><HeartHandshake size={18} />{t('nav.contribute')}</NavLink>
          )}
        </nav>
      </aside>
      <main className="main-content"><Outlet /></main>
    </div>
  )
}
