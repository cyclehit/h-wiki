import type { BaseStatValues, RecommendedStats } from '../../types'
import { getNonzeroStatLabels, zoneNovaAdditionalStatLabels } from '../../utils/characterStats.ts'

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

export const talentAdditionalStatLabels = [
  ['Energy Recovery', 'energyRecovery'],
  ['Crit Rate', 'critRate'],
  ['Crit Damage', 'critDamage'],
  ...additionalStatLabels,
] as const

type TalentStatKey = typeof talentCoreStatLabels[number][1] | typeof talentAdditionalStatLabels[number][1]

export function getTalentStats(value: unknown) {
  const raw = value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : {}
  const stats: Partial<Record<TalentStatKey, number>> = {}
  let invalid = false
  for (const [, key] of [...talentCoreStatLabels, ...talentAdditionalStatLabels]) {
    const stat = raw[key]
    if (typeof stat === 'number' && Number.isFinite(stat)) stats[key] = stat
    else if (stat !== undefined || key === 'hpPercent' || key === 'atkPercent' || key === 'defPercent') invalid = true
  }
  return { stats, invalid }
}

export function getAdditionalStatLabels(stats: BaseStatValues) {
  return getNonzeroStatLabels(stats, additionalStatLabels)
}

export function getRecommendedStatLabels(stats: RecommendedStats) {
  return [...requiredStatLabels, ...getAdditionalStatLabels(stats)]
}

export function formatRecommendedStat(value: number, key: keyof RecommendedStats) {
  if (key === 'energyRecovery') return `${value * 100}%`
  if (key !== 'hp' && key !== 'atk' && key !== 'def') return `${value}%`
  return value.toLocaleString()
}

export function formatTalentStat(value: number, key: TalentStatKey) {
  const amount = key === 'energyRecovery' ? value * 100 : value
  return `${amount >= 0 ? '+' : ''}${amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}%`
}

