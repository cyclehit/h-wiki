import { Link } from 'react-router-dom'
import { ArrowRight, GitPullRequest } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const base = import.meta.env.BASE_URL

export default function Home() {
  const { t } = useTranslation()
  return (
    <div className="page home-page">
      <header className="hero-home">
        <span className="eyebrow">{t('home.eyebrow')}</span>
        <h1>{t('home.title')}</h1>
        <p>{t('home.subtitle')}</p>
      </header>
      <section className="game-grid">
        <Link className="game-card zone-card" to="/zone-nova">
          <img className="game-logo" src={`${base}zone-nova/game/ZoneNova_ICON_EN.png`} alt={t('games.zoneNova')} />
          <div>
            <h2>{t('games.zoneNova')}</h2>
            <p>{t('home.gameDescription')}</p>
          </div>
          <ArrowRight className="card-arrow" size={22} />
        </Link>
      </section>
      <Link className="contribute-card" to="/contribute">
        <div className="contribute-icon"><GitPullRequest size={24} /></div>
        <div>
          <h2>{t('home.contributeTitle')}</h2>
          <p>{t('home.contributeText')}</p>
        </div>
        <ArrowRight size={20} />
      </Link>
    </div>
  )
}
