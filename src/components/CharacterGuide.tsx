import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronRight, Info, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  formatRecommendedStat,
  getCharacterGuideDisplayData,
  getReferenceCalculation,
  type CharacterGuideDisplayData,
} from '../data/zone-nova/guideData'
import type { Character } from '../types'
import DataImage from './DataImage'
import { useGame } from '../hooks/useGame'
import type { Remembrance } from '../types'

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

const talentStatLabels = [
  ['HP', 'hp'],
  ['ATK', 'atk'],
  ['DEF', 'def'],
] as const

const criticalStatLabels = [
  ['Crit Rate', 'critRate'],
  ['Crit Damage', 'critDamage'],
] as const

const statLabels = [
  ...talentStatLabels,
  ['Energy Recovery', 'energyRecovery'],
  ...criticalStatLabels,
] as const

function formatInfoNumber(value: number) {
  return value.toLocaleString(undefined, { maximumFractionDigits: 2 })
}

function formatInfoStat(value: number, key: typeof statLabels[number][1]) {
  const formatted = formatInfoNumber(key === 'energyRecovery' ? value * 100 : value)
  return ['energyRecovery', 'critRate', 'critDamage'].includes(key) ? `${formatted}%` : formatted
}

function formatRuneStat(stat: string, value: number) {
  return `${stat} +${formatInfoNumber(value)}${['HP', 'ATK', 'DEF'].includes(stat) ? '' : '%'}`
}

function isOutsideDialog(dialog: HTMLDialogElement, x: number, y: number) {
  const rect = dialog.getBoundingClientRect()
  return x < rect.left || x > rect.right || y < rect.top || y > rect.bottom
}

