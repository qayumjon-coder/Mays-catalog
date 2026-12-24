import { useEffect, type RefObject } from 'react'

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/**
 * Scroll-driven sparkle parallax fallback for browsers without native CSS
 * `animation-timeline: view()` support.
 */
export function useSparkleParallaxFallback(
  containerRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof CSS === 'undefined') return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return
    }
    if (CSS.supports('(animation-timeline: view())')) {
      return
    }

    const container = containerRef.current
    if (!container) return

    const leftStars = Array.from(
      container.querySelectorAll<SVGSVGElement>('.sparkle-parallax-left'),
    )
    const rightStars = Array.from(
      container.querySelectorAll<SVGSVGElement>('.sparkle-parallax-right'),
    )
    const allStars = [...leftStars, ...rightStars]
    if (allStars.length === 0) return

    let rafId = 0
    let active = false

    const update = () => {
      const vh = window.innerHeight || 1
      const rect = container.getBoundingClientRect()
      const total = vh + rect.height
      const t = total > 0 ? clamp01((vh - rect.top) / total) : 0.5

      for (const star of leftStars) {
        const yPct = lerp(-8, -22, t)
        const deg = lerp(-24, -10, t)
        star.style.transform = `translate(-50%, ${yPct.toFixed(1)}%) rotate(${deg.toFixed(1)}deg)`
      }

      for (const star of rightStars) {
        const yPct = lerp(22, 6, t)
        const deg = lerp(8, 22, t)
        star.style.transform = `translate(50%, ${yPct.toFixed(1)}%) rotate(${deg.toFixed(1)}deg)`
      }
    }

    const onScroll = () => {
      if (rafId) return
      rafId = requestAnimationFrame(() => {
        rafId = 0
        update()
      })
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting)
        if (visible && !active) {
          active = true
          update()
          window.addEventListener('scroll', onScroll, { passive: true })
          window.addEventListener('resize', onScroll, { passive: true })
        } else if (!visible && active) {
          active = false
          window.removeEventListener('scroll', onScroll)
          window.removeEventListener('resize', onScroll)
        }
      },
      { threshold: 0 },
    )

    observer.observe(container)

    return () => {
      observer.disconnect()
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      for (const star of allStars) {
        star.style.transform = ''
      }
    }
  }, [containerRef])
}
