import { Link } from 'react-router-dom'
import { ArrowRight, GitPullRequest } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { games, gameIds } from '../data/games'

const base = import.meta.env.BASE_URL

export default function Home() {
  const { t } = useTranslation()
  return (
    <div className="page home-page">
      <header className="hero-home">
        <span className="eyebrow">{t('home.eyebrow')}</span>
        <h1>{t('brand')}</h1>
        <p>{t('home.subtitle')}</p>
      </header>
      <section className="game-grid">
        {gameIds.map((gameId) => {
          const game = games[gameId]
          return (
            <Link className={`game-card ${game.id}-card`} to={`/${game.id}`} key={game.id}>
              {game.logo
                ? <img className="game-logo" src={`${base}${game.id}/${game.logo}`} alt={t(game.translationKey)} />
                : <div className="game-wordmark">{game.name}</div>}
              <div>
                <h2>{t(game.translationKey)}</h2>
                <p>{t('home.gameDescription')}</p>
              </div>
              <ArrowRight className="card-arrow" size={22} />
            </Link>
          )
        })}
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
