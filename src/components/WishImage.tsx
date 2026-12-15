import { useState } from 'react'

type WishImageProps = {
  src: string | null
  alt: string
}

export function WishImage({ src, alt }: WishImageProps) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <div className="wish-image wish-image--placeholder" aria-label={alt}>
        <span aria-hidden="true">Gift</span>
      </div>
    )
  }

  return (
    <img
      className="wish-image"
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  )
}
