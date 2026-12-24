import { useEffect, useRef, useState, type ReactNode } from 'react'

interface RevealProps {
  children: ReactNode
  delayMs?: number
  className?: string
}

export function Reveal({ children, delayMs = 0, className = '' }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'static' | 'pending' | 'visible'>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return 'static'
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'static'
      : 'pending'
  })

  useEffect(() => {
    if (state !== 'pending') return
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setState('visible')
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (
            entry.isIntersecting ||
            entry.boundingClientRect.top < window.innerHeight
          ) {
            setState('visible')
            observer.disconnect()
          }
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px 40px 0px' },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [state])

  return (
    <div
      ref={ref}
      data-reveal={state}
      style={
        state === 'visible' && delayMs > 0
          ? { transitionDelay: `${delayMs}ms` }
          : undefined
      }
      className={`reveal-item ${className}`}
    >
      {children}
    </div>
  )
}
