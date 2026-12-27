import { lazy, Suspense, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, BookOpen, Info } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import DataImage from '../components/DataImage'
import TierSummary from '../components/TierSummary'
import { useGame } from '../hooks/useGame'
import RoleIcon from '../components/RoleIcon'
import { useDetailData } from '../hooks/useDetailData'
import { getNonzeroStatLabels, sinPhantomAdditionalStatLabels, zoneNovaAdditionalStatLabels } from '../utils/characterStats'

const CharacterGuide = lazy(() => import('../components/CharacterGuide'))
const UpgradeMaterials = lazy(() => import('../components/UpgradeMaterials'))

const talentOrder = ['ultimate', 'auto', 'passive', 'combo', 'basic']

function formatStat(value: number, suffix = '') {
  return `${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}${suffix}`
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
    return String(Number(scaled.toFixed(2)))
  })
}

export default function CharacterDetail() {
  const { id } = useParams()
  const { t } = useTranslation()
  const game = useGame()
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = searchParams.get('tab')?.toLowerCase() === 'guide' ? 'guide' : 'information'
  const [talentLevel, setTalentLevel] = useState(1)
  const characterExists = game.characters.some((item) => item.id === id)
  const { data: char, error, loading } = useDetailData(id, game.loadCharacter)
  const {
    data: remembranceDetail,
    error: remembranceError,
    loading: remembranceLoading,
  } = useDetailData(char?.remembranceId ?? undefined, game.loadRemembrance)

  const selectTab = (nextTab: 'information' | 'guide') => {
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('tab', nextTab)
    setSearchParams(nextParams)
  }

  if (!characterExists) return <Navigate to="/" replace />
  if (loading || !char) {
    return <div className="page detail-page" role={error ? 'alert' : 'status'}>
      {error ? error.message : 'Loading character...'}
    </div>
  }
  const remembrance = game.remembrances.find((item) => item.id === char.remembranceId)

  return (
    <div className="page detail-page character-detail-page">
      <Link className="back-link" to={`/${game.id}/characters`}><ArrowLeft size={15} aria-hidden="true" />{t('common.back')}</Link>
      <header className="character-header">
        <DataImage image={char.image} type="character" alt={char.name} />
        <div className="detail-hero-copy">
          <span className="eyebrow">{t(game.translationKey)}</span>
          <h1>{char.name}</h1>
          <div className="detail-hero-badges">
            <span className={`rarity ${char.rarity.toLowerCase()}`}>{char.rarity}</span>
            {char.isAnomalist && <span className="anomalist-tag">{t('common.anomalist')}</span>}
            {char.isEvent && <span className="event-tag">{t('common.event')}</span>}
          </div>
        </div>
      </header>
      <div className="attribute-bar">
        <div><small>{t('common.element')}</small><strong>{char.element}</strong></div>
        <div><small>{t('common.faction')}</small><strong>{char.faction}</strong></div>
        <div><small>{t('common.role')}</small><strong className="detail-role"><RoleIcon role={char.role} />{char.role}</strong></div>
        <div><small>{t('common.rarity')}</small><strong>{char.rarity}</strong></div>
      </div>
      <TierSummary id={char.id} type="character" />
      <div className="tabs">
        <button type="button" aria-pressed={tab === 'information'} className={tab === 'information' ? 'active' : ''} onClick={() => selectTab('information')}><Info size={16} aria-hidden="true" />{t('common.information')}</button>
        <button type="button" aria-pressed={tab === 'guide'} className={tab === 'guide' ? 'active' : ''} onClick={() => selectTab('guide')}><BookOpen size={16} aria-hidden="true" />{t('common.guide')}</button>
      </div>
      {tab === 'guide' ? (
        <section className="detail-section guide-empty">
          <Suspense fallback={<div role="status">Loading guide...</div>}>
            <CharacterGuide
              key={char.id}
              character={char}
              noGuideText={t('character.noGuide')}
              contributeText={t('character.contribute')}
            />
          </Suspense>
        </section>
      ) : (
        <>
          <section className="detail-section">
            <h2>{t('character.baseStats')}</h2>
            <div className="stat-grid">
              {[
              [t('common.hp'), formatStat(char.baseStats.max.hp)],
              [t('common.atk'), formatStat(char.baseStats.max.atk)],
              [t('common.def'), formatStat(char.baseStats.max.def)],
              [t('common.energyRecovery'), formatStat(char.baseStats.max.energyRecovery, '/s')],
              [t('common.critRate'), formatStat(char.baseStats.max.critRate, '%')],
              [t('common.critDamage'), formatStat(char.baseStats.max.critDamage, '%')],
              ].map(([label, value]) => <div className="stat" key={String(label)}><span>{label}</span><strong>{value}</strong></div>)}
              {getNonzeroStatLabels(
                char.baseStats.max,
                game.id === 'zone-nova' ? zoneNovaAdditionalStatLabels : sinPhantomAdditionalStatLabels,
              ).map(([label, key]) => {
                const value = char.baseStats.max[key]
                return value === undefined ? null : (
                  <div className="stat" key={key}><span>{label}</span><strong>{formatStat(value, '%')}</strong></div>
                )
              })}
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
                    className={[
                      talentLevel === level ? 'active' : '',
                      level >= 11 ? 'high-level' : '',
                    ].filter(Boolean).join(' ')}
                    onClick={() => setTalentLevel(level)}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
            <div className="talent-list">
              {Object.entries(char.talents)
                .sort(([left], [right]) => {
                  const leftIndex = talentOrder.indexOf(left)
                  const rightIndex = talentOrder.indexOf(right)
                  return (leftIndex === -1 ? talentOrder.length : leftIndex) -
                    (rightIndex === -1 ? talentOrder.length : rightIndex)
                })
                .map(([key, talent]) => (
                <article className="talent-item" key={key}>
                  <span className="talent-kind">{t(`character.talentTypes.${key}.label`)}</span>
                  <h3>{talent.name ?? t(`character.talentTypes.${key}.label`)}</h3>
                  {(talent.cooldown !== undefined || talent.energyCost !== undefined) && (
                    <div className="talent-meta">
                      {talent.cooldown !== undefined && <span>{t('character.cooldown')}: {formatStat(talent.cooldown)}</span>}
                      {talent.energyCost !== undefined && <span>{t('character.energyCost')}: {formatStat(talent.energyCost)}</span>}
                    </div>
                  )}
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
              <Link className="linked-remembrance" to={`/${game.id}/remembrances/${remembrance.id}`}>
                <DataImage image={remembrance.image} type="remembrance" alt={remembrance.name} />
                <div>
                  <h3>{remembrance.name}</h3>
                  <p>{remembrance.rarity} · {remembrance.role}</p>
                  {remembranceDetail ? (
                    <p className="linked-remembrance-passive">
                      <strong>{t('remembrance.passive')} · Lv. 5</strong>
                      {remembranceDetail.passive['5']}
                    </p>
                  ) : remembranceError ? (
                    <p role="alert">{remembranceError.message}</p>
                  ) : remembranceLoading && (
                    <p>Loading passive...</p>
                  )}
                </div>
              </Link>
            </section>
          )}
          <Suspense fallback={<section className="detail-section" role="status">{t('upgrade.loading')}</section>}>
            <UpgradeMaterials key={`${game.id}-${char.id}`} character={char} gameId={game.id} />
          </Suspense>
          <section className="detail-section">
            <h2>{t('common.lore')}</h2>
            <p className="lore">{char.lore}</p>
          </section>
        </>
      )}
    </div>
  )
}
