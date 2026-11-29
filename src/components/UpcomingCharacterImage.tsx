import { useState } from 'react'

interface UpcomingCharacterImageProps {
  filename: string
  name: string
}

const base = import.meta.env.BASE_URL

export default function UpcomingCharacterImage({ filename, name }: UpcomingCharacterImageProps) {
  const [failed, setFailed] = useState(false)
  const source = failed
    ? `${base}zone-nova/placeholders/coming-soon.svg`
    : `${base}zone-nova/icons/${filename}.png`

  return <img className="character-image" src={source} alt={name} onError={() => setFailed(true)} />
}
