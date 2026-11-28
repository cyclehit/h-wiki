import { useState } from 'react'
import type { ImgHTMLAttributes, SyntheticEvent } from 'react'

interface DataImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  image: string
  type: 'character' | 'remembrance'
}

const base = import.meta.env.BASE_URL

export default function DataImage({ image, type, onError, ...props }: DataImageProps) {
  const source = type === 'character'
    ? `${base}zone-nova/characters/${image}.png`
    : `${base}zone-nova/placeholders/${image}.svg`
  const fallback = `${base}zone-nova/placeholders/${type === 'character' ? 'character' : 'remembrance'}.svg`
  const [failedSource, setFailedSource] = useState<string | null>(null)
  const usingFallback = failedSource === source

  const handleError = (event: SyntheticEvent<HTMLImageElement>) => {
    onError?.(event)
    if (event.defaultPrevented || usingFallback) return
    setFailedSource(source)
  }

  return <img src={usingFallback ? fallback : source} onError={handleError} {...props} />
}
