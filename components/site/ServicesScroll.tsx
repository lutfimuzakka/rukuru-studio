'use client'

import { useEffect, useRef, useState } from 'react'
import type { Service } from '@/lib/content'

/**
 * "What we do" on Home: the section pins while you scroll through it.
 * Titles form an index on the left; the active one darkens and its description
 * takes the right column.
 * The old text leaves before the new one arrives, so they never overlap.
 */
export function ServicesScroll({ services }: { services: Service[] }) {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)
  const [leaving, setLeaving] = useState(-1)

  useEffect(() => {
    const el = root.current
    if (!el || services.length < 2) return
    let raf = 0
    const n = services.length
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const total = el.offsetHeight - window.innerHeight
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0
      const x = p * n
      let i = activeRef.current
      // Small dead zone at each boundary so the active service never flickers.
      if (x >= i + 1.04 && i < n - 1) i = Math.min(n - 1, Math.floor(x))
      else if (x < i - 0.04 && i > 0) i = Math.max(0, Math.floor(x))
      if (i !== activeRef.current) {
        setLeaving(activeRef.current)
        activeRef.current = i
        setActive(i)
      }
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [services.length])

  return (
    <section ref={root} className="wwd" style={{ ['--n' as string]: services.length }} aria-labelledby="services-heading">
      <div className="wwd-stage wrap">
        <h2 id="services-heading" className="t-small text-stone">What we do</h2>
        <div className="wwd-body mt-6 border-t border-line pt-8 md:pt-10">
          <ol className="wwd-idx" aria-label="Services">
            {services.map((s, i) => (
              <li key={s.slug} className={i === active ? 'on' : undefined} aria-current={i === active || undefined} style={roll(i - active)}>
                {s.title}
              </li>
            ))}
          </ol>
          <div className="wwd-desc">
            {services.map((s, i) => (
              <div key={s.slug} className={`wwd-card${i === active ? ' on' : ''}${i === leaving ? ' out' : ''}`} aria-hidden={i !== active}>
                <p className="wwd-lead">
                  {splitLines(s.description, 3).map((line, k) => (
                    <span key={k} className="wwd-ln">
                      <span>{line}</span>
                    </span>
                  ))}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * Mobile only (see .wwd-idx in globals.css): titles roll like a wheel. The active
 * one sits in the middle at full size, its neighbours above and below are smaller
 * and faint, the rest are hidden, so the first screen shows two titles, then three.
 */
function roll(d: number) {
  const a = Math.abs(d)
  return {
    ['--o' as string]: d,
    ['--s' as string]: a === 0 ? 1 : a === 1 ? 0.6 : 0.45,
    ['--a' as string]: a === 0 ? 1 : a === 1 ? 0.4 : 0,
  }
}

function splitLines(text: string, n: number) {
  const words = text.split(' ')
  const per = Math.ceil(words.length / n)
  const out: string[] = []
  for (let i = 0; i < words.length; i += per) out.push(words.slice(i, i + per).join(' '))
  return out
}
