import AgeWarning from '../pages/AgeWarning'
import { gameIds, games, type GameId } from '../data/games'
import { getSeoPage } from '../utils/seo'
import en from '../i18n/en.json'
import type { TierCategory } from '../types'

interface AgeGateProps {
  pathname: string
  onAccept: () => void
  onDecline: () => void
}

function TierListText({ gameId }: { gameId: GameId }) {
  const game = games[gameId]
  const categories: TierCategory[] = ['pvp', 'pve', 'remembrances']

  return (
    <>
      <h1>{game.name} Tier List</h1>
      <p>{en.common.tierDescription}</p>
      <p>{en.tierList.disclaimer}</p>
      {categories.map((category) => {
        const entries = category === 'remembrances' ? game.remembrances : game.characters
        const names = new Map(entries.map(({ id, name }) => [id, name]))
        return (
          <section key={category}>
            <h2>{en.common[category]}</h2>
            {game.tierList[category].map(({ role, ranks }) => (
              <section key={role}>
                <h3>{role}</h3>
                {Object.entries(ranks).map(([rank, ids]) => {
                  const rankedNames = ids.flatMap((id) => {
                    const name = names.get(id)
                    return name ? [name] : []
                  })
                  return rankedNames.length > 0
                    ? <p key={rank}><strong>{rank}:</strong> {rankedNames.join(', ')}</p>
                    : null
                })}
              </section>
            ))}
          </section>
        )
      })}
    </>
  )
}

function CharactersText({ gameId }: { gameId: GameId }) {
  const game = games[gameId]

  return (
    <>
      <h1>{game.name} Characters</h1>
      <p>{en.database.charactersDescription}</p>
      <ul>
        {game.characters.map((character) => (
          <li key={character.id}>
            <a href={`/h-wiki/${gameId}/characters/${encodeURIComponent(character.id)}/`}>{character.name}</a> – {character.role} · {character.element} · {character.rarity} · {character.faction}
          </li>
        ))}
      </ul>
    </>
  )
}

export default function AgeGate({ pathname, onAccept, onDecline }: AgeGateProps) {
  const page = getSeoPage(pathname)

  return (
    <>
      <main className="age-gate-preview">
        {page?.gameId && page.type === 'tier-list' ? <TierListText gameId={page.gameId} /> : page?.gameId && page.type === 'characters' ? <CharactersText gameId={page.gameId} /> : page?.character ? (
          <>
            <h1>{page.character.name} – {games[page.gameId].name}</h1>
            <p>{page.character.role} · {page.character.element} · {page.character.rarity} · {page.character.faction}</p>
            <a href={`/h-wiki/${page.gameId}/characters/`}>{games[page.gameId].name} Characters</a>
          </>
        ) : (
          <>
            <h1>H Wiki</h1>
            <p>{en.home.subtitle}</p>
          </>
        )}
        <nav aria-label="Wiki pages">
          {gameIds.map((id) => (
            <p key={id}>
              <a href={`/h-wiki/${id}/tier-list/`}>{games[id].name} Tier List</a>
              {' · '}
              <a href={`/h-wiki/${id}/characters/`}>{games[id].name} Characters</a>
            </p>
          ))}
        </nav>
      </main>
      <AgeWarning onAccept={onAccept} onDecline={onDecline} />
    </>
  )
}
