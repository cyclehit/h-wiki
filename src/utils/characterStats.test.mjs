import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getNonzeroStatLabels, sinPhantomAdditionalStatLabels } from './characterStats.ts'

const readCharacter = (id) => JSON.parse(readFileSync(new URL(`../data/sin-phantom/characters/${id}.json`, import.meta.url)))

test('Sin Phantom shows nonzero elemental and attack type stats', () => {
  const stats = readCharacter('3002').baseStats.max
  assert.deepEqual(getNonzeroStatLabels(stats, sinPhantomAdditionalStatLabels).map(([label, key]) => [label, stats[key]]), [
    ['Wind Damage', 12.8],
    ['Skill Attack Type Damage', 12.8],
    ['Ultimate Attack Type Damage', 9.6],
  ])
})

test('Sin Phantom shows healing and hides missing or zero additional stats', () => {
  const character = readCharacter('3001')
  assert.deepEqual(getNonzeroStatLabels(character.baseStats.max, sinPhantomAdditionalStatLabels), [['Healing Bonus', 'healingBonus']])
  assert.deepEqual(getNonzeroStatLabels(character.baseStats.min, sinPhantomAdditionalStatLabels), [])
  assert.deepEqual(getNonzeroStatLabels({}, sinPhantomAdditionalStatLabels), [])
})
