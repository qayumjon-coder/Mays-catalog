import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { RotateCcw, X } from 'lucide-react'
import { LocaleProvider } from './context/LocaleContext'
import { useLocale } from './context/useLocale'
import {
  ALL_LOCALES,
  CATALOG_COPY,
  CATALOG_PRODUCTS,
  type CatalogProduct,
  type CategoryKey,
  type FabricKey,
  type SubCategoryKey,
} from './data/catalogData'
import { StableLabel } from './components/StableLabel'
import { MaysLoader } from './components/MaysLoader'
import { Header, type QuickTagFilter } from './components/Header'
import { HeroBanner } from './components/HeroBanner'
import { TrustStrip } from './components/TrustStrip'
import { CategoriesBento } from './components/CategoriesBento'
import { ProductCard } from './components/ProductCard'
import { PromoBanner } from './components/PromoBanner'
import { FabricsSection } from './components/FabricsSection'
import { Footer } from './components/Footer'
import { ProductDetailDialog } from './components/ProductDetailDialog'
import { SavedProductsDialog } from './components/SavedProductsDialog'
import { QuoteListDialog, type QuoteListItem } from './components/QuoteListDialog'

const SAVED_STORAGE_KEY = 'mays-catalog-saved'
const QUOTE_STORAGE_KEY = 'mays-catalog-quote'

