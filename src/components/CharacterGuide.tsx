import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatRecommendedStat, getCharacterGuideDisplayData } from '../data/zone-nova/guideData'
import type { Character } from '../types'
import DataImage from './DataImage'

interface CharacterGuideProps {
  character: Character
  noGuideText: string
  contributeText: string
}

const skillLabels: Record<string, string> = {
  ultimate: 'Ultimate',
  passive: 'Passive',
  auto: 'Auto',
  basic: 'Basic',
  combo: 'Combo',
}

const statLabels = [
  ['HP', 'hp'],
  ['ATK', 'atk'],
  ['DEF', 'def'],
  ['Energy Recovery', 'energyRecovery'],
  ['Crit Rate', 'critRate'],
  ['Crit Damage', 'critDamage'],
] as const

export default function CharacterGuide({ character, noGuideText, contributeText }: CharacterGuideProps) {
  const { t } = useTranslation()
  const displayData = getCharacterGuideDisplayData(character)
  if (!displayData) {
    return (
      <>
        <p>{noGuideText}</p>
        <Link className="primary-button" to="/contribute">{contributeText}</Link>
      </>
    )
  }

  const { guide } = displayData
  const runeGroups = [
    {
      title: displayData.runeSets.highSynergyIsFallback ? 'High synergy · best available' : 'High synergy',
      recommendations: displayData.runeSets.highSynergy,
    },
    { title: 'Other recommendations', recommendations: displayData.runeSets.other },
  ]
  const remembranceGroups = [
    {
      title: displayData.remembrances.highSynergyIsFallback ? 'High synergy · best available' : 'High synergy',
      recommendations: displayData.remembrances.highSynergy,
    },
    { title: 'Other recommendations', recommendations: displayData.remembrances.other },
  ]

  return (
    <div className="character-guide">
      <header className="guide-hero">
        <span className="guide-kicker">Recommended build</span>
        <h2>{guide.name}</h2>
        <p>{guide.playstyle}</p>
      </header>

      <section className="guide-section">
        <div className="guide-section-heading">
          <span>01</span>
          <div>
            <h3>Recommended stats</h3>
            <p>Targets for a finished, balanced build.</p>
          </div>
        </div>
        <div className="guide-stat-grid">
          {statLabels.map(([label, key]) => (
            <div className="guide-stat" key={key}>
              <span>{label}</span>
              <strong>{formatRecommendedStat(guide.recommendedStats[key], key)}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="guide-section">
        <div className="guide-section-heading">
          <span>02</span>
          <div>
            <h3>Recommended rune sets</h3>
            <p>Top rune set synergies for this character.</p>
          </div>
        </div>
        {runeGroups.every((group) => group.recommendations.length === 0) && (
          <p>No rune set recommendations available yet.</p>
        )}
        {runeGroups.filter((group) => group.recommendations.length > 0).map((group) => (
          <div className="rune-recommendation-group" key={group.title}>
            <h4>{group.title}</h4>
            <div className="guide-recommendation-grid">
              {group.recommendations.map(({ runeSet }) => (
                <article className="recommended-rune-card" key={runeSet.id}>
                  <div className="recommended-rune-heading">
                    <img src={`${import.meta.env.BASE_URL}zone-nova/runes/${runeSet.image}.png`} alt="" />
                    <h4>{runeSet.name}</h4>
                  </div>
                  <ul>
                    {Object.entries(runeSet.bonuses).map(([pieces, bonus]) => (
                      <li key={pieces}><strong>{pieces}-piece</strong>{bonus}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="guide-section">
        <div className="guide-section-heading">
          <span>03</span>
          <div>
            <h3>Rune setup</h3>
            <p>Best-in-slot main stats and substat order.</p>
          </div>
        </div>
        <div className="guide-rune-layout">
          <div className="rune-slot-grid">
            {displayData.runeSlots.map(({ slot, stats }) => (
              <article className="rune-slot" key={slot}>
                <span>{slot}</span>
                <div>{stats.map((stat) => <strong key={stat}>{stat}</strong>)}</div>
              </article>
            ))}
          </div>
          <aside className="substat-priority">
            <h4>Substats</h4>
            <ol>
              {displayData.substatPriorities.map((stat, index) => (
                <li key={stat}><span>{index + 1}</span>{stat}</li>
              ))}
            </ol>
          </aside>
        </div>
      </section>

      <section className="guide-section">
        <div className="guide-section-heading">
          <span>04</span>
          <div>
            <h3>Recommended Remembrances</h3>
            <p>Options compatible with this character's role.</p>
          </div>
        </div>
        {remembranceGroups.every((group) => group.recommendations.length === 0) && (
          <p>No Remembrance recommendations available yet.</p>
        )}
        {remembranceGroups.filter((group) => group.recommendations.length > 0).map((group) => (
          <div className="remembrance-recommendation-group" key={group.title}>
            <h4>{group.title}</h4>
            <div className="guide-recommendation-grid">
              {group.recommendations.map(({ remembrance }) => (
                <Link
                  className="recommended-remembrance-card"
                  key={remembrance.id}
                  to={`/zone-nova/remembrances/${remembrance.id}`}
                >
                  <DataImage image={remembrance.image} type="remembrance" alt={remembrance.name} />
                  <div className="recommended-remembrance-content">
                    <h4>{remembrance.name}</h4>
                    <span>{remembrance.rarity} · {remembrance.role}</span>
                    <p><strong>Lv. 5 passive</strong>{remembrance.passive['5']}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="guide-section">
        <div className="guide-section-heading">
          <span>05</span>
          <div>
            <h3>Skill priority</h3>
            <p>Upgrade order based on the character's main role. Select a skill to see its effect.</p>
          </div>
        </div>
        <div className="skill-priority-list">
          {displayData.skillPriorities.map((item) => {
            const talent = character.talents[item.skill]
            return (
              <details className="skill-priority" key={item.skill}>
                <summary>
                  <span className="skill-priority-number">{item.priority}</span>
                  <span className="skill-priority-summary">
                    <strong>{skillLabels[item.skill] ?? item.skill}</strong>
                    <span>{item.reason}</span>
                  </span>
                  <ChevronDown className="skill-priority-chevron" size={18} aria-hidden="true" />
                </summary>
                <div className="skill-priority-effect">
                  {talent?.name && <h4>{talent.name}</h4>}
                  {talent && (talent.cooldown !== undefined || talent.energyCost !== undefined) && (
                    <div className="talent-meta">
                      {talent.cooldown !== undefined && <span>{t('character.cooldown')}: {talent.cooldown}</span>}
                      {talent.energyCost !== undefined && <span>{t('character.energyCost')}: {talent.energyCost}</span>}
                    </div>
                  )}
                  <span>{item.skill === 'combo' ? 'Effect' : `${t('common.level')} 10`}</span>
                  <p>{talent?.levels['10'] || 'Skill description unavailable.'}</p>
                </div>
              </details>
            )
          })}
        </div>
      </section>

      <section className="guide-section">
        <div className="guide-section-heading">
          <span>06</span>
          <div>
            <h3>Awakening value</h3>
            <p>Effects and value of each awakening stage.</p>
          </div>
        </div>
        <div className="awakening-guide-list">
          {displayData.awakenings.map(({ level, rating, description }) => {
            const tone = rating?.toLowerCase().replace(/\s+/g, '-')
            return (
              <div className={`awakening-guide${tone ? ` rating-${tone}` : ''}`} key={level}>
                <span>{level}</span>
                <div>
                  {rating && <strong>{rating}</strong>}
                  <p>{description}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
