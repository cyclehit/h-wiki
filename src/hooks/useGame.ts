import { useLocation } from 'react-router-dom'
import { games, getGameId } from '../data/games'

export function useGame() {
  const { pathname } = useLocation()
  return games[getGameId(pathname)]
}
