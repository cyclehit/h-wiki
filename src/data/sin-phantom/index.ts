import charactersData from './characters.json'
import remembrancesData from './remembrances.json'
import type { Character, Remembrance, Role, TierList, UpcomingCharacter } from '../../types'

export const characters = charactersData as Character[]
export const remembrances = remembrancesData as Remembrance[]
export const upcomingCharacters: UpcomingCharacter[] = []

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
