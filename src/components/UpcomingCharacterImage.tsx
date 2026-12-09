import { useState } from 'react'

interface UpcomingCharacterImageProps {
  filename: string
  name: string
}

const base = import.meta.env.BASE_URL

export default function UpcomingCharacterImage({ filename, name }: UpcomingCharacterImageProps) {
  const [failedSources, setFailedSources] = useState<string[]>([])
  const candidates = [
    `${base}zone-nova/icons/${filename}.png`,
    `${base}zone-nova/characters/${filename}.png`,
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
