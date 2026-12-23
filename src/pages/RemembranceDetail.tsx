import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { remembrances } from '../data/zone-nova'
import type { Remembrance } from '../types'
import { useTranslation } from 'react-i18next'
import DataImage from '../components/DataImage'
import TierSummary from '../components/TierSummary'

const rems = remembrances as Remembrance[]

export default function RemembranceDetail() {
  const { id } = useParams()
  const { t } = useTranslation()
  const [level, setLevel] = useState(5)
  const remembrance = rems.find((item) => item.id === id)

  if (!remembrance) return <Navigate to="/" replace />

  return (
    <div className="page detail-page remembrance-detail-page">
      <Link className="back-link" to="/zone-nova/remembrances"><ArrowLeft size={15} aria-hidden="true" />{t('common.back')}</Link>
      <header className="character-header remembrance-header">
        <DataImage image={remembrance.image} type="remembrance" alt={remembrance.name} />
        <div className="detail-hero-copy">
          <span className="eyebrow">{t('common.zoneNova')}</span>
          <h1>{remembrance.name}</h1>
          <div className="detail-hero-badges">
            <span className={`rarity ${remembrance.rarity.toLowerCase()}`}>{remembrance.rarity}</span>
            {remembrance.isEvent && <span className="event-tag">{t('common.event')}</span>}
          </div>
        </div>
      </header>
      <div className="attribute-bar">
        <div><small>{t('remembrance.usableBy')}</small><strong className="detail-role"><img src={`${import.meta.env.BASE_URL}zone-nova/game/roles/Class_${remembrance.role}.png`} alt="" />{remembrance.role}</strong></div>
        <div><small>{t('common.rarity')}</small><strong>{remembrance.rarity}</strong></div>
      </div>
      <TierSummary id={remembrance.id} type="remembrance" />
      <section className="detail-section">
        <h2>{t('remembrance.baseStats')}</h2>
        <div className="stat-grid three">
          <div className="stat"><span>{t('common.hp')}</span><strong>{remembrance.baseStats.hp}</strong></div>
          <div className="stat"><span>{t('common.atk')}</span><strong>{remembrance.baseStats.atk}</strong></div>
          <div className="stat"><span>{t('common.def')}</span><strong>{remembrance.baseStats.def}</strong></div>
        </div>
      </section>
      <section className="detail-section">
        <h2>{t('remembrance.passive')}</h2>
        <div className="level-picker">
          {[1, 2, 3, 4, 5].map((item) => <button type="button" key={item} aria-pressed={level === item} className={level === item ? 'active' : ''} onClick={() => setLevel(item)}>{item}</button>)}
        </div>
        <div className="talent-description"><span>{t('common.level')} {level}</span><p>{remembrance.passive[String(level)]}</p></div>
      </section>
      <section className="detail-section"><h2>{t('common.lore')}</h2><p className="lore">{remembrance.lore}</p></section>
    </div>
  )
}
