import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { characters, remembrances } from '../data/zone-nova'
import type { Character, Remembrance } from '../types'
import { useTranslation } from 'react-i18next'
import MarkdownPage from '../components/MarkdownPage'
import DataImage from '../components/DataImage'

const chars = characters as Character[]
const remems = remembrances as Remembrance[]

function formatStatRange(min: number, max: number, suffix = '') {
  return `${min.toLocaleString()}${suffix} - ${max.toLocaleString()}${suffix}`
}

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
        <DataImage image={char.image} type="character" alt={char.name} />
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
              [t('common.hp'), formatStatRange(char.baseStats.min.hp, char.baseStats.max.hp)],
              [t('common.atk'), formatStatRange(char.baseStats.min.atk, char.baseStats.max.atk)],
              [t('common.def'), formatStatRange(char.baseStats.min.def, char.baseStats.max.def)],
              [t('common.energyRecovery'), formatStatRange(char.baseStats.min.energyRecovery, char.baseStats.max.energyRecovery)],
              [t('common.critRate'), formatStatRange(char.baseStats.min.critRate, char.baseStats.max.critRate, '%')],
              [t('common.critDamage'), formatStatRange(char.baseStats.min.critDamage, char.baseStats.max.critDamage, '%')],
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
                <DataImage image={remembrance.image} type="remembrance" alt={remembrance.name} />
                <div>
                  <h3>{remembrance.name}</h3>
                  <p>{remembrance.rarity} · {remembrance.role}</p>
                  <p className="linked-remembrance-passive">
                    <strong>{t('remembrance.passive')} · Lv. 5</strong>
                    {remembrance.passive['5']}
                  </p>
                </div>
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
