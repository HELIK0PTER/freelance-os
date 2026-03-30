'use client'

import { useEffect } from 'react'

/**
 * useGlassTracking
 *
 * Hook qui attache un listener mousemove global pour mettre à jour
 * les custom properties --mouse-x et --mouse-y sur tous les éléments
 * portant la classe .glass-wet. Cela alimente le radial-gradient
 * du pseudo-élément ::after (effet "wet glass" / reflet liquide).
 *
 * Throttlé via requestAnimationFrame pour limiter à 1 update/frame.
 */
export function useGlassTracking() {
  useEffect(() => {
    let rafId = 0
    const handler = (e: MouseEvent) => {
      if (rafId) return
      rafId = requestAnimationFrame(() => {
        document.querySelectorAll<HTMLElement>('.glass-wet').forEach((el) => {
          const rect = el.getBoundingClientRect()
          el.style.setProperty(
            '--mouse-x',
            `${((e.clientX - rect.left) / rect.width) * 100}%`
          )
          el.style.setProperty(
            '--mouse-y',
            `${((e.clientY - rect.top) / rect.height) * 100}%`
          )
        })
        rafId = 0
      })
    }
    window.addEventListener('mousemove', handler, { passive: true })
    return () => {
      window.removeEventListener('mousemove', handler)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])
}
