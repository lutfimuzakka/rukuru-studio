'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

/*
 * While an image or video is still on its way, its frame shows a soft light
 * sweeping across the base colour (see .media-loading in globals.css).
 * The sweep is pure CSS on one layer (transform only), so it stays smooth on
 * slow connections and low-end machines, and stops as soon as the file is in.
 */

export function LoadingImage({ src, alt, sizes, priority }: { src: string; alt: string; sizes: string; priority: boolean }) {
  const ref = useRef<HTMLImageElement>(null)
  const [loaded, setLoaded] = useState(false)
  // A cached image can finish before React attaches onLoad.
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth > 0) setLoaded(true)
  }, [])
  return (
    <>
      {!loaded && <span className="media-loading" aria-hidden />}
      <Image
        ref={ref}
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </>
  )
}

export function LoadingVideo({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    if (ref.current && ref.current.readyState >= 2) setLoaded(true)
  }, [])
  return (
    <>
      {!loaded && <span className="media-loading" aria-hidden />}
      <video
        ref={ref}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        src={src}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={alt}
        onLoadedData={() => setLoaded(true)}
        onError={() => setLoaded(true)}
      />
    </>
  )
}
