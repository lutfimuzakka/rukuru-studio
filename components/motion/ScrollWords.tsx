'use client'

import { useLayoutEffect, useRef, type ElementType } from 'react'
import { prefersReducedMotion, ScrollTrigger } from './gsap'

/** A sentence whose words go from faint to ink, one by one, as it scrolls through the screen. */
export function ScrollWords({ text, as: Tag = 'p', className = '' }: { text: string; as?: ElementType; className?: string }) {
  const ref = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    const words = Array.from(el.querySelectorAll<HTMLElement>('[data-w]'))
    el.classList.add('words-dim')
    let lit = -1
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 80%',
      end: 'bottom 45%',
      scrub: true,
      onUpdate: (s) => {
        const n = Math.round(s.progress * words.length)
        if (n === lit) return
        lit = n
        words.forEach((w, i) => w.classList.toggle('on', i < n))
      },
    })
    return () => {
      st.kill()
      el.classList.remove('words-dim')
      words.forEach((w) => w.classList.remove('on'))
    }
  }, [text])

  return (
    <Tag ref={ref} className={className}>
      {text.split(' ').map((w, i) => (
        <span key={i} data-w>
          {w}{' '}
        </span>
      ))}
    </Tag>
  )
}
