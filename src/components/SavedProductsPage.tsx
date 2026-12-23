import { useMemo, useState } from 'react'
import { Check, Heart, Link2, User } from 'lucide-react'
import { useLocale } from '../context/useLocale'
import {
  formatProductCount,
  type CatalogProduct,
  type CategoryKey,
} from '../data/catalogData'
import { ProductCard } from './ProductCard'

const STAR_PATH =
  'M12 0C12.6 7 17 11.4 24 12C17 12.6 12.6 17 12 24C11.4 17 7 12.6 0 12C7 11.4 11.4 7 12 0Z'

interface SavedProductsPageProps {
  savedProducts: CatalogProduct[]
  popularProducts: CatalogProduct[]
  savedIds: Set<string>
  quoteIds: Set<string>
  onGoHome: () => void
  onBrowseCatalog: () => void
  onToggleSave: (productId: string) => void
  onToggleQuote: (productId: string) => void
  onAddAllToQuote: (productIds: string[]) => void
  onClearSaved: () => void
  onOpenProduct: (product: CatalogProduct) => void
}

export function SavedProductsPage({
  savedProducts,
  popularProducts,
  savedIds,
  quoteIds,
  onGoHome,
  onBrowseCatalog,
  onToggleSave,
  onToggleQuote,
  onAddAllToQuote,
  onClearSaved,
  onOpenProduct,
}: SavedProductsPageProps) {
  const { copy } = useLocale()
  const sp = copy.savedPage

  const [activeCategory, setActiveCategory] = useState<CategoryKey>('all')
  const [copiedLink, setCopiedLink] = useState(false)
  const [accountNoticeVisible, setAccountNoticeVisible] = useState(false)

  const filteredSaved = useMemo(() => {
    if (activeCategory === 'all') return savedProducts
    return savedProducts.filter((product) => product.categoryKey === activeCategory)
  }, [activeCategory, savedProducts])

  const filterTabs: Array<{ key: CategoryKey; label: string }> = [
    { key: 'all', label: copy.common.all },
    { key: 'tops', label: copy.categories.tops },
    { key: 'bottoms', label: copy.categories.bottoms },
    { key: 'sleepwear', label: copy.categories.sleepwear },
  ]

  function handleCopyLink() {
    const idsParam = savedProducts.map((item) => item.id).join(',')
    const url = `${window.location.origin}${window.location.pathname}#saved${
      idsParam ? `?items=${encodeURIComponent(idsParam)}` : ''
    }`
    navigator.clipboard?.writeText(url).catch(() => {})
    setCopiedLink(true)
    window.setTimeout(() => setCopiedLink(false), 2200)
  }

  return (
    <div className="flex-1">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pt-7 pb-3 text-[14px] text-[var(--text-muted)]"
      >
        <button
          type="button"
          onClick={onGoHome}
          className="bg-transparent border-0 p-0 cursor-pointer text-[14px] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
        >
          {copy.common.catalog}
        </button>{' '}
        <span aria-hidden="true">/</span>{' '}
        <span className="text-[var(--text)]">{copy.common.savedProducts}</span>
      </nav>

      {savedProducts.length === 0 ? (
        <>
          {/* Empty State Hero */}
          <div className="relative z-0 overflow-x-clip">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute top-0 left-0 -z-10 w-[clamp(160px,22vw,300px)] h-auto aspect-square -translate-x-1/2 -translate-y-[15%] -rotate-[18deg]"
            >
              <path
                fill="#2F6BFF"
                style={{ fillOpacity: 'var(--star-fill-opacity)' }}
                d={STAR_PATH}
              />
            </svg>

            <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 py-14 sm:pt-14 sm:pb-[72px] text-center">
              <span
                style={{
                  backgroundColor: 'var(--icon-chip-bg)',
                  color: 'var(--accent-text)',
                }}
                className="inline-flex items-center justify-center w-[72px] h-[72px] rounded-[20px] mb-6"
              >
                <Heart className="w-8 h-8" strokeWidth={2} aria-hidden="true" />
              </span>

              <h1 className="m-0 mb-3 font-heading font-extrabold text-[clamp(32px,4vw,48px)] leading-[1.1] tracking-[-0.02em] text-[var(--text)]">
                {sp.emptyTitle}
              </h1>
              <p className="m-0 mx-auto mb-7 text-[17px] sm:text-[18px] text-[var(--text-muted)] max-w-[480px]">
                {sp.emptySubtitle}
              </p>

              <div className="flex flex-wrap gap-3 justify-center">
                <button
                  type="button"
                  onClick={onBrowseCatalog}
                  className="anim-btn inline-flex items-center justify-center gap-2 border-0 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium text-[15px] px-[22px] py-[13px] rounded-[12px] cursor-pointer whitespace-nowrap"
                >
                  {sp.browseCatalog}
                </button>
              </div>
            </section>
          </div>

          {/* Popular right now */}
          <div className="relative z-0 overflow-x-clip">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute bottom-0 right-0 -z-10 w-[clamp(160px,22vw,300px)] h-auto aspect-square translate-x-1/2 translate-y-[15%] rotate-[14deg]"
            >
              <path
                fill="none"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                style={{
                  stroke: 'var(--star-stroke-color)',
                  strokeOpacity: 'var(--star-stroke-opacity)',
                }}
                d={STAR_PATH}
              />
            </svg>

            <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-20 sm:pb-24">
              <div className="mb-7">
                <h2 className="m-0 font-heading font-extrabold text-[clamp(28px,3.4vw,40px)] tracking-[-0.02em] text-[var(--text)]">
                  {sp.popularTitle}
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {popularProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isSaved={savedIds.has(product.id)}
                    inQuoteList={quoteIds.has(product.id)}
                    onToggleSave={onToggleSave}
                    onToggleQuote={onToggleQuote}
                    onOpenProduct={onOpenProduct}
                  />
                ))}
              </div>
            </section>
          </div>
        </>
      ) : (
        <>
          {/* Filled Header + Filter Pills */}
          <div className="relative z-0 overflow-x-clip">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute top-0 left-0 -z-10 w-[clamp(160px,22vw,300px)] h-auto aspect-square -translate-x-1/2 -translate-y-[15%] -rotate-[18deg]"
            >
              <path
                fill="#2F6BFF"
                style={{ fillOpacity: 'var(--star-fill-opacity)' }}
                d={STAR_PATH}
              />
            </svg>

            <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pt-2 pb-7">
              <div className="flex flex-wrap gap-5 justify-between items-end">
                <div>
                  <h1 className="m-0 mb-2 font-heading font-extrabold text-[clamp(34px,4.5vw,52px)] leading-[1.1] tracking-[-0.02em] text-[var(--text)]">
                    {copy.common.savedProducts}
                  </h1>
                  <p className="m-0 text-[17px] sm:text-[18px] text-[var(--text-muted)]">
                    {formatProductCount(savedProducts.length, copy)} {sp.subtitleSuffix}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onAddAllToQuote(filteredSaved.map((product) => product.id))
                    }
                    className="anim-btn inline-flex items-center justify-center gap-2 border-0 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium text-[15px] px-[22px] py-[13px] rounded-[12px] cursor-pointer whitespace-nowrap"
                  >
                    {sp.addAllToQuote}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="anim-btn inline-flex items-center justify-center gap-2 bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] text-[var(--text)] font-medium text-[15px] px-5 py-3 rounded-[12px] cursor-pointer whitespace-nowrap"
                  >
                    {copiedLink ? (
                      <Check className="w-[18px] h-[18px] text-emerald-500" aria-hidden="true" />
                    ) : (
                      <Link2 className="w-[18px] h-[18px]" aria-hidden="true" />
                    )}
                    <span>{copiedLink ? sp.copiedLink : sp.copyLink}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onClearSaved}
                    className="anim-btn inline-flex items-center justify-center gap-2 bg-[var(--surface)] border border-[var(--border)] hover:border-rose-400 text-[var(--text)] hover:text-rose-500 font-medium text-[15px] px-5 py-3 rounded-[12px] cursor-pointer whitespace-nowrap"
                  >
                    {sp.clearAll}
                  </button>
                </div>
              </div>
            </section>

            {/* Category filter pills */}
            <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-7">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label={copy.sections.categoriesTitle}>
                {filterTabs.map((tab) => {
                  const active = activeCategory === tab.key
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCategory(tab.key)}
                      className={`anim-btn cursor-pointer rounded-[12px] px-[18px] py-2.5 text-[15px] transition-colors whitespace-nowrap ${
                        active
                          ? 'border border-[var(--pill-active-bg)] bg-[var(--pill-active-bg)] text-[var(--pill-active-text)] font-semibold'
                          : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] font-medium hover:border-[var(--accent)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  )
                })}
              </div>
            </section>
          </div>

          {/* Saved Grid */}
          <div className="relative z-0 overflow-x-clip">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute bottom-0 right-0 -z-10 w-[clamp(160px,22vw,300px)] h-auto aspect-square translate-x-1/2 translate-y-[15%] rotate-[14deg]"
            >
              <path
                fill="none"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                style={{
                  stroke: 'var(--star-stroke-color)',
                  strokeOpacity: 'var(--star-stroke-opacity)',
                }}
                d={STAR_PATH}
              />
            </svg>

            <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-[72px]">
              {filteredSaved.length === 0 ? (
                <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] px-6 py-12 text-center">
                  <p className="m-0 text-[15px] text-[var(--text-secondary)]">
                    {copy.common.noResults}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveCategory('all')}
                    className="anim-btn mt-4 cursor-pointer rounded-[12px] border border-[var(--border)] bg-[var(--surface-subtle)] px-5 py-2.5 text-[14px] font-medium text-[var(--text)] hover:border-[var(--accent)]"
                  >
                    {copy.common.all}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                  {filteredSaved.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isSaved={savedIds.has(product.id)}
                      inQuoteList={quoteIds.has(product.id)}
                      onToggleSave={onToggleSave}
                      onToggleQuote={onToggleQuote}
                      onOpenProduct={onOpenProduct}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Account Sync Promo Banner */}
          <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-20 sm:pb-24">
            <div
              style={{ backgroundColor: 'var(--cat-tops-bg)' }}
              className="flex flex-wrap gap-5 items-center justify-between rounded-[28px] p-6 sm:px-9 sm:py-8"
            >
              <div className="flex gap-4 items-center flex-[1_1_360px]">
                <span className="flex items-center justify-center w-12 h-12 rounded-[12px] bg-[var(--surface)] text-[var(--accent-text)] flex-none">
                  <User className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
                </span>
                <div>
                  <p className="m-0 font-heading font-bold text-[19px] sm:text-[20px] text-[var(--text)]">
                    {sp.accountTitle}
                  </p>
                  <p className="m-0 mt-0.5 text-[14px] sm:text-[15px] text-[var(--text-muted)]">
                    {sp.accountSubtitle}
                  </p>
                  {accountNoticeVisible && (
                    <p
                      role="status"
                      className="m-0 mt-2 text-[13px] font-medium text-[var(--accent-text)]"
                    >
                      {sp.accountNotice}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setAccountNoticeVisible(true)}
                  className="anim-btn inline-flex items-center justify-center gap-2 border-0 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium text-[15px] px-[22px] py-[13px] rounded-[12px] cursor-pointer whitespace-nowrap"
                >
                  {sp.createAccount}
                </button>
                <button
                  type="button"
                  onClick={() => setAccountNoticeVisible(true)}
                  className="anim-btn inline-flex items-center justify-center gap-2 bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] text-[var(--text)] font-medium text-[15px] px-5 py-3 rounded-[12px] cursor-pointer whitespace-nowrap"
                >
                  {sp.logIn}
                </button>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
