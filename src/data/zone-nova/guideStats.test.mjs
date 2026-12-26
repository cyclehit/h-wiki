import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  formatRecommendedStat,
  formatTalentStat,
  getAdditionalStatLabels,
  getRecommendedStatLabels,
  getTalentStats,
  talentAdditionalStatLabels,
} from './guideStats.ts'

const guide = JSON.parse(readFileSync(new URL('./guides/characters/3001.json', import.meta.url)))

test('talent stats use the new percentages, including zero and optional bonuses', () => {
  const { stats, invalid } = getTalentStats({
    hpPercent: 59.4, atkPercent: 0, defPercent: 12,
    critRate: 16.8, healingBonus: 18, blazeDamage: 0, energyRecovery: 0.05,
  })

  assert.equal(invalid, false)
  assert.equal(formatTalentStat(stats.hpPercent, 'hpPercent'), '+59.4%')
  assert.equal(formatTalentStat(stats.atkPercent, 'atkPercent'), '+0%')
  assert.equal(formatTalentStat(stats.energyRecovery, 'energyRecovery'), '+5%')
  assert.deepEqual(talentAdditionalStatLabels.filter(([, key]) => stats[key] !== undefined && stats[key] !== 0).map(([, key]) => key), [
    'energyRecovery', 'critRate', 'healingBonus',
  ])
})

test('additional base stats show only nonzero values from the character data', () => {
  const character = JSON.parse(readFileSync(new URL('./characters/4058.json', import.meta.url)))
  assert.deepEqual(getAdditionalStatLabels(character.baseStats.max), [['Holy Damage', 'holyDamage']])
  assert.equal(character.baseStats.max.holyDamage, 8)
  assert.deepEqual(getAdditionalStatLabels(character.baseStats.min), [])
  assert.deepEqual(getAdditionalStatLabels({ ...character.baseStats.min, healingBonus: 12.8 }), [['Healing Bonus', 'healingBonus']])
})

test('missing or invalid required talent stats are reported', () => {
  const { stats, invalid } = getTalentStats({ hpPercent: 0, atkPercent: '20' })
  assert.equal(invalid, true)
  assert.equal(stats.hpPercent, 0)
  assert.equal(stats.atkPercent, undefined)
  assert.equal(stats.defPercent, undefined)
})

test('recommended stats always include core stats and only nonzero additional stats', () => {
  const labels = getRecommendedStatLabels(guide.recommendedStats)
  assert.deepEqual(labels.map(([, key]) => key), [
    'hp', 'atk', 'def', 'energyRecovery', 'critRate', 'critDamage', 'blazeDamage',
  ])
  assert.equal(formatRecommendedStat(guide.recommendedStats.energyRecovery, 'energyRecovery'), '25%')
  assert.equal(formatRecommendedStat(guide.recommendedStats.blazeDamage, 'blazeDamage'), '32%')
  const { stats, invalid } = getTalentStats(guide.recommendedStatsCalc.talentMultipliers)
  assert.equal(invalid, false)
  assert.equal(formatTalentStat(stats.hpPercent, 'hpPercent'), '+59.4%')
  assert.equal(talentAdditionalStatLabels.filter(([, key]) => stats[key] !== undefined && stats[key] !== 0).length, 0)
})
