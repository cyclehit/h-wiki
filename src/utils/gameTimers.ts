import type { GameId } from '../data/games'

const SERVER_OFFSET = 8 * 60 * 60 * 1000
const DAY = 24 * 60 * 60 * 1000
const TOURNAMENT_CYCLE = 28 * DAY
const GUILD_CYCLE = 14 * DAY
const GUILD_DURATION = 3 * DAY - 60 * 60 * 1000

// Reference starts are absolute times, independent of the visitor's time zone.
const TOURNAMENT_START = Date.UTC(2026, 11, 26, 20)
const ALTERNATE_TOURNAMENT_START = Date.UTC(2027, 0, 2, 20)
const STEAM_TOURNAMENT_START = Date.UTC(2027, 0, 9, 20)
const GUILD_START = Date.UTC(2026, 11, 27, 21)
const STEAM_GUILD_START = Date.UTC(2027, 0, 3, 21)

function nextCycleStart(now: number, reference: number, cycle: number) {
  return reference + (Math.floor((now - reference) / cycle) + 1) * cycle
}

function tournament(now: number, reference: number) {
  const next = nextCycleStart(now, reference, TOURNAMENT_CYCLE)
  return { next, ongoing: next - now >= 26 * DAY }
}

function guildBattle(now: number, reference: number) {
  const first = nextCycleStart(now, reference, GUILD_CYCLE)
  const second = nextCycleStart(now, reference + 4 * DAY, GUILD_CYCLE)
  const lastStart = Math.max(first, second) - GUILD_CYCLE
  const end = lastStart + GUILD_DURATION
  return { next: Math.min(first, second), ongoing: now < end }
}

export function getGameEvents(now: number, gameId: GameId) {
  const first = tournament(now, TOURNAMENT_START)
  const alternate = tournament(now, ALTERNATE_TOURNAMENT_START)
  const nutaku = gameId === 'zone-nova' ? first : alternate
  const erolabs = gameId === 'zone-nova' ? alternate : first

  return {
    nutaku,
    erolabs,
    steam: tournament(now, STEAM_TOURNAMENT_START),
    guildBattle: guildBattle(now, GUILD_START),
    steamGuildBattle: guildBattle(now, STEAM_GUILD_START),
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
