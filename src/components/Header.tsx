import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react'
import { Heart } from 'lucide-react'
import { useLocale } from '../context/useLocale'
import {
  ALL_LOCALES,
  CATALOG_COPY,
  SUBCATEGORY_KEYS,
  type Locale,
  type SubCategoryKey,
} from '../data/catalogData'
import { FlagIcon } from './Flags'
import { MaysLogo } from './MaysLogo'
import { StableLabel } from './StableLabel'
import { ThemeToggle } from './ThemeToggle'

export type QuickTagFilter = 'new' | 'popular' | 'private-label'

interface HeaderProps {
  searchQuery: string
  onSearchChange: (q: string) => void
  activeSubCategory: SubCategoryKey | null
  activeQuickTag: QuickTagFilter | null
  onSelectSubCategory: (sub: SubCategoryKey | null) => void
  onSelectQuickTag: (tag: QuickTagFilter | null) => void
  onShowAllProducts: () => void
  onResetAll: () => void
  savedCount: number
  quoteCount: number
  onOpenSaved: () => void
  onOpenQuoteList: () => void
}

const LOCALES: { code: Locale; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'ru', label: 'Russian' },
  { code: 'uz', label: 'Uzbek' },
]

export function Header({
  searchQuery,
  onSearchChange,
  activeSubCategory,
  activeQuickTag,
  onSelectSubCategory,
  onSelectQuickTag,
  onShowAllProducts,
  onResetAll,
  savedCount,
  quoteCount,
  onOpenSaved,
  onOpenQuoteList,
}: HeaderProps) {
  const { locale, setLocale, copy } = useLocale()
  const searchId = useId()
  const catalogMenuId = useId()
  const catalogWrapperRef = useRef<HTMLDivElement>(null)
  const pillsScrollRef = useRef<HTMLDivElement>(null)

  const [isCatalogOpen, setIsCatalogOpen] = useState(false)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const updatePillsFade = () => {
    const el = pillsScrollRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 4)
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
  }

  useEffect(() => {
    updatePillsFade()
    window.addEventListener('resize', updatePillsFade)
    return () => window.removeEventListener('resize', updatePillsFade)
  }, [locale])

  useEffect(() => {
    if (!isCatalogOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      if (
        catalogWrapperRef.current &&
        !catalogWrapperRef.current.contains(event.target as Node)
      ) {
        setIsCatalogOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsCatalogOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isCatalogOpen])

  function handleSearchInput(e: ChangeEvent<HTMLInputElement>) {
    onSearchChange(e.target.value)
  }

  return (
    <>
      <div className="sticky top-0 z-50 px-3 sm:px-4 pt-2.5 sm:pt-3">
        <header
          style={{
            background: 'var(--header-bg)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
          }}
          className="w-full max-w-[1200px] mx-auto box-border border border-[var(--border)] rounded-[18px] sm:rounded-[20px] px-2.5 sm:px-4 py-2 sm:py-2.5 flex flex-wrap lg:flex-nowrap items-center gap-2 sm:gap-3"
        >
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault()
              setIsCatalogOpen(false)
              onResetAll()
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            aria-label={copy.common.homeAriaLabel}
            className="order-1 inline-flex items-center text-[var(--text)] hover:opacity-90 transition-opacity sm:mr-1 shrink-0"
          >
            <MaysLogo className="h-8 sm:h-9 w-auto block" title="Logo Tekstil" />
          </a>

          {/* Line break on mobile (<640px) so Catalog + Search share row 2 cleanly */}
          <div className="basis-full h-0 order-3 sm:hidden" aria-hidden="true" />

          <div
            ref={catalogWrapperRef}
            className="relative order-4 sm:order-2 lg:order-2 shrink-0"
          >
            <button
              type="button"
              aria-expanded={isCatalogOpen}
              aria-controls={catalogMenuId}
              aria-haspopup="menu"
              onClick={() => setIsCatalogOpen((prev) => !prev)}
              className={`anim-btn flex items-center gap-2 h-[40px] sm:h-[44px] box-border px-3 sm:px-4 rounded-[12px] bg-[var(--surface)] border text-[var(--text)] font-semibold text-[14px] sm:text-[15px] cursor-pointer shrink-0 transition-colors ${
                isCatalogOpen
                  ? 'border-[var(--accent)]'
                  : 'border-[var(--border)] hover:border-[var(--accent)]'
              }`}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
              </svg>
              <StableLabel
                values={ALL_LOCALES.map((code) => CATALOG_COPY[code].common.catalog)}
                current={copy.common.catalog}
              />
            </button>

            {isCatalogOpen && (
              <div
                id={catalogMenuId}
                role="menu"
                style={{ boxShadow: 'var(--menu-shadow)' }}
                className="catalog-dropdown absolute left-0 top-[calc(100%+10px)] z-50 w-[min(86vw,270px)] p-2 rounded-[16px] border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)]"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onShowAllProducts()
                    setIsCatalogOpen(false)
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-[10px] border-0 bg-transparent hover:bg-[var(--surface-subtle)] text-[var(--text)] font-medium text-[14px] cursor-pointer flex items-center justify-between transition-colors"
                >
                  <span>{copy.common.allProducts}</span>
                  <span aria-hidden="true">→</span>
                </button>
                <div className="my-1 border-t border-[var(--border)]" />
                {SUBCATEGORY_KEYS.map((sub) => {
                  const isCurrent = activeSubCategory === sub
                  return (
                    <button
                      key={sub}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onSelectSubCategory(sub)
                        setIsCatalogOpen(false)
                      }}
                      className={`w-full text-left px-3 py-2 rounded-[10px] border-0 text-[14px] cursor-pointer flex items-center justify-between transition-colors ${
                        isCurrent
                          ? 'bg-[var(--icon-chip-bg)] text-[var(--accent-text)] font-semibold'
                          : 'bg-transparent hover:bg-[var(--surface-subtle)] text-[var(--text)]'
                      }`}
                    >
                      <span>{copy.subCategories[sub]}</span>
                      {isCurrent && (
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]"
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Search bar: shares row 2 with Catalog on mobile, full row 2 on tablet, flex-1 on desktop */}
          <div className="order-5 sm:order-4 lg:order-3 flex-1 min-w-0 sm:flex-none sm:w-full lg:flex-1 lg:w-auto flex items-center gap-2 sm:gap-2.5 h-[40px] sm:h-[44px] box-border px-3 sm:px-4 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]/25 text-[var(--text-muted)] transition-all">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="shrink-0"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
            <label htmlFor={searchId} className="visually-hidden">
              {copy.common.searchLabel}
            </label>
            <input
              id={searchId}
              type="search"
              value={searchQuery}
              onChange={handleSearchInput}
              placeholder={copy.common.searchPlaceholder}
              className="flex-1 min-w-0 border-0 outline-none focus:outline-none focus-visible:outline-none bg-transparent text-[var(--text)] placeholder:text-[var(--text-muted)] font-[inherit] text-[13px] sm:text-[15px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label={copy.common.clearSearch}
                className="border-0 bg-transparent text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer p-1 leading-none"
              >
                ✕
              </button>
            )}
          </div>

          {/* Right Controls */}
          <div className="order-2 sm:order-3 lg:order-4 ml-auto lg:ml-0 flex items-center gap-2.5 sm:gap-2 shrink-0">
            <div
              role="group"
              aria-label={copy.common.languageAriaLabel}
              style={{ backgroundColor: 'var(--lang-pill-bg)' }}
              className="hidden sm:flex gap-[2px] p-[3px] rounded-[12px]"
            >
              {LOCALES.map(({ code, label }) => {
                const isCurrent = locale === code
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLocale(code)}
                    aria-label={label}
                    aria-pressed={isCurrent}
                    style={
                      isCurrent
                        ? {
                            backgroundColor: 'var(--lang-active-bg)',
                            boxShadow: 'var(--lang-active-shadow)',
                          }
                        : undefined
                    }
                    className={`flex items-center justify-center w-[44px] h-[36px] border-0 rounded-[9px] cursor-pointer p-0 transition-opacity ${
                      isCurrent
                        ? 'opacity-100'
                        : 'bg-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <FlagIcon locale={code} />
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={onOpenSaved}
              aria-label={`${copy.common.savedProducts} (${savedCount})`}
              title={copy.common.savedProducts}
              className="anim-btn relative flex items-center justify-center w-[40px] h-[40px] sm:w-[44px] sm:h-[44px] rounded-[12px] border border-[var(--border)] hover:border-[var(--accent)] bg-transparent text-[var(--text)] cursor-pointer p-0 shrink-0"
            >
              <Heart
                className={`h-5 w-5 transition-colors ${
                  savedCount > 0 ? 'fill-current text-rose-500' : ''
                }`}
                strokeWidth={1.9}
                aria-hidden="true"
              />
              {savedCount > 0 && (
                <span className="absolute -top-1 -right-1 sm:-top-1.5 sm:-right-1.5 min-w-[18px] h-[18px] sm:min-w-[20px] sm:h-[20px] px-1 rounded-full bg-rose-500 ring-2 ring-[var(--surface)] text-white text-[10px] sm:text-[11px] font-bold flex items-center justify-center leading-none">
                  {savedCount}
                </span>
              )}
            </button>

            <ThemeToggle />

            <button
              type="button"
              onClick={onOpenQuoteList}
              aria-label={`${copy.common.quoteList} (${quoteCount})`}
              className="anim-btn flex items-center gap-2 sm:gap-2.5 h-[40px] sm:h-[44px] box-border px-2 sm:pl-4 sm:pr-2 rounded-[12px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] border-0 text-white font-semibold text-[14px] sm:text-[15px] whitespace-nowrap cursor-pointer"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
              </svg>
              <span className="hidden sm:inline-flex">
                <StableLabel
                  values={ALL_LOCALES.map((code) => CATALOG_COPY[code].common.quoteList)}
                  current={copy.common.quoteList}
                />
              </span>
              <span className="flex items-center justify-center min-w-[26px] sm:min-w-[30px] h-[26px] sm:h-[30px] rounded-[8px] bg-white text-[#1F4FD8] text-[13px] sm:text-[14px] font-bold">
                {quoteCount}
              </span>
            </button>
          </div>
        </header>
      </div>

      {/* Category pills + mobile language switcher (scrolls naturally, with fade hints) */}
      <div className="relative w-full max-w-[1200px] mx-auto box-border px-3 sm:px-4 pt-2.5 pb-1">
        {canScrollLeft && (
          <div
            aria-hidden="true"
            style={{
              background:
                'linear-gradient(90deg, var(--bg) 0%, transparent 100%)',
            }}
            className="pointer-events-none absolute left-3 sm:left-4 top-2.5 bottom-1 w-8 z-10"
          />
        )}
        {canScrollRight && (
          <div
            aria-hidden="true"
            style={{
              background:
                'linear-gradient(270deg, var(--bg) 0%, transparent 100%)',
            }}
            className="pointer-events-none absolute right-3 sm:right-4 top-2.5 bottom-1 w-10 z-10"
          />
        )}

        <div
          ref={pillsScrollRef}
          onScroll={updatePillsFade}
          className="flex items-center gap-2 overflow-x-auto no-scrollbar"
        >
          <div
            role="group"
            aria-label={copy.common.languageAriaLabel}
            style={{ backgroundColor: 'var(--lang-pill-bg)' }}
            className="flex sm:hidden gap-[2px] p-[3px] rounded-[12px] shrink-0"
          >
            {LOCALES.map(({ code, label }) => {
              const isCurrent = locale === code
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  aria-label={label}
                  aria-pressed={isCurrent}
                  style={
                    isCurrent
                      ? {
                          backgroundColor: 'var(--lang-active-bg)',
                          boxShadow: 'var(--lang-active-shadow)',
                        }
                      : undefined
                  }
                  className={`flex items-center justify-center w-[38px] h-[34px] border-0 rounded-[9px] cursor-pointer p-0 transition-opacity ${
                    isCurrent ? 'opacity-100' : 'bg-transparent opacity-70'
                  }`}
                >
                  <FlagIcon locale={code} />
                </button>
              )
            })}
          </div>

          {SUBCATEGORY_KEYS.map((sub) => {
            const isActive = activeSubCategory === sub
            return (
              <button
                key={sub}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectSubCategory(isActive ? null : sub)}
                className={`anim-btn cursor-pointer font-medium text-[14px] px-4 py-2 sm:py-2.5 rounded-[12px] whitespace-nowrap border shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-text)] border-[var(--pill-active-bg)] font-semibold'
                    : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--accent)] text-[var(--text)]'
                }`}
              >
                <StableLabel
                  values={ALL_LOCALES.map(
                    (code) => CATALOG_COPY[code].subCategories[sub],
                  )}
                  current={copy.subCategories[sub]}
                />
              </button>
            )
          })}

          {(
            [
              {
                key: 'new',
                label: copy.common.newTag,
                values: ALL_LOCALES.map((code) => CATALOG_COPY[code].common.newTag),
              },
              {
                key: 'popular',
                label: copy.common.popularTag,
                values: ALL_LOCALES.map(
                  (code) => CATALOG_COPY[code].common.popularTag,
                ),
              },
              {
                key: 'private-label',
                label: copy.common.privateLabelTag,
                values: ALL_LOCALES.map(
                  (code) => CATALOG_COPY[code].common.privateLabelTag,
                ),
              },
            ] as const
          ).map(({ key, label, values }) => {
            const isActive = activeQuickTag === key
            return (
              <button
                key={key}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectQuickTag(isActive ? null : key)}
                className={`anim-btn cursor-pointer font-semibold text-[14px] px-4 py-2 sm:py-2.5 rounded-[12px] whitespace-nowrap border shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                    : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--accent)] text-[var(--accent-text)]'
                }`}
              >
                <StableLabel values={values} current={label} />
              </button>
            )
          })}
        </div>
      </div>
    </>
  )
}
