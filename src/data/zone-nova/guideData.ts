import runeData from './runes.json'
import runeGuideData from './guides/runes-guide.json'
import remembranceGuideData from './guides/remembrances-guide.json'
import { remembrances } from './index'
import sinPhantomRuneData from '../sin-phantom/runes.json'
import sinPhantomRuneGuideData from '../sin-phantom/guides/runes-guide.json'
import sinPhantomRemembranceGuideData from '../sin-phantom/guides/remembrances-guide.json'
import { remembrances as sinPhantomRemembrances } from '../sin-phantom'
import { getTalentStats } from './guideStats'
import type { GameId } from '../games'
import type { BaseStatValues, Character, CharacterGuide, RemembranceListItem } from '../../types'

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
const TOTAL_RUNE_RECOMMENDATION_LIMIT = 5
const HIGH_SYNERGY_THRESHOLD = 0.80
const OTHER_RECOMMENDATION_THRESHOLD = 0.65
function createGuideData(
  files: Record<string, unknown>,
  runeSets: RuneSet[],
  runeSetGuides: RuneSetGuideEntry[],
  remembranceGuides: RemembranceGuideEntry[],
  gameRemembrances: RemembranceListItem[],
) {
  return {
    runeSets,
    runeSetGuides,
    remembranceGuides,
    runeSetsById: new Map(runeSets.map((runeSet) => [runeSet.id, runeSet])),
    remembrancesById: new Map(gameRemembrances.map((remembrance) => [remembrance.id, remembrance])),
    characterGuides: new Map<string, CharacterGuide>(
      Object.entries(files).map(([path, data]) => [
        path.match(/\/([^/]+)\.json$/)?.[1] ?? '',
        data as CharacterGuide,
      ]),
    ),
  }
}

const guideData = {
  'zone-nova': createGuideData(
    import.meta.glob('./guides/characters/*.json', { eager: true, import: 'default' }),
    runeData.sets, runeGuideData, remembranceGuideData, remembrances,
  ),
  'sin-phantom': createGuideData(
    import.meta.glob('../sin-phantom/guides/characters/*.json', { eager: true, import: 'default' }),
    sinPhantomRuneData.sets, sinPhantomRuneGuideData, sinPhantomRemembranceGuideData, sinPhantomRemembrances,
  ),
}

export interface RuneSetRecommendation {
  runeSet: RuneSet
  score: number
}

export interface RemembranceRecommendation {
  remembrance: RemembranceListItem
  score: number
}

export interface ReferenceRuneSet {
  pieces: number
  runeSet: RuneSet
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
  totalLimit?: number,
): RecommendationGroups<T> {
  const sorted = [...recommendations].sort((a, b) => b.score - a.score)
  if (sorted.length === 0) {
    return { highSynergy: [], other: [], highSynergyIsFallback: false }
  }

  const qualifying = sorted.filter(({ score }) => score >= HIGH_SYNERGY_THRESHOLD)
  const highSynergy = (qualifying.length > 0
    ? qualifying
    : sorted.filter(({ score }) => score === sorted[0].score)
  ).slice(0, totalLimit ?? HIGH_SYNERGY_LIMIT)
  const remainingSlots = totalLimit === undefined
    ? OTHER_RECOMMENDATION_LIMIT
    : totalLimit - highSynergy.length

  return {
    highSynergy,
    other: sorted
      .filter((recommendation) =>
        recommendation.score >= OTHER_RECOMMENDATION_THRESHOLD && !highSynergy.includes(recommendation),
      )
      .slice(0, remainingSlots),
    highSynergyIsFallback: qualifying.length === 0,
  }
}

function getRuneSetRecommendations(characterId: string, gameId: GameId) {
  const { runeSetGuides, runeSetsById } = guideData[gameId]
  const recommendations = runeSetGuides.flatMap((entry) => {
    const synergy = entry.synergies.find((item) => item.characterId === characterId)
    if (!synergy) return []

    const runeSet = runeSetsById.get(entry.runeSetId)
    if (!runeSet) throw new Error(`Rune set not found: ${entry.runeSetId}`)
    return [{ runeSet, score: synergy.score }]
  })

  return groupRecommendations(recommendations, TOTAL_RUNE_RECOMMENDATION_LIMIT)
}

