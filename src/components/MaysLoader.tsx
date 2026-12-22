import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../context/useLocale'
import { MaysLogo } from './MaysLogo'
import './mays-loader.css'

const SEEN_KEY = 'mays-catalog-loader-seen'
const MIN_MS = 950
const MAX_MS = 2500
const EXIT_MS = 420
const REDUCED_EXIT_MS = 180
const STAR =
  'M12 0C12.6 7 17 11.4 24 12C17 12.6 12.6 17 12 24C11.4 17 7 12.6 0 12C7 11.4 11.4 7 12 0Z'

function alreadySeen(): boolean {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  )
}

export function MaysLoader() {
  const { copy } = useLocale()
  const [phase, setPhase] = useState<'show' | 'exit' | 'gone'>(() =>
    alreadySeen() ? 'gone' : 'show'
  )
  const startedAt = useRef(0)

  useEffect(() => {
    if (phase !== 'show') return
    startedAt.current = performance.now()
    const root = document.documentElement
    root.classList.add('mays-loader-lock')
    let cancelled = false
    let maxTimer: number | undefined
    let waitTimer: number | undefined

    const fontsReady = document.fonts?.ready ?? Promise.resolve()
    const pageLoaded =
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise<void>((resolve) =>
            window.addEventListener('load', () => resolve(), { once: true })
          )
    const timeout = new Promise<void>((resolve) => {
      maxTimer = window.setTimeout(resolve, MAX_MS)
    })

    Promise.race([Promise.all([fontsReady, pageLoaded]), timeout]).then(() => {
      if (cancelled) return
      const minMs = prefersReducedMotion() ? 0 : MIN_MS
      const wait = Math.max(0, minMs - (performance.now() - startedAt.current))
      waitTimer = window.setTimeout(() => {
        if (!cancelled) setPhase('exit')
      }, wait)
    })

    return () => {
      cancelled = true
      if (maxTimer !== undefined) window.clearTimeout(maxTimer)
      if (waitTimer !== undefined) window.clearTimeout(waitTimer)
      root.classList.remove('mays-loader-lock')
    }
  }, [phase])

  useEffect(() => {
    if (phase !== 'exit') return
    try {
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
      // ignore
    }
    const exitMs = prefersReducedMotion() ? REDUCED_EXIT_MS : EXIT_MS
    const t = window.setTimeout(() => setPhase('gone'), exitMs)
    return () => window.clearTimeout(t)
  }, [phase])

  if (phase === 'gone') return null

  return (
    <div
      className={`mays-loader${phase === 'exit' ? ' is-exit' : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className="mays-loader__sr">{copy.common.loading}</span>
      <svg
        className="mays-loader__star is-solid"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d={STAR} />
      </svg>
      <svg
        className="mays-loader__star is-outline"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d={STAR} />
      </svg>
      <MaysLogo animated className="mays-loader__logo" />
    </div>
  )
}
