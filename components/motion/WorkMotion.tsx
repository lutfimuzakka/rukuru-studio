'use client'

import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { gsap, prefersReducedMotion } from './gsap'

/**
 * Selected work on Home, tied to the scroll (moves back when you scroll up):
 * - the section title drifts sideways;
 * - each card slides in from its side (data-from: left | right | bottom),
 *   uncovering like a curtain, its title and line following;
 * - the image eases from 125% to 100%;
 * - on wide screens the right column travels a little slower (parallax).
 */
export function WorkMotion({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = ref.current
    if (!root || prefersReducedMotion()) return
    const mm = gsap.matchMedia()
    const ctx = gsap.context(() => {
      const title = root.querySelector<HTMLElement>('[data-work-title]')
      if (title) {
        gsap.fromTo(title, { xPercent: -6 }, {
          xPercent: 8, ease: 'none',
          scrollTrigger: { trigger: root, start: 'top bottom', end: 'top 20%', scrub: 0.8 },
        })
      }

      root.querySelectorAll<HTMLElement>('[data-work-card]').forEach((card) => {
        const from = (card.dataset.from ?? 'bottom') as 'left' | 'right' | 'bottom'
        const frame = card.querySelector<HTMLElement>('[data-card-frame]')
        const img = frame?.querySelector('img, video')
        const caption = Array.from(card.querySelectorAll<HTMLElement>('[data-card-caption] > *'))

        if (frame) {
          const clip = { left: 'inset(0% 100% 0% 0%)', right: 'inset(0% 0% 0% 100%)', bottom: 'inset(100% 0% 0% 0%)' }[from]
          const offset = { left: { xPercent: -35 }, right: { xPercent: 35 }, bottom: { yPercent: 30 } }[from]
          gsap.fromTo(frame, { ...offset, clipPath: clip }, {
            xPercent: 0, yPercent: 0, clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out',
            scrollTrigger: { trigger: card, start: 'top 100%', end: 'top 45%', scrub: 0.8 },
          })
        }
        if (img) {
          gsap.fromTo(img, { scale: 1.25 }, {
            scale: 1, ease: 'none',
            scrollTrigger: { trigger: card, start: 'top bottom', end: 'center 40%', scrub: 0.8 },
          })
        }
        if (caption.length) {
          gsap.fromTo(caption, { opacity: 0, y: 24 }, {
            opacity: 1, y: 0, stagger: 0.1, ease: 'power2.out',
            scrollTrigger: { trigger: card, start: 'top 70%', end: 'top 40%', scrub: 0.8 },
          })
        }
      })

      mm.add('(min-width: 768px)', () => {
        root.querySelectorAll<HTMLElement>('[data-work-card]').forEach((card) => {
          const right = card.dataset.col === 'right'
          gsap.fromTo(card, { y: right ? 120 : 40 }, {
            y: right ? -60 : -20, ease: 'none',
            scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
          })
        })
      })
    }, root)

    return () => {
      mm.revert()
      ctx.revert()
    }
  }, [])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
