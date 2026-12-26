import { useState } from 'react'
import { ArrowRight, Coins, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import sinCosts from '../data/sin-phantom/upgrade-costs.json'
import sinMaterials from '../data/sin-phantom/upgrade-materials.json'
import zoneCosts from '../data/zone-nova/upgrade-costs.json'
import zoneMaterials from '../data/zone-nova/upgrade-materials.json'
import type { GameId } from '../data/games'
import type { Character, CharacterUpgradeData, UpgradeMaterial } from '../types'
import { calculateUpgradeCosts } from '../utils/upgradeCosts'
import type { UpgradeRange as Range } from '../utils/upgradeCosts'

interface Props {
  character: Character
  gameId: GameId
}

const talentOrder = ['ultimate', 'auto', 'passive', 'basic']

export default function UpgradeMaterials({ character, gameId }: Props) {
  const { t, i18n } = useTranslation()
  const data: CharacterUpgradeData = gameId === 'sin-phantom' ? sinCosts.characters : zoneCosts.characters
  const maxLevel = Math.max(...data.levels.map(({ level }) => level))
  const [levelRange, setLevelRange] = useState<Range>({ from: 2, to: maxLevel * 2 })
  const [talentRanges, setTalentRanges] = useState<Record<string, Range>>(() =>
    Object.fromEntries(Object.entries(character.talents)
      .filter(([, talent]) => talent.upgradeCosts?.length)
      .map(([key, talent]) => [key, { from: 1, to: Math.max(...(talent.upgradeCosts ?? []).map(({ level }) => level)) }]))
  )
  const [includePassiveTree, setIncludePassiveTree] = useState(true)
  const materials: UpgradeMaterial[] = gameId === 'sin-phantom' ? sinMaterials : zoneMaterials
  const catalog = new Map(materials.map((material) => [material.id, material]))
  const stages = data.ascensionGroups[String(character.upgradeCost.ascensionGroup)]

  if (!stages) {
    return <section className="detail-section" role="alert"><h2>{t('upgrade.title')}</h2>{t('upgrade.missingData')}</section>
  }

  const levelOptions = Array.from({ length: maxLevel }, (_, index) => {
    const level = index + 1
    const stage = stages.find(({ requiredLevel }) => requiredLevel === level)
    return [
      { value: level * 2, label: stage ? `${level} / ${level}` : String(level) },
      ...(stage ? [{ value: level * 2 + 1, label: `${level} / ${stage.levelCap}` }] : []),
    ]
  }).flat()
  const talents = Object.entries(character.talents)
    .filter(([, talent]) => talent.upgradeCosts?.length)
    .sort(([a], [b]) => talentOrder.indexOf(a) - talentOrder.indexOf(b))
  const { experience, currency, materials: totals } = calculateUpgradeCosts(character, data, levelRange, talentRanges, includePassiveTree)
  const format = (value: number) => value.toLocaleString(i18n.language)
  const updateRange = (range: Range, field: keyof Range, value: number): Range =>
    field === 'from' ? { from: value, to: Math.max(value, range.to) } : { from: range.from, to: value }

  const rangePicker = (name: string, range: Range, options: Array<{ value: number; label: string }>, onChange: (range: Range) => void) => (
    <div className="upgrade-range">
      <label>
        <span>{t('upgrade.from')}</span>
        <select aria-label={t('upgrade.rangeLabel', { name, direction: t('upgrade.from') })} value={range.from} onChange={(event) => onChange(updateRange(range, 'from', Number(event.target.value)))}>
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
      <ArrowRight size={16} aria-hidden="true" />
      <label>
        <span>{t('upgrade.to')}</span>
        <select aria-label={t('upgrade.rangeLabel', { name, direction: t('upgrade.to') })} value={range.to} onChange={(event) => onChange(updateRange(range, 'to', Number(event.target.value)))}>
          {options.filter((option) => option.value >= range.from).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
    </div>
  )

  return (
    <section className="detail-section upgrade-section">
      <h2>{t('upgrade.title')}</h2>
      <p className="upgrade-intro">{t('upgrade.intro')}</p>
      <div className="upgrade-layout">
        <div className="upgrade-controls">
          <div className="upgrade-control">
            <div><span className="upgrade-kicker">{t('upgrade.character')}</span><h3>{t('upgrade.characterLevel')}</h3></div>
            {rangePicker(t('upgrade.characterLevel'), levelRange, levelOptions, setLevelRange)}
          </div>
          <p className="upgrade-hint">{t('upgrade.ascensionHint')}</p>
          <h3 className="upgrade-subheading">{t('character.talents')}</h3>
          {talents.map(([key, talent]) => {
            const name = talent.name ?? t(`character.talentTypes.${key}.label`)
            const max = Math.max(...(talent.upgradeCosts ?? []).map(({ level }) => level))
            const range = talentRanges[key] ?? { from: 1, to: max }
            const options = Array.from({ length: max }, (_, index) => ({ value: index + 1, label: String(index + 1) }))
            return <div className="upgrade-control" key={key}>
              <div><span className="upgrade-kicker">{t(`character.talentTypes.${key}.label`)}</span><h3>{name}</h3></div>
              {rangePicker(name, range, options, (next) => setTalentRanges((current) => ({ ...current, [key]: next })))}
            </div>
          })}
          <label className="upgrade-control upgrade-toggle">
            <span><strong>{t('upgrade.includePassiveTree')}</strong><small>{t('upgrade.passiveTreeHint')}</small></span>
            <input type="checkbox" role="switch" checked={includePassiveTree} onChange={(event) => setIncludePassiveTree(event.target.checked)} />
          </label>
        </div>
        <div className="upgrade-results" aria-live="polite">
          <div className="upgrade-results-heading"><Sparkles size={17} aria-hidden="true" /><h3>{t('upgrade.total')}</h3></div>
            <div className="upgrade-summary">
              <div><span><Coins size={15} aria-hidden="true" /> {t('upgrade.currency')}</span><strong>{format(currency)}</strong></div>
              {experience > 0 && <div><span>{t('upgrade.experience')}</span><strong>{format(experience)}</strong></div>}
            </div>
            {([
              ['ascension', t('upgrade.ascension')],
              ['talents', t('upgrade.talentsAndPassiveTree')],
            ] as const).map(([key, label]) => <div className="upgrade-material-group" key={key}>
              <h4>{label}</h4>
              {totals[key].size === 0 ? <p className="upgrade-hint">{t('upgrade.noMaterials')}</p> :
                <div className="upgrade-material-grid">
                  {[...totals[key]].map(([id, quantity]) => {
                    const material = catalog.get(id)
                    return material ? <div className="upgrade-material" key={id}>
                      <img src={`${import.meta.env.BASE_URL}${gameId}/upgrade-materials/${material.image}.png`} alt="" loading="lazy" />
                      <span>{material.name}<strong>× {format(quantity)}</strong></span>
                    </div> : <p role="alert" key={id}>{t('upgrade.missingMaterials', { ids: id })}</p>
                  })}
                </div>}
            </div>)}
            {experience > 0 && <>
              <h4>{t('upgrade.experienceItems')}</h4>
              <p className="upgrade-hint">{t('upgrade.experienceHint')}</p>
              <div className="upgrade-material-grid">
                {data.experienceItems.filter(({ id }) => character.upgradeMaterials.level.includes(id)).map((item) => {
                  const material = catalog.get(item.id)
                  return material ? <div className="upgrade-material" key={item.id}>
                    <img src={`${import.meta.env.BASE_URL}${gameId}/upgrade-materials/${material.image}.png`} alt="" loading="lazy" />
                    <span>{material.name}<strong>× {format(Math.ceil(experience / item.experience))}</strong></span>
                  </div> : <p role="alert" key={item.id}>{t('upgrade.missingMaterials', { ids: item.id })}</p>
                })}
              </div>
            </>}
        </div>
      </div>
    </section>
  )
}
