import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BookOpen, Compass, Swords, Trophy } from 'lucide-react'
import type { Character, Remembrance } from '../types'
import DataImage from '../components/DataImage'
import { useGame } from '../hooks/useGame'
import RoleIcon from '../components/RoleIcon'
import type { TierCategory } from '../types'

type Category = TierCategory
const categoryIcons = { pvp: Swords, pve: Compass, remembrances: BookOpen }

export default function TierList() {
  const { t } = useTranslation()
  const game = useGame()
  const chars = game.characters as Character[]
  const remems = game.remembrances as Remembrance[]
  const tierList = game.tierList
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedCategory = (
    searchParams.get('tab') ??
    searchParams.get('category') ??
    searchParams.get('mode')
  )?.toLowerCase()
  const category: Category = requestedCategory && requestedCategory in tierList
    ? requestedCategory as Category
    : 'pvp'
  const rankings = tierList[category]
  const remembranceMode = category === 'remembrances'

  const selectCategory = (nextCategory: Category) => {
    setSearchParams({ tab: nextCategory })
  }

  return (
    <div className="page rankings-page">
      <header className="tier-page-heading">
        <div>
          <span className="eyebrow">{t(game.translationKey)}</span>
          <h1>{t('game.tier')}</h1>
          <p className="page-intro">{t('common.tierDescription')}</p>
        </div>
        <span className="tier-page-emblem" aria-hidden="true"><Trophy size={30} /></span>
      </header>
      <div className="tier-tabs" role="tablist" aria-label={t('game.tier')}>
        {(Object.keys(tierList) as Category[]).map((item) => {
          const Icon = categoryIcons[item]
          return (
            <button
              type="button"
              role="tab"
              aria-selected={category === item}
              className={category === item ? 'active' : ''}
              key={item}
              onClick={() => selectCategory(item)}
            >
              <Icon size={16} aria-hidden="true" />
              {t(`common.${item}`)}
            </button>
          )
        })}
      </div>
      <div className="tier-list">
        {rankings.map(({ role, ranks }) => (
          <section className="tier-role" key={role}>
            <h2 className="tier-role-title">
              <RoleIcon role={role} />
              {role}
            </h2>
            {Object.entries(ranks).map(([rank, ids]) => (
              <div className={`tier-row${ids.length === 0 ? ' is-empty' : ''}`} key={rank}>
                <div className={`tier-rank rank-${rank.toLowerCase()}`}><span>{rank}</span></div>
                <div className="tier-items">
                  {ids.length === 0 && <span className="tier-empty">{t('tierList.emptyRank')}</span>}
                  {ids.map((id) => {
                    if (remembranceMode) {
                      const remembrance = remems.find((item) => item.id === id)
                      return remembrance ? (
                        <Link to={`/${game.id}/remembrances/${remembrance.id}`} className="tier-character" title={remembrance.name} key={id}>
                          <DataImage image={remembrance.image} type="remembrance" variant="s" alt="" />
                          <span>{remembrance.name}</span>
                        </Link>
                      ) : null
                    }
                    const character = chars.find((item) => item.id === id)
                    return character ? (
                      <Link to={`/${game.id}/characters/${character.id}`} className="tier-character" title={character.name} key={id}>
                        <DataImage image={character.image} type="character" variant="s" alt="" />
                        <span>{character.name}</span>
                      </Link>
                    ) : null
                  })}
                </div>
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}
