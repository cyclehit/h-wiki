const SERVER_OFFSET = 8 * 60 * 60 * 1000
const DAY = 24 * 60 * 60 * 1000
const TOURNAMENT_CYCLE = 28 * DAY
const GUILD_CYCLE = 14 * DAY

// Reference starts are absolute times, independent of the visitor's time zone.
const TOURNAMENT_START = Date.UTC(2026, 11, 26, 20)
const ALTERNATE_TOURNAMENT_START = Date.UTC(2027, 0, 2, 20)
const GUILD_START = Date.UTC(2026, 11, 27, 21)

function nextCycleStart(now: number, reference: number, cycle: number) {
  return reference + (Math.floor((now - reference) / cycle) + 1) * cycle
}

export function getGameEvents(now: number, gameId: GameId) {
  const first = nextCycleStart(now, TOURNAMENT_START, TOURNAMENT_CYCLE)
  const alternate = nextCycleStart(now, ALTERNATE_TOURNAMENT_START, TOURNAMENT_CYCLE)
  const nextGuildSunday = nextCycleStart(now, GUILD_START, GUILD_CYCLE)
  const nextGuildThursday = nextCycleStart(now, GUILD_START + 4 * DAY, GUILD_CYCLE)
  const nutaku = gameId === 'zone-nova' ? first : alternate
  const erolabs = gameId === 'zone-nova' ? alternate : first

  return {
    nutaku: { next: nutaku, ongoing: nutaku - now >= 26 * DAY },
    erolabs: { next: erolabs, ongoing: erolabs - now >= 26 * DAY },
    guildBattle: Math.min(nextGuildSunday, nextGuildThursday),
  }
}

export function getNextResets(now: number) {
  const serverDate = new Date(now + SERVER_OFFSET)
  const year = serverDate.getUTCFullYear()
  const month = serverDate.getUTCMonth()
  const day = serverDate.getUTCDate()
  const serverReset = (y: number, m: number, d: number) => Date.UTC(y, m, d, 4) - SERVER_OFFSET

  let daily = serverReset(year, month, day)
  if (daily <= now) daily = serverReset(year, month, day + 1)

  let weekly = serverReset(year, month, day + (7 - serverDate.getUTCDay()) % 7)
  if (weekly <= now) weekly = serverReset(year, month, day + 7)

  let monthly = serverReset(year, month, 1)
  if (monthly <= now) monthly = serverReset(year, month + 1, 1)

  return { daily, weekly, monthly }
}

export function getCountdown(target: number, now: number) {
  let seconds = Math.max(0, Math.ceil((target - now) / 1000))
  const days = Math.floor(seconds / 86400)
  seconds %= 86400
  const hours = Math.floor(seconds / 3600)
  seconds %= 3600
  const minutes = Math.floor(seconds / 60)
  seconds %= 60
  return { days, hours, minutes, seconds }
}
import type { GameId } from '../data/games'

