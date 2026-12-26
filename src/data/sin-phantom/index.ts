import charactersData from './characters.json'
import remembrancesData from './remembrances.json'
import type {
  Character,
  CharacterListItem,
  Remembrance,
  RemembranceListItem,
  Role,
  TierList,
  UpcomingCharacter,
} from '../../types'

const characterFiles = import.meta.glob('./characters/*.json', { import: 'default' })
const remembranceFiles = import.meta.glob('./remembrances/*.json', { import: 'default' })

async function loadDetail<T>(files: Record<string, () => Promise<unknown>>, directory: string, id: string): Promise<T> {
  const loader = files[`./${directory}/${id}.json`]

  if (!loader) {
    throw new Error(`Sin Phantom ${directory} data file not found: ${id}`)
  }

  return await loader() as T
}

export const characters = charactersData as CharacterListItem[]
export const remembrances = remembrancesData as RemembranceListItem[]
export const upcomingCharacters: UpcomingCharacter[] = []
export const loadCharacter = (id: string) => loadDetail<Character>(characterFiles, 'characters', id)
export const loadRemembrance = (id: string) => loadDetail<Remembrance>(remembranceFiles, 'remembrances', id)

const roles = [...new Set([
  ...characters.map(({ role }) => role),
  ...remembrances.map(({ role }) => role),
])] as Role[]
const emptyRanks = () => ({ UR: [], S: [], A: [], B: [], C: [] })

export const tierList: TierList = {
  pvp: roles.map((role) => ({ role, ranks: emptyRanks() })),
  pve: roles.map((role) => ({ role, ranks: emptyRanks() })),
  remembrances: roles.map((role) => ({ role, ranks: emptyRanks() })),
}
