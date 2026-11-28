import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import characters from '../data/characters.json'
import remembrances from '../data/remembrances.json'
import tierList from '../data/tier-list.json'
import type { Character, Remembrance } from '../types'
import DataImage from '../components/DataImage'

const chars = characters as Character[]
const remems = remembrances as Remembrance[]
type Category = keyof typeof tierList
type Rank = 'UR' | 'S' | 'A' | 'B' | 'C'

export default function TierList() {
  const { t } = useTranslation()
  const [category, setCategory] = useState<Category>('pve')
  const rankings = tierList[category] as Record<string, Record<Rank, string[]>>
  const remembranceMode = category === 'remembrances'

  return (
    <div className="page">
      <span className="eyebrow">{t('common.zoneNova')}</span>
      <h1>{t('game.tier')}</h1>
      <p className="page-intro">{t('common.tierDescription')}</p>
      <div className="tier-tabs" role="tablist" aria-label={t('game.tier')}>
        {(['pve', 'pvp', 'remembrances'] as Category[]).map((item) => (
          <button
            type="button"
            role="tab"
            aria-selected={category === item}
            className={category === item ? 'active' : ''}
            key={item}
            onClick={() => setCategory(item)}
          >
            {t(`common.${item}`)}
          </button>
        ))}
      </div>
      <p className="tier-edit-hint">{t('common.editTierList')}</p>
      <div className="tier-list">
        {Object.entries(rankings).map(([role, ranks]) => (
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
                          <DataImage image={remembrance.image} type="remembrance" alt={remembrance.name} />
                          <span>{remembrance.name}</span>
                        </Link>
                      ) : null
                    }
                    const character = chars.find((item) => item.id === id)
                    return character ? (
                      <Link to={`/zone-nova/characters/${character.id}`} className="tier-character" key={id}>
                        <DataImage image={character.image} type="character" alt={character.name} />
                        <span>{character.name}</span>
                      </Link>
                    ) : null
                  })}
                  {ids.length === 0 && <span className="empty-tier">{t('common.noEntries')}</span>}
                </div>
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}
