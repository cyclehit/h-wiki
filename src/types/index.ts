export type Rarity = 'R' | 'SR'
export type Element = string
export type Role = string
export type SortDirection = 'asc' | 'desc'

export interface BaseStatValues {
  hp: number
  atk: number
  def: number
  energyRecovery: number
  critRate: number
  critDamage: number
  penetrationRate?: number
  stormDamage?: number
  blazeDamage?: number
  frostDamage?: number
  chaosDamage?: number
  holyDamage?: number
  healingBonus?: number
  damage?: number
  windDamage?: number
  fireDamage?: number
  iceDamage?: number
  lightDamage?: number
  darkDamage?: number
  skillAttackTypeDamage?: number
  ultimateAttackTypeDamage?: number
  dotAttackTypeDamage?: number
  pursueAttackTypeDamage?: number
}

export type RecommendedStats = BaseStatValues

export interface BaseStats {
  min: BaseStatValues
  max: BaseStatValues
}

export interface Talent {
  name: string | null
  levels: Record<string, string>
  cooldown?: number
  energyCost?: number
  upgradeCosts?: UpgradeCost[]
}

export interface MaterialAmount {
  id: number
  quantity: number
}

export interface UpgradeCost {
  level: number
  currency: number
  materials: MaterialAmount[]
}

export interface UpgradeMaterial {
  id: number
  name: string
  image: string
  rarity: number
}

export interface CharacterUpgradeData {
  experienceItems: Array<{ id: number; experience: number }>
  levels: Array<{ level: number; experience: number; currency: number }>
  ascensionGroups: Record<string, Array<{
    rank: number
    requiredLevel: number
    levelCap: number
    currency: number
    materials: MaterialAmount[]
  }>>
}

export interface CharacterListItem {
  id: string
  name: string
  element: Element
  faction: string
  role: Role
  rarity: Rarity
  image: string
  baseStats: {
    min?: BaseStatValues
    max: BaseStatValues
  }
  talents?: Record<string, Pick<Talent, 'levels'>>
  createdAt?: string
  releaseOrder?: number
  isEvent?: boolean
  isAnomalist?: boolean
  expectedSteamReleaseDate?: string | null
}

export interface Character extends CharacterListItem {
  baseStats: BaseStats
  talents: Record<string, Talent>
  awakenings: Array<{ level: number; description: string }>
  remembranceId: string | null
  lore: string
  guide: string
  upgradeMaterials: { level: number[]; rankUp: number[]; talents: number[] }
  upgradeCost: { ascensionGroup: number }
  passiveTree: Array<{ materials: MaterialAmount[]; gold: number }>
}

export interface CharacterGuide {
  characterId: string
  name: string
  generatedAt: string
  version: number
  playstyle: string
  skillPriority: Array<{
    skill: string
    priority: number
    reason: string
  }>
  recommendedStats: RecommendedStats
  recommendedStatsCalc?: unknown
  runeMainStats: Record<string, string[]>
  runeSubStatsPriority: string[]
  investmentNotes: Record<string, string>
}

export interface RemembranceListItem {
  id: string
  name: string
  role: Role
  rarity: Rarity
  image: string
  baseStats: { hp: number; atk: number; def: number }
  createdAt?: string
  releaseOrder?: number
  isEvent?: boolean
  isAnomalist?: boolean
  expectedSteamReleaseDate?: string | null
}

export interface Remembrance extends RemembranceListItem {
  passive: Record<string, string>
  lore: string
}

export interface UpcomingCharacter {
  id: string
  name: string
  filename: string
  createdAt: string
}

export type TierRank = 'UR' | 'S' | 'A' | 'B' | 'C'
export type TierCategory = 'pve' | 'pvp' | 'remembrances'
export type TierList = Record<
  TierCategory,
  { role: Role; ranks: Record<TierRank, string[]> }[]
>