function RemembranceRecommendations({
  groups,
}: {
  groups: CharacterGuideDisplayData['remembrances']
}) {
  const game = useGame()
  const recommendations = useMemo(
    () => [...groups.highSynergy, ...groups.other],
    [groups],
  )
  const ids = recommendations.map(({ remembrance }) => remembrance.id).join(',')
  const [result, setResult] = useState<{
    ids: string
    details: Map<string, Remembrance>
    error: Error | null
  }>({ ids, details: new Map(), error: null })

  useEffect(() => {
    let active = true
    Promise.all(recommendations.map(({ remembrance }) => game.loadRemembrance(remembrance.id))).then(
      (details) => {
        if (active) {
          setResult({ ids, details: new Map(details.map((item) => [item.id, item])), error: null })
        }
      },
      (error: unknown) => {
        if (active) {
          setResult({
            ids,
            details: new Map(),
            error: error instanceof Error ? error : new Error(String(error)),
          })
        }
      },
    )
    return () => {
      active = false
    }
  }, [game, ids, recommendations])

  if (recommendations.length === 0) {
    return <p>No Remembrance recommendations available yet.</p>
  }

  const details = result.ids === ids ? result.details : new Map<string, Remembrance>()
  const error = result.ids === ids ? result.error : null

  return (
    <>
      {error && <p role="alert">{error.message}</p>}
      {[groups.highSynergy, groups.other]
        .filter((group) => group.length > 0)
        .map((group) => (
          <div className="remembrance-recommendation-group" key={group[0].remembrance.id}>
            <h4>{group === groups.highSynergy
              ? `High synergy${groups.highSynergyIsFallback ? ' · best available' : ''}`
              : 'Others'}</h4>
            <div className="guide-recommendation-grid">
              {group.map(({ remembrance }) => {
                const detail = details.get(remembrance.id)
                return (
                  <Link
                    className="recommended-remembrance-card"
                    key={remembrance.id}
                    to={`/${game.id}/remembrances/${remembrance.id}`}
                  >
                    <DataImage image={remembrance.image} type="remembrance" alt={remembrance.name} />
                    <div className="recommended-remembrance-content">
                      <h4>{remembrance.name}</h4>
                      <span>{remembrance.rarity} · {remembrance.role}</span>
                      <p>
                        <strong>Lv. 5 passive</strong>
                        {detail?.passive['5'] ?? (error ? 'Unavailable' : 'Loading...')}
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
    </>
  )
}

export default function CharacterGuide({ character, noGuideText, contributeText }: CharacterGuideProps) {
  const { t } = useTranslation()
  const game = useGame()
  const infoDialog = useRef<HTMLDialogElement>(null)
  const backdropPointerDown = useRef(false)
  const infoTitleId = useId()
  const displayData = game.hasGuides ? getCharacterGuideDisplayData(character) : null
  if (!displayData) {
    return (
      <>
        <p>{noGuideText}</p>
        <Link className="primary-button" to="/contribute">{contributeText}</Link>
      </>
    )
  }

  const { guide } = displayData
  const calc = getReferenceCalculation(guide.recommendedStatsCalc)
  const runeGroups = [
    {
      title: displayData.runeSets.highSynergyIsFallback ? 'High synergy · best available' : 'High synergy',
      recommendations: displayData.runeSets.highSynergy,
    },
    { title: 'Others', recommendations: displayData.runeSets.other },
  ]
  const remembranceGroups = [
    {
      title: displayData.remembrances.highSynergyIsFallback ? 'High synergy · best available' : 'High synergy',
      recommendations: displayData.remembrances.highSynergy,
    },
    { title: 'Others', recommendations: displayData.remembrances.other },
  ]

  const openInfoDialog = () => {
    const dialog = infoDialog.current
    if (dialog) {
      dialog.showModal()
      dialog.scrollTop = 0
    }
  }

  return (
    <div className="character-guide">
      <header className="guide-hero">
        <span className="guide-kicker">Recommended build</span>
        <h2>{guide.name}</h2>
        <p>{guide.playstyle}</p>
        <button type="button" className="guide-calculation-trigger" aria-haspopup="dialog" onClick={openInfoDialog}>
          <Info size={20} aria-hidden="true" />
          <span><strong>How are these stats calculated?</strong><small>See assumptions and the reference build</small></span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </header>

        <dialog
          ref={infoDialog}
          className="guide-info-dialog"
          aria-labelledby={infoTitleId}
          onPointerDown={(event) => {
            backdropPointerDown.current = event.target === event.currentTarget &&
              isOutsideDialog(event.currentTarget, event.clientX, event.clientY)
          }}
          onPointerCancel={() => { backdropPointerDown.current = false }}
          onClick={(event) => {
            if (backdropPointerDown.current && event.target === event.currentTarget &&
              isOutsideDialog(event.currentTarget, event.clientX, event.clientY)) {
              event.currentTarget.close()
            }
            backdropPointerDown.current = false
          }}
        >
          <div className="guide-info-heading">
            <div>
              <span className="guide-info-kicker">Build reference</span>
              <h3 id={infoTitleId}>About recommended stats</h3>
            </div>
            <form method="dialog">
              <button type="submit" className="guide-info-close" aria-label="Close dialog"><X size={20} aria-hidden="true" /></button>
            </form>
          </div>
          <p className="guide-info-notice"><strong>AI-generated estimates.</strong> These optimistic values are long-term goals, not minimum requirements.</p>
          <div className="guide-info-content">
            {calc && calc.issues.length > 0 && <p role="status">Some reference details are unavailable: {calc.issues.join(', ')}.</p>}
            <section>
              <h4>What the reference assumes</h4>
              <ul>
                <li>Maximum character level and talents up to level 10.</li>
                <li>A recommended remembrance with its passive at level 1.</li>
                <li>Recommended rune sets: one 4-piece and one 2-piece, or three 2-piece sets.</li>
                <li>Legendary runes with maxed main stats and two different +2 substats per rune.</li>
              </ul>
            </section>
            {calc && (
              <section>
                <h4>Starting stats for the calculation</h4>
                <p>These are the maximum-level character's stats plus the recommended remembrance's base stats. Talents, rune bonuses and passive effects are considered separately.</p>
                <div className="guide-info-base-stats">
                  {talentStatLabels.map(([label, key]) => {
                    const value = calc.base[key]
                    return value === undefined ? null : (
                      <div key={key}><span>{label}</span><strong>{formatInfoStat(value, key)}</strong></div>
                    )
                  })}
                </div>
              </section>
            )}
            {calc && (
              <section>
                <h4>Talent multipliers</h4>
                <p>These are the ratios between the character's stats with and without upgraded talents.</p>
                <div className="guide-info-base-stats">
                  {talentStatLabels.map(([label, key]) => {
                    const value = calc.talentMultipliers[key]
                    return (
                      <div key={key}><span>{label}</span><strong>{value === undefined ? 'Not available' : `×${formatInfoNumber(value)}`}</strong></div>
                    )
                  })}
                </div>
                <p className="guide-info-critical-note">Critical talent bonuses are additive percentage points, not multipliers.</p>
                <div className="guide-info-base-stats">
                  {criticalStatLabels.map(([label, key]) => {
                    const min = character.baseStats?.min?.[key]
                    const max = character.baseStats?.max?.[key]
                    const value = typeof min === 'number' && Number.isFinite(min) && typeof max === 'number' && Number.isFinite(max)
                      ? max - min : undefined
                    return (
                      <div key={key}><span>{label}</span><strong>{value === undefined ? 'Not available' : `${value >= 0 ? '+' : ''}${formatInfoNumber(value)} pp`}</strong></div>
                    )
                  })}
                </div>
              </section>
            )}
            <section>
              <h4>Reading your in-game stats</h4>
              <p>The character screen includes some passive effects but not others, with no clear consistent rule. This also applies to awakenings and remembrance effects, so the displayed stats may differ from this reference.</p>
            </section>
            <section>
              <h4>Beyond the targets</h4>
              <p>Keep your stats balanced as you improve, or prioritize an unmet combo passive threshold. Reaching its maximum effect may require much higher stats.</p>
              <p>Other builds are possible, such as DPS Bors. The guide focuses on a common recommended build, not the only viable one.</p>
            </section>
            {calc ? (
              <details className="guide-info-details">
                <summary>View this character's reference build</summary>
                <div className="guide-info-reference">
                  <p><strong>Remembrance:</strong> {calc.remembrance ?? 'Not available'}</p>
                  <p><strong>Rune sets:</strong> {calc.sets.length > 0 ? calc.sets.join(' + ') : 'Not available'}</p>
                  {calc.substatNote && <p>{calc.substatNote}</p>}
                  <div className="guide-info-runes">
                    {calc.runes.map(({ slot, main, substats }) => (
                      <div key={slot}>
                        <strong>Rune {slot + 1}</strong>
                        <span>Main: {main ? formatRuneStat(main.stat, main.value) : 'Not available'}</span>
                        {substats.map((item, index) => <span key={`${item.stat}-${index}`}>Substat (+{item.upgrades}): {formatRuneStat(item.stat, item.value)}</span>)}
                        {substats.length < 2 && <span>Substats incomplete</span>}
                      </div>
                    ))}
                  </div>
                  <details className="guide-info-notes">
                    <summary>Calculation notes</summary>
                    <p>{calc.notes ?? 'Not available'}</p>
                  </details>
                </div>
              </details>
            ) : <p>No calculation details are available for this guide.</p>}
          </div>
          <form method="dialog">
            <button type="submit">Close</button>
          </form>
        </dialog>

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
        {runeGroups.every((group) => group.recommendations.length === 0) && !calc?.runeSetSelections.length && (
          <p>No rune set recommendations available yet.</p>
        )}
        {calc && calc.runeSetSelections.length > 0 && (
          <div className="rune-recommendation-group rune-primary-recommendation">
            <h4>Signature setup</h4>
            <div className="guide-recommendation-grid">
              {[...calc.runeSetSelections]
                .sort((a, b) => b.pieces - a.pieces)
                .map(({ pieces, runeSet }) => (
                  <article className="recommended-rune-card" key={`${runeSet.id}-${pieces}`}>
                    <span className="recommended-rune-pieces">{pieces}-piece</span>
                    <div className="recommended-rune-heading">
                      <img src={`${import.meta.env.BASE_URL}${game.id}/runes/${runeSet.image}.png`} alt="" />
                      <h4>{runeSet.name}</h4>
                    </div>
                    <ul>
                      {Object.entries(runeSet.bonuses)
                        .filter(([bonusPieces]) => Number(bonusPieces) <= pieces)
                        .map(([bonusPieces, bonus]) => (
                          <li key={bonusPieces}><strong>{bonusPieces}-piece bonus</strong>{bonus}</li>
                        ))}
                    </ul>
                  </article>
                ))}
            </div>
          </div>
        )}
        {runeGroups.filter((group) => group.recommendations.length > 0).map((group) => (
          <div className="rune-recommendation-group" key={group.title}>
            <h4>{group.title}</h4>
            <div className="guide-recommendation-grid">
              {group.recommendations.map(({ runeSet }) => (
                <article className="recommended-rune-card" key={runeSet.id}>
                  <div className="recommended-rune-heading">
                    <img src={`${import.meta.env.BASE_URL}${game.id}/runes/${runeSet.image}.png`} alt="" />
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
        <RemembranceRecommendations groups={{
          highSynergy: remembranceGroups[0].recommendations,
          other: remembranceGroups[1].recommendations,
          highSynergyIsFallback: displayData.remembrances.highSynergyIsFallback,
        }} />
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