function loadStoredIds(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

function loadStoredQuotes(): Array<{ id: string; qty: number }> {
  try {
    const raw = localStorage.getItem(QUOTE_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (entry): entry is { id: string; qty: number } =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof entry.id === 'string' &&
        typeof entry.qty === 'number' &&
        entry.qty > 0,
    )
  } catch {
    return []
  }
}

function AppShell() {
  const { copy } = useLocale()
  const catalogSectionRef = useRef<HTMLElement | null>(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('all')
  const [activeSubCategory, setActiveSubCategory] = useState<SubCategoryKey | null>(null)
  const [activeFabric, setActiveFabric] = useState<FabricKey | null>(null)
  const [activeQuickTag, setActiveQuickTag] = useState<QuickTagFilter | null>(null)
  const [showAllProducts, setShowAllProducts] = useState(false)

  const [savedIds, setSavedIds] = useState<string[]>(loadStoredIds)
  const [quoteEntries, setQuoteEntries] = useState<Array<{ id: string; qty: number }>>(loadStoredQuotes)

  const [selectedProduct, setSelectedProduct] = useState<CatalogProduct | null>(null)
  const [isSavedOpen, setIsSavedOpen] = useState(false)
  const [isQuoteOpen, setIsQuoteOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds))
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [savedIds])

  useEffect(() => {
    try {
      localStorage.setItem(QUOTE_STORAGE_KEY, JSON.stringify(quoteEntries))
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [quoteEntries])

  const savedSet = useMemo(() => new Set(savedIds), [savedIds])
  const quoteIdSet = useMemo(() => new Set(quoteEntries.map((item) => item.id)), [quoteEntries])

  const savedProducts = useMemo(
    () => CATALOG_PRODUCTS.filter((product) => savedSet.has(product.id)),
    [savedSet],
  )

  const quoteItems = useMemo<QuoteListItem[]>(() => {
    return quoteEntries
      .map((entry) => {
        const product = CATALOG_PRODUCTS.find((item) => item.id === entry.id)
        return product ? { product, qty: entry.qty } : null
      })
      .filter((item): item is QuoteListItem => item !== null)
  }, [quoteEntries])

  const scrollToCatalog = useCallback(() => {
    catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleToggleSave = useCallback((productId: string) => {
    setSavedIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    )
  }, [])

  const handleToggleQuote = useCallback((productId: string) => {
    const product = CATALOG_PRODUCTS.find((item) => item.id === productId)
    const defaultQty = product?.moq ?? 200
    setQuoteEntries((prev) => {
      const existing = prev.find((item) => item.id === productId)
      if (existing) return prev.filter((item) => item.id !== productId)
      return [...prev, { id: productId, qty: defaultQty }]
    })
  }, [])

  const handleUpdateQuoteQty = useCallback((productId: string, delta: number) => {
    const product = CATALOG_PRODUCTS.find((item) => item.id === productId)
    const minQty = product?.moq ?? 50
    setQuoteEntries((prev) =>
      prev.map((item) =>
        item.id === productId
          ? { ...item, qty: Math.max(minQty, item.qty + delta) }
          : item,
      ),
    )
  }, [])

  const handleSetQuoteQty = useCallback((productId: string, qty: number) => {
    const product = CATALOG_PRODUCTS.find((item) => item.id === productId)
    const minQty = product?.moq ?? 50
    const safeQty = Number.isFinite(qty) ? Math.max(minQty, Math.round(qty)) : minQty
    setQuoteEntries((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, qty: safeQty } : item,
      ),
    )
  }, [])

  const handleRemoveQuoteItem = useCallback((productId: string) => {
    setQuoteEntries((prev) => prev.filter((item) => item.id !== productId))
  }, [])

  const handleClearQuote = useCallback(() => {
    setQuoteEntries([])
  }, [])

  const handleResetFilters = useCallback(() => {
    setSearchQuery('')
    setActiveCategory('all')
    setActiveSubCategory(null)
    setActiveFabric(null)
    setActiveQuickTag(null)
    setShowAllProducts(false)
  }, [])

  const handleShowAllProducts = useCallback(() => {
    setSearchQuery('')
    setActiveCategory('all')
    setActiveSubCategory(null)
    setActiveFabric(null)
    setActiveQuickTag(null)
    setShowAllProducts(true)
    scrollToCatalog()
  }, [scrollToCatalog])

  const handleSelectCategory = useCallback(
    (category: CategoryKey) => {
      setActiveCategory(category)
      setActiveSubCategory(null)
      setActiveQuickTag(null)
      setShowAllProducts(true)
      scrollToCatalog()
    },
    [scrollToCatalog],
  )

  const handleSelectSubCategory = useCallback(
    (sub: SubCategoryKey | null) => {
      setActiveSubCategory(sub)
      setActiveCategory('all')
      setActiveQuickTag(null)
      setShowAllProducts(Boolean(sub))
      if (sub) scrollToCatalog()
    },
    [scrollToCatalog],
  )

  const handleSelectFabric = useCallback(
    (fabric: FabricKey | null) => {
      setActiveFabric(fabric)
      if (fabric) {
        setShowAllProducts(true)
        scrollToCatalog()
      }
    },
    [scrollToCatalog],
  )

  const handleSelectQuickTag = useCallback(
    (tag: QuickTagFilter | null) => {
      setActiveQuickTag(tag)
      setActiveCategory('all')
      setActiveSubCategory(null)
      setShowAllProducts(Boolean(tag))
      if (tag) scrollToCatalog()
    },
    [scrollToCatalog],
  )

  const hasFilters = Boolean(
    searchQuery.trim() ||
      activeCategory !== 'all' ||
      activeSubCategory ||
      activeFabric ||
      activeQuickTag ||
      showAllProducts,
  )

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return CATALOG_PRODUCTS.filter((product) => {
      if (activeCategory !== 'all' && product.categoryKey !== activeCategory) return false
      if (activeSubCategory && product.subCategory !== activeSubCategory) return false
      if (activeFabric && product.fabricKey !== activeFabric) return false
      if (activeQuickTag === 'new' && !product.isNew) return false
      if (activeQuickTag === 'popular' && !product.isPopular) return false
      if (activeQuickTag === 'private-label' && !product.isPrivateLabel) return false

      if (query) {
        const subName = copy.subCategories[product.subCategory].toLowerCase()
        const fabricName = copy.fabrics[product.fabricKey].toLowerCase()
        const catName = copy.categories[product.categoryKey].toLowerCase()
        const matches =
          product.code.toLowerCase().includes(query) ||
          subName.includes(query) ||
          fabricName.includes(query) ||
          catName.includes(query) ||
          product.gsm.toLowerCase().includes(query)
        if (!matches) return false
      }

      if (!hasFilters && !product.isNew) {
        return false
      }

      return true
    })
  }, [
    activeCategory,
    activeFabric,
    activeQuickTag,
    activeSubCategory,
    copy,
    hasFilters,
    searchQuery,
  ])

  const displayedCatalog = useMemo(() => {
    if (!hasFilters) {
      return CATALOG_PRODUCTS.slice(0, 8)
    }
    return filteredProducts
  }, [filteredProducts, hasFilters])

  const popularProducts = useMemo(
    () => CATALOG_PRODUCTS.filter((product) => product.isPopular).slice(0, 4),
    [],
  )

  const filterTabs: Array<{ key: CategoryKey; label: string }> = [
    { key: 'all', label: copy.common.all },
    { key: 'tops', label: copy.categories.tops },
    { key: 'bottoms', label: copy.categories.bottoms },
    { key: 'sleepwear', label: copy.categories.sleepwear },
  ]

  return (
    <div className="min-h-screen flex flex-col relative isolate overflow-x-clip bg-[var(--bg)] text-[var(--text)]">
      <MaysLoader />

      <Header
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val)
          if (val.trim()) setShowAllProducts(true)
        }}
        activeSubCategory={activeSubCategory}
        activeQuickTag={activeQuickTag}
        onSelectSubCategory={handleSelectSubCategory}
        onSelectQuickTag={handleSelectQuickTag}
        onShowAllProducts={handleShowAllProducts}
        onResetAll={handleResetFilters}
        savedCount={savedProducts.length}
        quoteCount={quoteItems.length}
        onOpenSaved={() => setIsSavedOpen(true)}
        onOpenQuoteList={() => setIsQuoteOpen(true)}
      />

      <main className="flex-1">
        <HeroBanner
          onBrowseCatalog={() => {
            setShowAllProducts(true)
            scrollToCatalog()
          }}
          onRequestQuote={() => setIsQuoteOpen(true)}
        />

        <TrustStrip />

        <CategoriesBento
          onSelectCategory={handleSelectCategory}
          onSelectSubCategory={handleSelectSubCategory}
        />

        <section
          id="catalog-grid"
          ref={catalogSectionRef}
          aria-labelledby="catalog-grid-title"
          className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-16 sm:pb-[88px]"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <h2
                id="catalog-grid-title"
                className="m-0 font-heading font-extrabold text-[clamp(28px,3.4vw,40px)] tracking-[-0.02em] text-[var(--text)]"
              >
                {hasFilters
                  ? `${copy.sections.filteredResultsTitle} (${displayedCatalog.length})`
                  : copy.sections.newArrivalsTitle}
              </h2>

              {activeSubCategory && (
                <button
                  type="button"
                  onClick={() => setActiveSubCategory(null)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/40 bg-[var(--icon-chip-bg)] px-2.5 py-1 text-xs font-medium text-[var(--accent-text)]"
                >
                  <span>{copy.subCategories[activeSubCategory]}</span>
                  <X className="h-3 w-3" />
                </button>
              )}

              {activeFabric && (
                <button
                  type="button"
                  onClick={() => setActiveFabric(null)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/40 bg-[var(--icon-chip-bg)] px-2.5 py-1 text-xs font-medium text-[var(--accent-text)]"
                >
                  <span>{copy.fabrics[activeFabric]}</span>
                  <X className="h-3 w-3" />
                </button>
              )}

              {activeQuickTag && (
                <button
                  type="button"
                  onClick={() => setActiveQuickTag(null)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/40 bg-[var(--icon-chip-bg)] px-2.5 py-1 text-xs font-medium text-[var(--accent-text)]"
                >
                  <span>
                    {activeQuickTag === 'new'
                      ? copy.common.newTag
                      : activeQuickTag === 'popular'
                        ? copy.common.popularTag
                        : copy.common.privateLabelTag}
                  </span>
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label={copy.sections.categoriesTitle}
            >
              {filterTabs.map((tab) => {
                const active =
                  tab.key === 'all'
                    ? activeCategory === 'all' &&
                      !activeSubCategory &&
                      !activeQuickTag &&
                      !activeFabric
                    : activeCategory === tab.key && !activeSubCategory
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setActiveCategory(tab.key)
                      setActiveSubCategory(null)
                      setActiveQuickTag(null)
                      if (tab.key === 'all') setActiveFabric(null)
                      setShowAllProducts(true)
                    }}
                    className={`anim-btn cursor-pointer rounded-[12px] border px-4 py-2 text-[14px] font-medium transition-colors ${
                      active
                        ? 'border-[var(--pill-active-bg)] bg-[var(--pill-active-bg)] text-[var(--pill-active-text)] font-semibold'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <StableLabel
                      values={ALL_LOCALES.map((code) =>
                        tab.key === 'all'
                          ? CATALOG_COPY[code].common.all
                          : CATALOG_COPY[code].categories[tab.key],
                      )}
                      current={tab.label}
                    />
                  </button>
                )
              })}
            </div>
          </div>

          {displayedCatalog.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center gap-3 rounded-[16px] border border-[var(--border)] bg-[var(--surface)] px-6 py-12 text-center">
              <p className="text-sm text-[var(--text-secondary)]">{copy.common.noResults}</p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border-0 bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{copy.common.resetFilters}</span>
              </button>
            </div>
          ) : (
            <>
              <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {displayedCatalog.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isSaved={savedSet.has(product.id)}
                    inQuoteList={quoteIdSet.has(product.id)}
                    onToggleSave={handleToggleSave}
                    onToggleQuote={handleToggleQuote}
                    onOpenProduct={setSelectedProduct}
                  />
                ))}
              </div>

              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    if (hasFilters) {
                      handleResetFilters()
                    } else {
                      setShowAllProducts(true)
                    }
                  }}
                  className="anim-btn cursor-pointer rounded-[12px] border border-[var(--border)] bg-[var(--surface)] px-6 py-3 text-[15px] font-medium text-[var(--text)] transition-colors hover:border-[var(--accent)]"
                >
                  <StableLabel
                    values={ALL_LOCALES.map((code) =>
                      hasFilters
                        ? CATALOG_COPY[code].common.showLess
                        : CATALOG_COPY[code].common.allProducts,
                    )}
                    current={hasFilters ? copy.common.showLess : copy.common.allProducts}
                  />
                </button>
              </div>
            </>
          )}
        </section>

        <PromoBanner onRequestQuote={() => setIsQuoteOpen(true)} />

        <FabricsSection
          activeFabric={activeFabric}
          onSelectFabric={handleSelectFabric}
          onShowAllProducts={handleShowAllProducts}
        />

        <section
          aria-labelledby="popular-grid-title"
          className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-16 sm:pb-[88px]"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
            <h2
              id="popular-grid-title"
              className="m-0 font-heading font-extrabold text-[clamp(28px,3.4vw,40px)] tracking-[-0.02em] text-[var(--text)]"
            >
              {copy.sections.popularTitle}
            </h2>
            <button
              type="button"
              onClick={() => handleSelectQuickTag('popular')}
              className="anim-btn cursor-pointer bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] text-[var(--text)] font-medium text-[15px] px-5 py-3 rounded-[12px] whitespace-nowrap"
            >
              <StableLabel
                values={ALL_LOCALES.map(
                  (code) => `${CATALOG_COPY[code].common.all} →`,
                )}
                current={`${copy.common.all} →`}
              />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {popularProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isSaved={savedSet.has(product.id)}
                inQuoteList={quoteIdSet.has(product.id)}
                onToggleSave={handleToggleSave}
                onToggleQuote={handleToggleQuote}
                onOpenProduct={setSelectedProduct}
              />
            ))}
          </div>
        </section>
      </main>

      <Footer
        onSelectSubCategory={handleSelectSubCategory}
        onOpenQuoteList={() => setIsQuoteOpen(true)}
        onScrollTop={scrollToTop}
      />

      <ProductDetailDialog
        product={selectedProduct}
        isSaved={selectedProduct ? savedSet.has(selectedProduct.id) : false}
        inQuoteList={selectedProduct ? quoteIdSet.has(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleSave={handleToggleSave}
        onToggleQuote={handleToggleQuote}
      />

      <SavedProductsDialog
        isOpen={isSavedOpen}
        products={savedProducts}
        quoteIds={quoteIdSet}
        onClose={() => setIsSavedOpen(false)}
        onRemoveSaved={handleToggleSave}
        onToggleQuote={handleToggleQuote}
        onOpenProduct={setSelectedProduct}
      />

      <QuoteListDialog
        isOpen={isQuoteOpen}
        items={quoteItems}
        onClose={() => setIsQuoteOpen(false)}
        onUpdateQty={handleUpdateQuoteQty}
        onSetQty={handleSetQuoteQty}
        onRemoveItem={handleRemoveQuoteItem}
        onClearItems={handleClearQuote}
        onBrowseCatalog={() => {
          setIsQuoteOpen(false)
          handleShowAllProducts()
        }}
      />
    </div>
  )
}

export default function App() {
  return (
    <LocaleProvider>
      <AppShell />
    </LocaleProvider>
  )
}
