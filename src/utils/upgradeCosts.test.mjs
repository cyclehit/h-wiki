import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calculateUpgradeCosts } from './upgradeCosts.ts'

for (const game of ['sin-phantom', 'zone-nova']) {
  const read = (file) => JSON.parse(readFileSync(new URL(`../data/${game}/${file}`, import.meta.url)))
  const character = read('characters/3001.json')
  const data = read('upgrade-costs.json').characters
  const ascensionMaterial = character.upgradeMaterials.rankUp[0]
  const talentMaterial = character.talents.ultimate.upgradeCosts[1].materials[0].id
  const emptyMaterials = () => ({ ascension: new Map(), talents: new Map() })

  test(`${game}: ascension at the same level is optional`, () => {
    const before = calculateUpgradeCosts(character, data, { from: 40, to: 40 }, {}, false)
    assert.deepEqual(before, { experience: 0, currency: 0, materials: emptyMaterials() })
    const ascension = calculateUpgradeCosts(character, data, { from: 40, to: 41 }, {}, false)
    assert.deepEqual(ascension, { experience: 0, currency: 3200, materials: { ...emptyMaterials(), ascension: new Map([[ascensionMaterial, 8]]) } })
    const nextLevel = calculateUpgradeCosts(character, data, { from: 41, to: 42 }, {}, false)
    assert.deepEqual(nextLevel, { experience: 16580, currency: 1658, materials: emptyMaterials() })
  }, false)

  test(`${game}: costs combine selected talents and skip unchanged ranges`, () => {
    const result = calculateUpgradeCosts(character, data, { from: 2, to: 2 }, {
      ultimate: { from: 1, to: 3 },
      auto: { from: 1, to: 3 },
      basic: { from: 3, to: 3 },
    })
    assert.equal(result.currency, 12000)
    assert.equal(result.experience, 0)
    assert.equal(result.materials.talents.get(talentMaterial), 4)
  })

  test(`${game}: passive tree costs are optional and combined with talents`, () => {
    const ranges = { ultimate: { from: 1, to: 10 } }
    const without = calculateUpgradeCosts(character, data, { from: 2, to: 2 }, ranges, false)
    const withTree = calculateUpgradeCosts(character, data, { from: 2, to: 2 }, ranges, true)
    const expectedGold = game === 'sin-phantom' ? 870000 : 642000
    const expectedMaterial = game === 'sin-phantom' ? 79 : 48
    assert.equal(withTree.currency - without.currency, expectedGold)
    assert.equal(withTree.materials.talents.get(107301), (without.materials.talents.get(107301) ?? 0) + expectedMaterial)
    const sharedItem = 107402
    const passiveQuantity = game === 'sin-phantom' ? 6 : 3
    assert.equal(withTree.materials.talents.get(sharedItem), (without.materials.talents.get(sharedItem) ?? 0) + passiveQuantity)
    assert.deepEqual(withTree.materials.ascension, without.materials.ascension)
  })
}
