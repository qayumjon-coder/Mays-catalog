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
  activePage?: 'home' | 'catalog' | 'product' | 'saved' | 'quote'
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
  activePage = 'home',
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
  const activeLocaleIndex = Math.max(
    0,
    LOCALES.findIndex((item) => item.code === locale),
  )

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
    <div className="sticky top-0 z-50 w-full bg-[var(--bg)] rounded-b-[28px] sm:rounded-b-[40px] pt-2.5 sm:pt-3 pb-3.5 sm:pb-4 lg:pb-3">
      <header className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 flex flex-wrap lg:flex-nowrap items-center gap-2 sm:gap-3">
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
                isCatalogOpen || activePage === 'catalog' || activePage === 'product'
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
                <div className="my-1 border-t border-[var(--border)]" />
                <div className="flex flex-wrap gap-1.5 px-1 pt-1">
                  {(
                    [
                      { key: 'new', label: copy.common.newTag },
                      { key: 'popular', label: copy.common.popularTag },
                      { key: 'private-label', label: copy.common.privateLabelTag },
                    ] as const
                  ).map(({ key, label }) => {
                    const isActive = activeQuickTag === key
                    return (
                      <button
                        key={key}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onSelectQuickTag(isActive ? null : key)
                          setIsCatalogOpen(false)
                        }}
                        className={`cursor-pointer rounded-[8px] border px-2.5 py-1 text-[12px] font-semibold transition-colors ${
                          isActive
                            ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                            : 'bg-[var(--surface-subtle)] border-[var(--border)] text-[var(--accent-text)] hover:border-[var(--accent)]'
                        }`}
                      >
                        {label}
                      </button>
                    )
                  })}
                </div>

                {/* Mobile language selector preserved inside menu */}
                <div className="sm:hidden mt-2 pt-2 border-t border-[var(--border)] flex justify-center">
                  <div
                    role="group"
                    aria-label={copy.common.languageAriaLabel}
                    style={{ backgroundColor: 'var(--lang-pill-bg)' }}
                    className="relative isolate flex gap-[2px] p-[3px] rounded-[12px]"
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        backgroundColor: 'var(--lang-active-bg)',
                        boxShadow: 'var(--lang-active-shadow)',
                        transform: `translate3d(${activeLocaleIndex * 44}px, 0, 0)`,
                      }}
                      className="lang-pill-thumb pointer-events-none absolute top-[3px] left-[3px] w-[42px] h-[34px] rounded-[9px]"
                    />
                    {LOCALES.map(({ code, label }) => {
                      const isCurrent = locale === code
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setLocale(code)}
                          aria-label={label}
                          aria-pressed={isCurrent}
                          className={`lang-flag-btn relative z-10 flex items-center justify-center w-[42px] h-[34px] border-0 bg-transparent rounded-[9px] cursor-pointer p-0 ${
                            isCurrent
                              ? 'opacity-100 scale-100'
                              : 'opacity-65 scale-[0.92] hover:opacity-95'
                          }`}
                        >
                          <FlagIcon locale={code} />
                        </button>
                      )
                    })}
                  </div>
                </div>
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
              className="hidden sm:flex relative isolate gap-[2px] p-[3px] rounded-[12px]"
            >
              <span
                aria-hidden="true"
                style={{
                  backgroundColor: 'var(--lang-active-bg)',
                  boxShadow: 'var(--lang-active-shadow)',
                  transform: `translate3d(${activeLocaleIndex * 46}px, 0, 0)`,
                }}
                className="lang-pill-thumb pointer-events-none absolute top-[3px] left-[3px] w-[44px] h-[36px] rounded-[9px]"
              />
              {LOCALES.map(({ code, label }) => {
                const isCurrent = locale === code
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLocale(code)}
                    aria-label={label}
                    aria-pressed={isCurrent}
                    className={`lang-flag-btn relative z-10 flex items-center justify-center w-[44px] h-[36px] border-0 bg-transparent rounded-[9px] cursor-pointer p-0 ${
                      isCurrent
                        ? 'opacity-100 scale-100'
                        : 'opacity-65 scale-[0.92] hover:opacity-100 hover:scale-[0.98]'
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
              aria-current={activePage === 'saved' ? 'page' : undefined}
              aria-label={`${copy.common.savedProducts} (${savedCount})`}
              title={copy.common.savedProducts}
              className={`anim-btn relative flex items-center justify-center w-[40px] h-[40px] sm:w-[44px] sm:h-[44px] rounded-[12px] border bg-transparent text-[var(--text)] cursor-pointer p-0 shrink-0 ${
                activePage === 'saved'
                  ? 'border-rose-500 ring-2 ring-rose-500/20'
                  : 'border-[var(--border)] hover:border-[var(--accent)]'
              }`}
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
              aria-current={activePage === 'quote' ? 'page' : undefined}
              aria-label={`${copy.common.quoteList} (${quoteCount})`}
              className={`anim-btn flex items-center gap-2 h-[40px] sm:h-[44px] box-border px-2 sm:pl-3.5 sm:pr-2 rounded-[12px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] border-0 text-white font-semibold text-[14px] sm:text-[15px] whitespace-nowrap cursor-pointer ${
                activePage === 'quote' ? 'ring-2 ring-[var(--accent)]/40 ring-offset-2 ring-offset-[var(--bg)]' : ''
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
                <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
              </svg>
              <span className="hidden sm:inline">{copy.common.quoteList}</span>
              <span className="flex items-center justify-center min-w-[26px] sm:min-w-[30px] h-[26px] sm:h-[30px] rounded-[8px] bg-white text-[#1F4FD8] text-[13px] sm:text-[14px] font-bold">
                {quoteCount}
              </span>
            </button>
          </div>
        </header>

        {/* Secondary Categories & Quick Filters Strip */}
        <nav
          aria-label={copy.common.catalog}
          className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 mt-2.5"
        >
          <div className="relative border-t border-[var(--border)]/60 pt-2">
            {canScrollLeft && (
              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(90deg, var(--bg) 0%, transparent 100%)',
                }}
                className="pointer-events-none absolute -left-3 top-2 bottom-0 w-9 z-10 lg:hidden"
              />
            )}
            {canScrollRight && (
              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(270deg, var(--bg) 0%, transparent 100%)',
                }}
                className="pointer-events-none absolute right-0 top-2 bottom-0 w-10 z-10 lg:hidden"
              />
            )}

            <div
              ref={pillsScrollRef}
              onScroll={updatePillsFade}
              className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto lg:overflow-visible no-scrollbar -ml-3 lg:-mr-3 py-1 -my-1 pr-6 lg:pr-0"
            >
              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                {SUBCATEGORY_KEYS.map((sub) => {
                  const isActive = activeSubCategory === sub
                  return (
                    <button
                      key={sub}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => onSelectSubCategory(isActive ? null : sub)}
                      className={`cursor-pointer border-0 text-[13.5px] sm:text-[14px] leading-none px-3 py-2 rounded-[10px] whitespace-nowrap shrink-0 transition-[background-color,color] duration-150 ease-out ${
                        isActive
                          ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-text)] font-semibold'
                          : 'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text)] font-medium'
                      }`}
                    >
                      {copy.subCategories[sub]}
                    </button>
                  )
                })}
              </div>

              <span
                aria-hidden="true"
                className="lg:hidden h-4 w-px bg-[var(--border-strong)] mx-1 shrink-0"
              />

              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 lg:ml-auto">
                {(
                  [
                    { key: 'new', label: copy.common.newTag },
                    { key: 'popular', label: copy.common.popularTag },
                    { key: 'private-label', label: copy.common.privateLabelTag },
                  ] as const
                ).map(({ key, label }) => {
                  const isActive = activeQuickTag === key
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => onSelectQuickTag(isActive ? null : key)}
                      className={`cursor-pointer border-0 text-[13.5px] sm:text-[14px] leading-none px-3 py-2 rounded-[10px] whitespace-nowrap shrink-0 font-semibold transition-[background-color,color] duration-150 ease-out ${
                        isActive
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-transparent text-[var(--accent-text)] hover:bg-[var(--icon-chip-bg)]'
                      }`}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </nav>
      </div>
  )
}
