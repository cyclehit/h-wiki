import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import characters from '../data/characters.json'
import remembrances from '../data/remembrances.json'
import type { Character, Remembrance } from '../types'
import { useTranslation } from 'react-i18next'
import MarkdownPage from '../components/MarkdownPage'

const chars = characters as Character[]
const remems = remembrances as Remembrance[]
const base = import.meta.env.BASE_URL

function talentDescription(levels: Record<string, string>, level: number) {
  const exact = levels[String(level)]
  if (exact) return exact

  const first = levels['1'] ?? ''
  const last = levels['14'] ?? first
  const finalValues = [...last.matchAll(/\d+(?:\.\d+)?/g)].map((match) => Number(match[0]))
  let valueIndex = 0

  return first.replace(/\d+(?:\.\d+)?/g, (value) => {
    const startValue = Number(value)
    const endValue = finalValues[valueIndex]
    valueIndex += 1
    if (endValue === undefined) return value
    const scaled = startValue + (endValue - startValue) * ((level - 1) / 13)
    return Number.isInteger(scaled) ? String(scaled) : scaled.toFixed(1)
  })
}

export default function CharacterDetail() {
  const { id } = useParams()
  const { t } = useTranslation()
  const char = chars.find((item) => item.id === id)
  const [tab, setTab] = useState<'information' | 'guide'>('information')
  const [talentLevel, setTalentLevel] = useState(1)

  if (!char) return <Navigate to="/" replace />
  const remembrance = remems.find((item) => item.id === char.remembranceId)

  return (
    <div className="page detail-page">
      <Link className="back-link" to="/zone-nova/characters">← {t('common.back')}</Link>
      <header className="character-header">
        <img src={`${base}placeholders/${char.image}.svg`} alt={char.name} />
        <div><span className={`rarity ${char.rarity.toLowerCase()}`}>{char.rarity}</span><h1>{char.name}</h1></div>
      </header>
      <div className="attribute-bar">
        <div><small>{t('common.element')}</small><strong>{char.element}</strong></div>
        <div><small>{t('common.faction')}</small><strong>{char.faction}</strong></div>
        <div><small>{t('common.role')}</small><strong>{char.role}</strong></div>
        <div><small>{t('common.rarity')}</small><strong>{char.rarity}</strong></div>
      </div>
      <div className="tabs">
        <button className={tab === 'information' ? 'active' : ''} onClick={() => setTab('information')}>{t('common.information')}</button>
        <button className={tab === 'guide' ? 'active' : ''} onClick={() => setTab('guide')}>{t('common.guide')}</button>
      </div>
      {tab === 'guide' ? (
        <section className="detail-section guide-empty">
          <p>{t('character.noGuide')}</p>
          <Link className="primary-button" to="/contribute">{t('character.contribute')}</Link>
          <MarkdownPage path={`guides/characters/${char.guide}`} />
        </section>
      ) : (
        <>
          <section className="detail-section">
            <h2>{t('character.baseStats')}</h2>
            <div className="stat-grid">
              {[
                [t('common.hp'), char.baseStats.hp], [t('common.atk'), char.baseStats.atk], [t('common.def'), char.baseStats.def],
                [t('common.energyRecovery'), char.baseStats.energyRecovery], [t('common.critRate'), `${char.baseStats.critRate}%`],
                [t('common.critDamage'), `${char.baseStats.critDamage}%`],
              ].map(([label, value]) => <div className="stat" key={String(label)}><span>{label}</span><strong>{value}</strong></div>)}
            </div>
          </section>
          <section className="detail-section">
            <h2>{t('character.talents')}</h2>
            <div className="talent-level-selector">
              <h3>{t('character.talentLevel')}</h3>
              <div className="level-picker" aria-label={t('character.talentLevel')}>
                {Array.from({ length: 14 }, (_, index) => index + 1).map((level) => (
                  <button
                    type="button"
                    key={level}
                    aria-pressed={talentLevel === level}
                    className={talentLevel === level ? 'active' : ''}
                    onClick={() => setTalentLevel(level)}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
            <div className="talent-list">
              {Object.entries(char.talents).map(([key, talent]) => (
                <article className="talent-item" key={key}>
                  <h3>{talent.name}</h3>
                  <div className="talent-description">
                    <span>{t('common.level')} {talentLevel}</span>
                    <p>{talentDescription(talent.levels, talentLevel)}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
          <section className="detail-section">
            <h2>{t('character.awakenings')}</h2>
            <div className="awakening-list">
              {char.awakenings.map((awakening) => (
                <div key={awakening.level}><span>{awakening.level}</span><p>{awakening.description}</p></div>
              ))}
            </div>
          </section>
          {remembrance && (
            <section className="detail-section">
              <h2>{t('character.remembrance')}</h2>
              <Link className="linked-remembrance" to={`/zone-nova/remembrances/${remembrance.id}`}>
                <img src={`${base}placeholders/${remembrance.image}.svg`} alt={remembrance.name} />
                <div><h3>{remembrance.name}</h3><p>{remembrance.rarity} · {remembrance.role}</p></div>
              </Link>
            </section>
          )}
          <section className="detail-section">
            <h2>{t('common.lore')}</h2>
            <p className="lore">{char.lore}</p>
          </section>
        </>
      )}
    </div>
  )
}
