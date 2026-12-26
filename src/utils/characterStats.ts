import type { BaseStatValues } from '../types'

export const zoneNovaAdditionalStatLabels = [
  ['Penetration Rate', 'penetrationRate'],
  ['Storm Damage', 'stormDamage'],
  ['Blaze Damage', 'blazeDamage'],
  ['Frost Damage', 'frostDamage'],
  ['Chaos Damage', 'chaosDamage'],
  ['Holy Damage', 'holyDamage'],
  ['Healing Bonus', 'healingBonus'],
] as const

export const sinPhantomAdditionalStatLabels = [
  ['Damage', 'damage'],
  ['Wind Damage', 'windDamage'],
  ['Fire Damage', 'fireDamage'],
  ['Ice Damage', 'iceDamage'],
  ['Light Damage', 'lightDamage'],
  ['Dark Damage', 'darkDamage'],
  ['Healing Bonus', 'healingBonus'],
  ['Skill Attack Type Damage', 'skillAttackTypeDamage'],
  ['Ultimate Attack Type Damage', 'ultimateAttackTypeDamage'],
  ['DOT Attack Type Damage', 'dotAttackTypeDamage'],
  ['Pursue Attack Type Damage', 'pursueAttackTypeDamage'],
] as const

export function getNonzeroStatLabels<K extends keyof BaseStatValues>(
  stats: BaseStatValues,
  labels: ReadonlyArray<readonly [string, K]>,
) {
  return labels.filter(([, key]) => typeof stats[key] === 'number' && stats[key] !== 0)
}