function getRemembranceRecommendations(character: Character, gameId: GameId) {
  const { remembranceGuides, remembrancesById } = guideData[gameId]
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

export function getCharacterGuideDisplayData(character: Character, gameId: GameId): CharacterGuideDisplayData | null {
  const { characterGuides } = guideData[gameId]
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
    runeSets: getRuneSetRecommendations(character.id, gameId),
    remembrances: getRemembranceRecommendations(character, gameId),
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

export function getReferenceCalculation(value: unknown, gameId: GameId) {
  if (!isRecord(value)) return null

  const { runeSets, runeSetsById } = guideData[gameId]
  const issues: string[] = []
  const base: Partial<BaseStatValues> = {}
  const rawBase = isRecord(value.baseCharacterPlusRemembrance) ? value.baseCharacterPlusRemembrance : {}
  for (const key of ['hp', 'atk', 'def', 'energyRecovery', 'critRate', 'critDamage'] as const) {
    if (isNumber(rawBase[key])) base[key] = rawBase[key]
    else if (['hp', 'atk', 'def'].includes(key) || rawBase[key] !== undefined) issues.push('starting stats')
  }

  const { stats: talentMultipliers, invalid: invalidTalentStats } = getTalentStats(value.talentMultipliers, gameId)
  if (invalidTalentStats) issues.push('talent multipliers')

  const remembrance = isRecord(value.remembrancePassiveNonSituational) && isText(value.remembrancePassiveNonSituational.source)
    ? value.remembrancePassiveNonSituational.source : null
  if (!remembrance) issues.push('remembrance')

  const sets: string[] = []
  const runeSetSelections: ReferenceRuneSet[] = []
  if (Array.isArray(value.runeSetsUsed)) {
    let totalPieces = 0
    for (const set of value.runeSetsUsed) {
      if (!isRecord(set) || !isNumber(set.pieces) || set.pieces <= 0) {
        issues.push('rune sets')
        continue
      }
      totalPieces += set.pieces
      const runeSet = isText(set.setId)
        ? runeSetsById.get(set.setId)
        : isText(set.set) ? runeSets.find((item) => item.name === set.set) : undefined
      const name = isText(set.set) ? set.set : runeSet?.name
      if (name) sets.push(`${set.pieces}-piece ${name}`)
      else issues.push('rune sets')
      if (runeSet) runeSetSelections.push({ pieces: set.pieces, runeSet })
      else issues.push('rune sets')
    }
    if (totalPieces !== 6) issues.push('rune sets')
  } else if (isRecord(value.runeSetBonuses)) {
    for (const [key, pieces] of [['fourPiece', 4], ['twoPiece', 2]] as const) {
      const set = value.runeSetBonuses[key]
      if (isRecord(set) && isText(set.runeSetName)) {
        sets.push(`${pieces}-piece ${set.runeSetName}`)
        const runeSet = runeSets.find((item) => item.name === set.runeSetName)
        if (runeSet) runeSetSelections.push({ pieces, runeSet })
        else issues.push('rune sets')
      } else issues.push('rune sets')
    }
  }
  if (sets.length === 0) issues.push('rune sets')

  const mains = isRecord(value.runeMainsUsed) ? value.runeMainsUsed : {}
  const substats = isRecord(value.runeSubstatsUsed) ? value.runeSubstatsUsed : {}
  const substatSlots: unknown[] = Array.isArray(substats.slots) ? substats.slots : []
  if (!Array.isArray(substats.slots) || substatSlots.some((item) =>
    !isRecord(item) || !Number.isInteger(item.slot) || !isNumber(item.slot) || item.slot < 0 || item.slot > 5 ||
    !isText(item.stat) || !isNumber(item.value) || !isNumber(item.upgrades),
  )) issues.push('rune stats')
  const runes = Array.from({ length: 6 }, (_, slot) => {
    const rawMain = mains[`slot${slot}`]
    const main = isRecord(rawMain) && isText(rawMain.stat) && isNumber(rawMain.value)
      ? { stat: rawMain.stat, value: rawMain.value } : null
    const subs = substatSlots.flatMap((item) =>
      isRecord(item) && item.slot === slot && isText(item.stat) && isNumber(item.value) && isNumber(item.upgrades)
        ? [{ stat: item.stat, value: item.value, upgrades: item.upgrades }]
        : [],
    )
    if (!main || subs.length < 2) issues.push('rune stats')
    return { slot, main, substats: subs }
  })
  const substatNote = isText(substats.note) ? substats.note : null
  const notes = isText(value.notes) ? value.notes : null
  if (!substatNote) issues.push('substat note')
  if (!notes) issues.push('calculation notes')

  return {
    base,
    talentMultipliers,
    remembrance,
    sets,
    runeSetSelections,
    runes,
    substatNote,
    notes,
    issues: [...new Set(issues)],
  }
}
