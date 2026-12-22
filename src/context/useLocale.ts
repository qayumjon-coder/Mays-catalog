import { createContext, useContext } from 'react'
import { CATALOG_COPY, type CatalogCopy, type Locale } from '../data/catalogData'

export interface LocaleContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  copy: CatalogCopy
}

export const LocaleContext = createContext<LocaleContextValue>({
  locale: 'en',
  setLocale: () => {},
  copy: CATALOG_COPY.en,
})

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext)
}
