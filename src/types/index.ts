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
}

export interface BaseStats {
  min: BaseStatValues
  max: BaseStatValues
}

export interface Talent {
  name: string | null
  levels: Record<string, string>
  cooldown?: number
  energyCost?: number
}

export interface Character {
  id: string
  name: string
  element: Element
  faction: string
  role: Role
  rarity: Rarity
  image: string
  baseStats: BaseStats
  talents: Record<string, Talent>
  awakenings: Array<{ level: number; description: string }>
  remembranceId: string | null
  lore: string
  guide: string
  createdAt?: string
  releaseOrder?: number
  isEvent?: boolean
  isAnomalist?: boolean
  expectedSteamReleaseDate?: string | null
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
  recommendedStats: BaseStatValues
  recommendedStatsCalc?: unknown
  runeMainStats: Record<string, string[]>
  runeSubStatsPriority: string[]
  investmentNotes: Record<string, string>
}

export interface Remembrance {
  id: string
  name: string
  role: Role
  rarity: Rarity
  image: string
  baseStats: { hp: number; atk: number; def: number }
  passive: Record<string, string>
  lore: string
  createdAt?: string
  releaseOrder?: number
  isEvent?: boolean
  isAnomalist?: boolean
  expectedSteamReleaseDate?: string | null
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
