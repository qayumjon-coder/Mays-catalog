import { useEffect, useState } from 'react'
import { useLocale } from '../context/useLocale'

type Scheme = 'light' | 'dark'

const STORAGE_KEY = 'catalog-color-scheme'
const THEME_EVENT = 'mays-catalog-theme-change'

function getSystemScheme(): Scheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark'
  return window.matchMedia('(prefers-color-scheme: light)').matches
    ? 'light'
    : 'dark'
}

function getStoredOverride(): Scheme | null {
  try {
    const val = localStorage.getItem(STORAGE_KEY)
    return val === 'light' || val === 'dark' ? val : null
  } catch {
    return null
  }
}

function syncMetaTag(scheme: Scheme | null) {
  const meta = document.querySelector('meta[name="color-scheme"]')
  if (meta) {
    meta.setAttribute('content', scheme ?? 'dark')
  }
}

export function ThemeToggle() {
  const { copy } = useLocale()
  const [override, setOverride] = useState<Scheme | null>(() => {
    const stored = getStoredOverride()
    return stored ?? 'dark'
  })
  const [systemScheme, setSystemScheme] = useState<Scheme>(() =>
    getSystemScheme()
  )

  useEffect(() => {
    syncMetaTag(override)
  }, [override])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: light)')
    const onMedia = (e: MediaQueryListEvent) =>
      setSystemScheme(e.matches ? 'light' : 'dark')
    const onSync = () => setOverride(getStoredOverride() ?? 'dark')
    window.addEventListener('storage', onSync)
    window.addEventListener(THEME_EVENT, onSync)
    mq.addEventListener('change', onMedia)
    return () => {
      window.removeEventListener('storage', onSync)
      window.removeEventListener(THEME_EVENT, onSync)
      mq.removeEventListener('change', onMedia)
    }
  }, [])

  const current: Scheme = override ?? systemScheme
  const nextTarget: Scheme = current === 'dark' ? 'light' : 'dark'
  const label =
    nextTarget === 'light'
      ? copy.common.switchToLight
      : copy.common.switchToDark

  function handleToggle() {
    try {
      localStorage.setItem(STORAGE_KEY, nextTarget)
    } catch {
      // ignore
    }
    syncMetaTag(nextTarget)
    setOverride(nextTarget)
    window.dispatchEvent(new CustomEvent(THEME_EVENT))
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      title={label}
      className="anim-btn flex items-center justify-center w-[40px] h-[40px] sm:w-[44px] sm:h-[44px] rounded-[12px] border border-[var(--border)] hover:border-[var(--accent)] bg-transparent text-[var(--text)] cursor-pointer p-0 shrink-0"
    >
      {nextTarget === 'light' ? (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      ) : (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      )}
    </button>
  )
}
