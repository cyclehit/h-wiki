import runeData from './runes.json'
import runeGuideData from './guides/runes-guide.json'
import remembranceGuideData from './guides/remembrances-guide.json'
import { remembrances } from './index'
import type { Character, CharacterGuide, Remembrance } from '../../types'

interface RuneSet {
  id: string
  name: string
  image: string
  bonuses: Record<string, string>
}

interface RuneSetGuideEntry {
  runeSetId: string
  synergies: Array<{ characterId: string; score: number }>
}

interface RemembranceGuideEntry {
  remembranceId: string
  synergies: Array<{ characterId: string; score: number }>
}

const HIGH_SYNERGY_LIMIT = 4
const OTHER_RECOMMENDATION_LIMIT = 4
const HIGH_SYNERGY_THRESHOLD = 0.80
const OTHER_RECOMMENDATION_THRESHOLD = 0.65
const characterGuideFiles = import.meta.glob('./guides/characters/*.json', {
  eager: true,
  import: 'default',
})
const runeSets = runeData.sets as RuneSet[]
const runeSetGuides = runeGuideData as RuneSetGuideEntry[]
const remembranceGuides = remembranceGuideData as RemembranceGuideEntry[]
const runeSetsById = new Map(runeSets.map((runeSet) => [runeSet.id, runeSet]))
const remembrancesById = new Map(remembrances.map((remembrance) => [remembrance.id, remembrance]))
const characterGuides = new Map<string, CharacterGuide>(
  Object.entries(characterGuideFiles).map(([path, data]) => [
    path.match(/\/([^/]+)\.json$/)?.[1] ?? '',
    data as CharacterGuide,
  ]),
)

export interface RuneSetRecommendation {
  runeSet: RuneSet
  score: number
}

export interface RemembranceRecommendation {
  remembrance: Remembrance
  score: number
}

interface RecommendationGroups<T> {
  highSynergy: T[]
  other: T[]
  highSynergyIsFallback: boolean
}

export interface CharacterGuideDisplayData {
  guide: CharacterGuide
  skillPriorities: CharacterGuide['skillPriority']
  runeSlots: Array<{ slot: number; stats: string[] }>
  substatPriorities: string[]
  awakenings: Array<{ level: string; rating: string | undefined; description: string }>
  runeSets: RecommendationGroups<RuneSetRecommendation>
  remembrances: RecommendationGroups<RemembranceRecommendation>
}

export function groupRecommendations<T extends { score: number }>(
  recommendations: T[],
): RecommendationGroups<T> {
  const sorted = [...recommendations].sort((a, b) => b.score - a.score)
  if (sorted.length === 0) {
    return { highSynergy: [], other: [], highSynergyIsFallback: false }
  }

  const qualifying = sorted.filter(({ score }) => score >= HIGH_SYNERGY_THRESHOLD)
  const highSynergy = (qualifying.length > 0
    ? qualifying
    : sorted.filter(({ score }) => score === sorted[0].score)
  ).slice(0, HIGH_SYNERGY_LIMIT)

  return {
    highSynergy,
    other: sorted
      .filter((recommendation) =>
        recommendation.score >= OTHER_RECOMMENDATION_THRESHOLD && !highSynergy.includes(recommendation),
      )
      .slice(0, OTHER_RECOMMENDATION_LIMIT),
    highSynergyIsFallback: qualifying.length === 0,
  }
}

function getRuneSetRecommendations(characterId: string) {
  const recommendations = runeSetGuides.flatMap((entry) => {
    const synergy = entry.synergies.find((item) => item.characterId === characterId)
    if (!synergy) return []

    const runeSet = runeSetsById.get(entry.runeSetId)
    if (!runeSet) throw new Error(`Rune set not found: ${entry.runeSetId}`)
    return [{ runeSet, score: synergy.score }]
  })

  return groupRecommendations(recommendations)
}

function getRemembranceRecommendations(character: Character) {
  const recommendations = remembranceGuides.flatMap((entry) => {
    const synergy = entry.synergies.find((item) => item.characterId === character.id)
    if (!synergy) return []

    const remembrance = remembrancesById.get(entry.remembranceId)
    if (!remembrance) throw new Error(`Remembrance not found: ${entry.remembranceId}`)
    if (remembrance.role !== character.role) return []
    return [{ remembrance, score: synergy.score }]
  })

  return groupRecommendations(recommendations)
}

export function getCharacterGuideDisplayData(character: Character): CharacterGuideDisplayData | null {
  const guide = characterGuides.get(character.guide)
  if (!guide) return null

  return {
    guide,
    skillPriorities: [...guide.skillPriority].sort((a, b) => a.priority - b.priority),
    runeSlots: Object.entries(guide.runeMainStats)
      .sort(([a], [b]) => Number(a.replace('slot', '')) - Number(b.replace('slot', '')))
      .map(([slot, stats]) => ({
        slot: Number(slot.replace('slot', '')) + 1,
        stats: stats.slice(0, 4),
      })),
    substatPriorities: guide.runeSubStatsPriority.slice(0, 4),
    awakenings: character.awakenings.map((awakening) => ({
      level: `A${awakening.level}`,
      rating: guide.investmentNotes[`A${awakening.level}`],
      description: awakening.description,
    })),
    runeSets: getRuneSetRecommendations(character.id),
    remembrances: getRemembranceRecommendations(character),
  }
}

export function formatRecommendedStat(value: number, key: string) {
  if (key === 'energyRecovery') return `${value * 100}%`
  if (key === 'critRate' || key === 'critDamage') return `${value}%`
  return value.toLocaleString()
}
