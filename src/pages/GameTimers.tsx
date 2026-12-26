import { useEffect, useState } from 'react'
import { CalendarDays, Clock3, Globe2, Hourglass, RotateCw, Shield, Trophy, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useGame } from '../hooks/useGame'
import { getCountdown, getGameEvents, getNextResets } from '../utils/gameTimers'
import './GameTimers.css'

const dateOptions: Intl.DateTimeFormatOptions = {
  weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
}

interface TimerCardProps {
  title: string
  schedule: string
  icon: LucideIcon
  target: number
  now: number
  nextLabel: string
  ongoing?: boolean
  formatter: Intl.DateTimeFormat
}

function TimerCard({ title, schedule, icon: Icon, target, now, nextLabel, ongoing, formatter }: TimerCardProps) {
  const { t } = useTranslation()
  const countdown = getCountdown(target, now)
  return (
    <section className="timer-card">
      <div className="timer-card-heading">
        <span className="timer-icon"><Icon size={20} /></span>
        <div><h2>{title}</h2><p>{schedule}</p>{ongoing && <span className="timer-ongoing">{t('timers.ongoing')}</span>}</div>
      </div>
      <div className="timer-countdown-label">{t('timers.remaining')}</div>
      <div className="timer-countdown">
        {(['days', 'hours', 'minutes', 'seconds'] as const).map((unit) => (
          <div className="timer-unit" key={unit}><strong>{String(countdown[unit]).padStart(2, '0')}</strong><span>{t(`timers.${unit}`)}</span></div>
        ))}
      </div>
      <div className="timer-next">
        <span>{nextLabel}</span>
        <time dateTime={new Date(target).toISOString()}>{formatter.format(target)}</time>
      </div>
    </section>
  )
}

export default function GameTimers() {
  const { t, i18n } = useTranslation()
  const game = useGame()
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const update = () => setNow(Date.now())
    const interval = window.setInterval(update, 1000)
    document.addEventListener('visibilitychange', update)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  const resets = getNextResets(now)
  const events = getGameEvents(now, game.id)
  const localFormatter = new Intl.DateTimeFormat(i18n.language, dateOptions)
  const cards = [
    { key: 'daily', icon: RotateCw },
    { key: 'weekly', icon: CalendarDays },
    { key: 'monthly', icon: Hourglass },
  ] as const

  return (
    <div className="page timers-page">
      <header className="tier-page-heading">
        <div>
          <span className="eyebrow">{t(game.translationKey)}</span>
          <h1>{t('timers.title')}</h1>
          <p className="page-intro">{t('timers.subtitle')}</p>
        </div>
        <span className="tier-page-emblem" aria-hidden="true"><Clock3 size={30} /></span>
      </header>

      <p className="maker-cache-note timers-local-time">
        <Globe2 size={15} aria-hidden="true" /><span>{t('timers.localTime')}:</span>
        <time dateTime={new Date(now).toISOString()}>{localFormatter.format(now)}</time>
      </p>

      <section className="team-workspace timers-workspace" aria-label={t('timers.schedule')}>
        <span className="eyebrow">{t('timers.schedule')}</span>
        <div className="timers-grid">
          {cards.map(({ key, icon: Icon }) => {
            return (
              <TimerCard key={key} title={t(`timers.${key}`)} schedule={t(`timers.${key}Schedule`)} icon={Icon}
                target={resets[key]} now={now} nextLabel={t('timers.nextReset')} formatter={localFormatter} />
            )
          })}
        </div>
      </section>
      {game.id === 'zone-nova' && (
        <section className="team-workspace timers-workspace" aria-label={t('timers.guildBattle')}>
          <span className="eyebrow">{t('timers.guildBattle')}</span>
          <div className="timers-grid">
            {(['erolabs', 'nutaku', 'steam'] as const).map((platform) => {
              const guild = platform === 'steam' ? events.steamGuildBattle : events.guildBattle
              return (
                <TimerCard key={platform} title={t(`timers.${platform}Guild`)} schedule={t('timers.guildSchedule')} icon={Shield}
                  target={guild.next} ongoing={guild.ongoing} now={now} nextLabel={t('timers.nextStart')} formatter={localFormatter} />
              )
            })}
          </div>
        </section>
      )}
      <section className="team-workspace timers-workspace" aria-label={t('timers.tournaments')}>
        <span className="eyebrow">{t('timers.tournaments')}</span>
        <div className="timers-grid">
          <TimerCard title={t('timers.erolabsTournament')} schedule={t('timers.tournamentSchedule')} icon={Trophy}
            target={events.erolabs.next} ongoing={events.erolabs.ongoing} now={now} nextLabel={t('timers.nextStart')} formatter={localFormatter} />
          <TimerCard title={t('timers.nutakuTournament')} schedule={t('timers.tournamentSchedule')} icon={Trophy}
            target={events.nutaku.next} ongoing={events.nutaku.ongoing} now={now} nextLabel={t('timers.nextStart')} formatter={localFormatter} />
          {game.id === 'zone-nova' && (
            <TimerCard title={t('timers.steamTournament')} schedule={t('timers.tournamentSchedule')} icon={Trophy}
              target={events.steam.next} ongoing={events.steam.ongoing} now={now} nextLabel={t('timers.nextStart')} formatter={localFormatter} />
          )}
        </div>
      </section>
      <p className="timers-note">{t('timers.timezoneNote')} {t('timers.clockNote')}</p>
    </div>
  )
}
