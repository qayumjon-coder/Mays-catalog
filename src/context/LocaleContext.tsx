import { useEffect, useState, type ReactNode } from 'react'
import { CATALOG_COPY, type Locale } from '../data/catalogData'
import { LocaleContext } from './useLocale'

const STORAGE_KEY = 'mays-catalog-locale'

function getInitialLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'ru' || saved === 'uz') {
      return saved
    }
  } catch {
    // ignore
  }
  return 'en'
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale)

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = CATALOG_COPY[locale].common.pageTitle
    try {
      localStorage.setItem(STORAGE_KEY, locale)
    } catch {
      // ignore
    }
  }, [locale])

  function setLocale(next: Locale) {
    setLocaleState(next)
  }

  return (
    <LocaleContext.Provider
      value={{ locale, setLocale, copy: CATALOG_COPY[locale] }}
    >
      {children}
    </LocaleContext.Provider>
  )
}
