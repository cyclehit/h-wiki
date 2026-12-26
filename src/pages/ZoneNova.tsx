import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Database, Wrench } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import DataImage from '../components/DataImage'
import UpcomingCharacterImage from '../components/UpcomingCharacterImage'
import { useGame } from '../hooks/useGame'

const base = import.meta.env.BASE_URL

export default function ZoneNova() {
  const { t } = useTranslation()
  const game = useGame()
  const chars = game.characters
  const remems = game.remembrances
  const latestCharacters = [...chars].sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')).slice(0, 3)
  const latestRemembrances = [...remems].sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')).slice(0, 3)

  return (
    <div className="page game-page">
      <header className="game-header">
        {game.logo
          ? <img className="game-logo large" src={`${base}${game.id}/${game.logo}`} alt={t(game.translationKey)} />
          : <h1 className="game-title">{game.name}</h1>}
        <p className="game-description">{t(game.synopsis)}</p>
      </header>

      <section className="content-section">
        <div className="section-heading"><span>{t('game.updates')}</span><small>{t('game.latestAdditions')}</small></div>
        <h3>{t('game.characters')}</h3>
        <div className="horizontal-list">
          {latestCharacters.map((char) => (
            <Link className="portrait-card" key={char.id} to={`/${game.id}/characters/${char.id}`}>
              <DataImage image={char.image} type="character" alt={char.name} />
              <div><strong>{char.name}</strong><small>{char.role}</small></div>
            </Link>
          ))}
        </div>
        <h3>{t('game.remembrances')}</h3>
        <div className="horizontal-list">
          {latestRemembrances.map((item) => (
            <Link className="portrait-card remembrance" key={item.id} to={`/${game.id}/remembrances/${item.id}`}>
              <DataImage image={item.image} type="remembrance" alt={item.name} />
              <div><strong>{item.name}</strong><small>{item.role}</small></div>
            </Link>
          ))}
        </div>
      </section>

      {game.upcomingCharacters.length > 0 && (
        <section className="content-section coming">
          <div className="section-heading"><span>{t('game.coming')}</span></div>
          <div className="upcoming-list">
            {game.upcomingCharacters.map((character) => (
              <div className="coming-card" key={character.id}>
                <UpcomingCharacterImage filename={character.filename} name={character.name} />
                <div><span>{t('game.upcomingCharacter')}</span><h3>{character.name}</h3></div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="content-section">
        <div className="section-heading"><span><BookOpen size={18} /> {t('game.guides')}</span></div>
        <div className="action-grid">
          <Link className="action-card" to={`/${game.id}/tier-list`}><span>{t('game.tier')}</span><ArrowRight size={18} /></Link>
          {game.hasGuides && <Link className="action-card" to={`/${game.id}/guides/beginner`}><span>{t('game.beginner')}</span><ArrowRight size={18} /></Link>}
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading"><span><Database size={18} /> {t('game.database')}</span></div>
        <div className="action-grid">
          <Link className="action-card" to={`/${game.id}/characters`}><span>{t('game.characters')}</span><ArrowRight size={18} /></Link>
          <Link className="action-card" to={`/${game.id}/remembrances`}><span>{t('game.remembrances')}</span><ArrowRight size={18} /></Link>
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading"><span><Wrench size={18} /> {t('game.tools')}</span></div>
        <div className="action-grid">
          <Link className="action-card" to={`/${game.id}/tools/team-building`}><span>{t('game.team')}</span><ArrowRight size={18} /></Link>
          <Link className="action-card" to={`/${game.id}/tools/tier-list-maker`}><span>{t('tierMaker.title')}</span><ArrowRight size={18} /></Link>
          <Link className="action-card" to={`/${game.id}/tools/timers`}><span>{t('nav.timers')}</span><ArrowRight size={18} /></Link>
        </div>
      </section>
    </div>
  )
}
