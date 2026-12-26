import type {
  Character,
  CharacterListItem,
  Remembrance,
  RemembranceListItem,
  TierList,
  UpcomingCharacter,
} from '../../types'
import charactersData from './characters.json'
import remembrancesData from './remembrances.json'
import upcomingCharactersData from './upcoming-characters.json'
import tierListData from './tier-list.json'

export type { TierList } from '../../types'

const characterFiles = import.meta.glob('./characters/*.json', { import: 'default' })
const remembranceFiles = import.meta.glob('./remembrances/*.json', { import: 'default' })

async function loadDetail<T>(files: Record<string, () => Promise<unknown>>, directory: string, id: string): Promise<T> {
  const loader = files[`./${directory}/${id}.json`]

  if (!loader) {
    throw new Error(`Zone Nova ${directory} data file not found: ${id}`)
  }

  return await loader() as T
}

export const characters = charactersData as CharacterListItem[]
export const remembrances = remembrancesData as RemembranceListItem[]
export const upcomingCharacters = upcomingCharactersData as UpcomingCharacter[]
export const tierList = tierListData as TierList
export const loadCharacter = (id: string) => loadDetail<Character>(characterFiles, 'characters', id)
export const loadRemembrance = (id: string) => loadDetail<Remembrance>(remembranceFiles, 'remembrances', id)
