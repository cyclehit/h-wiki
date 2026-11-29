import { useState } from 'react'
import type { ImgHTMLAttributes, SyntheticEvent } from 'react'

interface DataImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  image: string
  type: 'character' | 'remembrance'
  variant?: 'normal' | 's'
}

const base = import.meta.env.BASE_URL

export default function DataImage({ image, type, variant = 'normal', onError, className, ...props }: DataImageProps) {
  const folder = type === 'character' ? 'characters' : 'remembrances'
  const normalSource = `${base}zone-nova/${folder}/${image}.png`
  const variantSource = variant === 's' ? `${base}zone-nova/${folder}/${image}S.png` : normalSource
  const fallback = `${base}zone-nova/placeholders/${type === 'character' ? 'character' : 'remembrance'}.svg`
  const [failedSources, setFailedSources] = useState<string[]>([])
  const source = [variantSource, normalSource].find((candidate) => !failedSources.includes(candidate)) ?? fallback
  const usingFallback = source === fallback
  const imageClassName = [
    type === 'character' ? 'character-image' : '',
    className,
    variant === 's' ? 'data-image-s' : '',
  ].filter(Boolean).join(' ')

  const handleError = (event: SyntheticEvent<HTMLImageElement>) => {
    onError?.(event)
    if (event.defaultPrevented || usingFallback) return
    setFailedSources((current) => current.includes(source) ? current : [...current, source])
  }

  return <img src={source} onError={handleError} className={imageClassName || undefined} {...props} />
}
