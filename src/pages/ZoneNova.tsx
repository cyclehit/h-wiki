import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Database, Wrench } from 'lucide-react'
import characters from '../data/characters.json'
import remembrances from '../data/remembrances.json'
import type { Character, Remembrance } from '../types'
import { useTranslation } from 'react-i18next'
import DataImage from '../components/DataImage'

const chars = characters as Character[]
const remems = remembrances as Remembrance[]
const base = import.meta.env.BASE_URL

export default function ZoneNova() {
  const { t } = useTranslation()
  return (
    <div className="page game-page">
      <header className="game-header">
        <div className="game-logo large"><span>{t('games.nova')}</span><small>{t('games.zone')}</small></div>
      </header>

      <section className="content-section">
        <div className="section-heading"><span>{t('game.updates')}</span><small>{t('game.latestAdditions')}</small></div>
        <h3>{t('game.characters')}</h3>
        <div className="horizontal-list">
          {[...chars].sort((a, b) => b.releaseDate.localeCompare(a.releaseDate)).slice(0, 3).map((char) => (
            <Link className="portrait-card" key={char.id} to={`/zone-nova/characters/${char.id}`}>
              <DataImage image={char.image} type="character" alt={char.name} />
              <div><strong>{char.name}</strong><small>{char.role}</small></div>
            </Link>
          ))}
        </div>
        <h3>{t('game.remembrances')}</h3>
        <div className="horizontal-list">
          {[...remems].sort((a, b) => b.releaseDate.localeCompare(a.releaseDate)).slice(0, 3).map((item) => (
            <Link className="portrait-card remembrance" key={item.id} to={`/zone-nova/remembrances/${item.id}`}>
              <DataImage image={item.image} type="remembrance" alt={item.name} />
              <div><strong>{item.name}</strong><small>{item.role}</small></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="content-section coming">
        <div className="section-heading"><span>{t('game.coming')}</span></div>
        <div className="coming-card">
          <img src={`${base}placeholders/coming-soon.svg`} alt={t('game.upcomingCharacter')} />
          <div><span>{t('game.nextShadow')}</span><h3>{t('game.silva')}</h3><p>{t('game.revealPending')}</p></div>
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading"><span><BookOpen size={18} /> {t('game.guides')}</span></div>
        <div className="action-grid">
          <Link className="action-card" to="/zone-nova/tier-list"><span>{t('game.tier')}</span><ArrowRight size={18} /></Link>
          <Link className="action-card" to="/zone-nova/guides/beginner"><span>{t('game.beginner')}</span><ArrowRight size={18} /></Link>
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading"><span><Database size={18} /> {t('game.database')}</span></div>
        <div className="action-grid">
          <Link className="action-card" to="/zone-nova/characters"><span>{t('game.characters')}</span><ArrowRight size={18} /></Link>
          <Link className="action-card" to="/zone-nova/remembrances"><span>{t('game.remembrances')}</span><ArrowRight size={18} /></Link>
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading"><span><Wrench size={18} /> {t('game.tools')}</span></div>
        <Link className="action-card" to="/zone-nova/tools/team-building"><span>{t('game.team')}</span><ArrowRight size={18} /></Link>
      </section>
    </div>
  )
}
