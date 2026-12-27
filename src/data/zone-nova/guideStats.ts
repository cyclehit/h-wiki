import type { BaseStatValues, RecommendedStats } from '../../types'
import { getNonzeroStatLabels, sinPhantomAdditionalStatLabels, zoneNovaAdditionalStatLabels } from '../../utils/characterStats.ts'
import type { GameId } from '../games'

export const coreStatLabels = [
  ['HP', 'hp'],
  ['ATK', 'atk'],
  ['DEF', 'def'],
] as const

export const additionalStatLabels = zoneNovaAdditionalStatLabels

export const requiredStatLabels = [
  ...coreStatLabels,
  ['Energy Recovery', 'energyRecovery'],
  ['Crit Rate', 'critRate'],
  ['Crit Damage', 'critDamage'],
] as const

export const talentCoreStatLabels = [
  ['HP', 'hpPercent'],
  ['ATK', 'atkPercent'],
  ['DEF', 'defPercent'],
] as const

export function getTalentAdditionalStatLabels(gameId: GameId) {
  return [
    ['Energy Recovery', 'energyRecovery'],
    ['Crit Rate', 'critRate'],
    ['Crit Damage', 'critDamage'],
    ...(gameId === 'sin-phantom' ? sinPhantomAdditionalStatLabels : zoneNovaAdditionalStatLabels),
  ] as const
}

type TalentStatKey = typeof talentCoreStatLabels[number][1] | ReturnType<typeof getTalentAdditionalStatLabels>[number][1]

export function getTalentStats(value: unknown, gameId: GameId) {
  const raw = value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : {}
  const stats: Partial<Record<TalentStatKey, number>> = {}
  let invalid = false
  for (const [, key] of [...talentCoreStatLabels, ...getTalentAdditionalStatLabels(gameId)]) {
    const stat = raw[key]
    if (typeof stat === 'number' && Number.isFinite(stat)) stats[key] = stat
    else if (stat !== undefined || key === 'hpPercent' || key === 'atkPercent' || key === 'defPercent') invalid = true
  }
  return { stats, invalid }
}

export function getAdditionalStatLabels(stats: BaseStatValues) {
  return getNonzeroStatLabels(stats, additionalStatLabels)
}

export function getRecommendedStatLabels(stats: RecommendedStats, gameId: GameId) {
  return [...requiredStatLabels, ...getNonzeroStatLabels(
    stats,
    gameId === 'sin-phantom' ? sinPhantomAdditionalStatLabels : zoneNovaAdditionalStatLabels,
  )]
}

function formatStatNumber(value: number) {
  return value.toLocaleString(undefined, { maximumFractionDigits: 2 })
}

export function formatRecommendedStat(value: number, key: keyof RecommendedStats) {
  if (key === 'energyRecovery') return `${formatStatNumber(value)}/s`
  if (key !== 'hp' && key !== 'atk' && key !== 'def') return `${formatStatNumber(value)}%`
  return formatStatNumber(value)
}

export function formatTalentStat(value: number, key: TalentStatKey) {
  const amount = formatStatNumber(value)
  const unit = key === 'energyRecovery' ? '/s' : '%'
  return `${value >= 0 ? '+' : ''}${amount}${unit}`
}

