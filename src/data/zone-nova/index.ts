import type { Character, Remembrance, Role, UpcomingCharacter } from '../../types'

type TierRank = 'UR' | 'S' | 'A' | 'B' | 'C'
type TierCategory = 'pve' | 'pvp' | 'remembrances'
export type TierList = Record<
  TierCategory,
  { role: Role; ranks: Record<TierRank, string[]> }[]
>

const rootData = import.meta.glob('./*.json', { eager: true, import: 'default' })
const localData = import.meta.env.DEV
  ? import.meta.glob('./local/*.json', { eager: true, import: 'default' })
  : {}

function loadData<T>(filename: string): T {
  const rootPath = `./${filename}`
  const localPath = `./local/${filename}`
  const data = rootData[rootPath] ?? localData[localPath]

  if (data === undefined) {
    throw new Error(`Zone Nova data file not found: ${filename}`)
  }

  return data as T
}

export const characters = loadData<Character[]>('characters.json')
export const remembrances = loadData<Remembrance[]>('remembrances.json')
export const upcomingCharacters = loadData<UpcomingCharacter[]>('upcoming-characters.json')
export const tierList = loadData<TierList>('tier-list.json')
