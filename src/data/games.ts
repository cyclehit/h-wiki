import * as sinPhantom from './sin-phantom'
import * as zoneNova from './zone-nova'
import type { Character, Remembrance, TierList, UpcomingCharacter } from '../types'

export type GameId = 'zone-nova' | 'sin-phantom'

interface GameData {
  id: GameId
  name: string
  translationKey: string
  synopsis: string
  logo?: string
  roleIcons?: Record<string, string>
  hasGuides: boolean
  hasComboPassives: boolean
  hasSteamReleaseDate: boolean
  characters: Character[]
  remembrances: Remembrance[]
  upcomingCharacters: UpcomingCharacter[]
  tierList: TierList
}

export const games: Record<GameId, GameData> = {
  'zone-nova': {
    id: 'zone-nova',
    name: 'Zone Nova',
    translationKey: 'games.zoneNova',
    synopsis: 'game.synopsis',
    logo: 'game/ZoneNova_ICON_EN.png',
    roleIcons: {
      Attacker: 'Class_Attacker.png',
      Destroyer: 'Class_Destroyer.png',
      Disruptor: 'Class_Disruptor.png',
      Healer: 'Class_Healer.png',
      Supporter: 'Class_Supporter.png',
      Tank: 'Class_Tank.png',
      Warrior: 'Class_Warrior.png',
    },
    hasGuides: true,
    hasComboPassives: true,
    hasSteamReleaseDate: true,
    characters: zoneNova.characters,
    remembrances: zoneNova.remembrances,
    upcomingCharacters: zoneNova.upcomingCharacters,
    tierList: zoneNova.tierList,
  },
  'sin-phantom': {
    id: 'sin-phantom',
    name: 'Sin Phantom',
    translationKey: 'games.sinPhantom',
    synopsis: 'game.sinPhantomSynopsis',
    logo: 'game/LOGIN_ICON_NUTAKU_ENG.png',
    roleIcons: {
      Striker: 'CareerIcon_Attacker.png',
      Destroyer: 'CareerIcon_Destroyer.png',
      Disruptor: 'CareerIcon_Disrputor.png',
      Healer: 'CareerIcon_Healer.png',
      Support: 'CareerIcon_Supporter.png',
      Tank: 'CareerIcon_Tank.png',
      Fighter: 'CareerIcon_Warrior.png',
    },
    hasGuides: false,
    hasComboPassives: false,
    hasSteamReleaseDate: false,
    characters: sinPhantom.characters,
    remembrances: sinPhantom.remembrances,
    upcomingCharacters: sinPhantom.upcomingCharacters,
    tierList: sinPhantom.tierList,
  },
}

export const gameIds = Object.keys(games) as GameId[]

export function getGameId(pathname: string): GameId {
  return pathname.startsWith('/sin-phantom') ? 'sin-phantom' : 'zone-nova'
}
