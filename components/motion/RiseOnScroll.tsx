'use client'

import { useLayoutEffect, useRef, type ElementType, type ReactNode } from 'react'
import { gsap, prefersReducedMotion } from './gsap'

/** Rises and grows into place while it scrolls up the screen, like a curtain opening (footer "Let's talk."). */
export function RiseOnScroll({ children, as: Tag = 'span', className = '' }: { children: ReactNode; as?: ElementType; className?: string }) {
  const ref = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { yPercent: 70, scale: 0.92, transformOrigin: '0% 100%' }, {
        yPercent: 0, scale: 1, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 55%', scrub: 0.8 },
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}
