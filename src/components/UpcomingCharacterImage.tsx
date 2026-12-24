import { useState } from 'react'
import { useGame } from '../hooks/useGame'

interface UpcomingCharacterImageProps {
  filename: string
  name: string
}

const base = import.meta.env.BASE_URL

export default function UpcomingCharacterImage({ filename, name }: UpcomingCharacterImageProps) {
  const game = useGame()
  const [failedSources, setFailedSources] = useState<string[]>([])
  const candidates = [
    `${base}${game.id}/icons/${filename}.png`,
    `${base}${game.id}/characters/${filename}.png`,
  ]
  const fallback = `${base}zone-nova/placeholders/coming-soon.svg`
  const source = candidates.find((candidate) => !failedSources.includes(candidate)) ?? fallback
  const usingFallback = source === fallback

  return (
    <img
      className="character-image"
      src={source}
      alt={name}
      onError={() => {
        if (usingFallback) return
        setFailedSources((current) => [...current, source])
      }}
    />
  )
}
