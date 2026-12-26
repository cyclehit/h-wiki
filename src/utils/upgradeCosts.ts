import type { Character, CharacterUpgradeData, MaterialAmount } from '../types'

export interface UpgradeRange {
  from: number
  to: number
}

export function calculateUpgradeCosts(
  character: Character,
  data: CharacterUpgradeData,
  levelRange: UpgradeRange,
  talentRanges: Record<string, UpgradeRange>,
  includePassiveTree: boolean,
) {
  const stages = data.ascensionGroups[String(character.upgradeCost.ascensionGroup)]
  if (!stages) throw new Error(`Missing ascension group: ${character.upgradeCost.ascensionGroup}`)

  let experience = 0
  let currency = 0
  const materials = {
    ascension: new Map<number, number>(),
    talents: new Map<number, number>(),
  }
  const addMaterials = (group: Map<number, number>, items: MaterialAmount[]) => {
    for (const item of items) group.set(item.id, (group.get(item.id) ?? 0) + item.quantity)
  }

  for (const cost of data.levels) {
    if (cost.level > Math.floor(levelRange.from / 2) && cost.level <= Math.floor(levelRange.to / 2)) {
      experience += cost.experience
      currency += cost.currency
    }
  }
  for (const stage of stages) {
    // Even values represent a level; the next odd value represents its ascended cap.
    const ascended = stage.requiredLevel * 2 + 1
    if (ascended > levelRange.from && ascended <= levelRange.to) {
      currency += stage.currency
      addMaterials(materials.ascension, stage.materials)
    }
  }
  for (const [key, talent] of Object.entries(character.talents)) {
    const range = talentRanges[key] ?? { from: 1, to: 1 }
    for (const cost of talent.upgradeCosts ?? []) {
      if (cost.level > range.from && cost.level <= range.to) {
        currency += cost.currency
        addMaterials(materials.talents, cost.materials)
      }
    }
  }
  if (includePassiveTree) {
    for (const node of character.passiveTree) {
      currency += node.gold
      addMaterials(materials.talents, node.materials)
    }
  }
  return { experience, currency, materials }
}
