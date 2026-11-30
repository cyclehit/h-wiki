import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { characters, remembrances, tierList } from '../data/zone-nova'
import type { Character, Remembrance } from '../types'
import DataImage from '../components/DataImage'

const chars = characters as Character[]
const remems = remembrances as Remembrance[]
type Category = keyof typeof tierList

export default function TierList() {
  const { t } = useTranslation()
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
    <div className="page">
      <span className="eyebrow">{t('common.zoneNova')}</span>
      <h1>{t('game.tier')}</h1>
      <p className="page-intro">{t('common.tierDescription')}</p>
      <div className="tier-tabs" role="tablist" aria-label={t('game.tier')}>
        {(Object.keys(tierList) as Category[]).map((item) => (
          <button
            type="button"
            role="tab"
            aria-selected={category === item}
            className={category === item ? 'active' : ''}
            key={item}
            onClick={() => selectCategory(item)}
          >
            {t(`common.${item}`)}
          </button>
        ))}
      </div>
      <p className="tier-edit-hint">{t('common.editTierList')}</p>
      <div className="tier-list">
        {rankings.map(({ role, ranks }) => (
          <section className="tier-role" key={role}>
            <h2>{role}</h2>
            {Object.entries(ranks).map(([rank, ids]) => (
              <div className="tier-row" key={rank}>
                <div className={`tier-rank rank-${rank.toLowerCase()}`}>{rank}</div>
                <div className="tier-items">
                  {ids.map((id) => {
                    if (remembranceMode) {
                      const remembrance = remems.find((item) => item.id === id)
                      return remembrance ? (
                        <Link to={`/zone-nova/remembrances/${remembrance.id}`} className="tier-character" key={id}>
                          <DataImage image={remembrance.image} type="remembrance" variant="s" alt={remembrance.name} />
                          <span>{remembrance.name}</span>
                        </Link>
                      ) : null
                    }
                    const character = chars.find((item) => item.id === id)
                    return character ? (
                      <Link to={`/zone-nova/characters/${character.id}`} className="tier-character" key={id}>
                        <DataImage image={character.image} type="character" variant="s" alt={character.name} />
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
