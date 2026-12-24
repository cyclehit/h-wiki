import { useGame } from '../hooks/useGame'

export default function RoleIcon({ role, className }: { role: string; className?: string }) {
  const game = useGame()
  const icon = game.roleIcons?.[role]
  if (!icon) return null
  return <img className={className} src={`${import.meta.env.BASE_URL}${game.id}/game/roles/${icon}`} alt="" />
}
