import Lenis from 'lenis'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { RotateCcw, X } from 'lucide-react'
import { LocaleProvider } from './context/LocaleContext'
import { PageTransitionProvider } from './context/PageTransitionContext'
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
import { Reveal } from './components/Reveal'
import { Header, type QuickTagFilter } from './components/Header'
import { HeroBanner } from './components/HeroBanner'
import { TrustStrip } from './components/TrustStrip'
import { CategoriesBento } from './components/CategoriesBento'
import { ProductCard } from './components/ProductCard'
import { PromoBanner } from './components/PromoBanner'
import { FabricsSection } from './components/FabricsSection'
import { Footer } from './components/Footer'
import { ProductPage } from './components/ProductPage'
import { CatalogPage } from './components/CatalogPage'
import { SavedProductsPage } from './components/SavedProductsPage'
import {
  QuoteListPage,
  type QuoteEntry,
  type QuotePageItem,
} from './components/QuoteListPage'

type ActivePage = 'home' | 'catalog' | 'product' | 'saved' | 'quote'

const SAVED_STORAGE_KEY = 'mays-catalog-saved'
const QUOTE_STORAGE_KEY = 'mays-catalog-quote'

function parseHashRoute(): {
  page: ActivePage
  productId: string | null
  sharedSavedIds: string[]
} {
  if (typeof window === 'undefined') {
    return { page: 'home', productId: null, sharedSavedIds: [] }
  }
  const hash = window.location.hash || ''
  if (hash.startsWith('#product/')) {
    const rawId = decodeURIComponent(hash.slice('#product/'.length).split('?')[0] ?? '')
    const matched = CATALOG_PRODUCTS.find((p) => p.id === rawId)
    if (matched) {
      return { page: 'product', productId: matched.id, sharedSavedIds: [] }
    }
    return { page: 'catalog', productId: null, sharedSavedIds: [] }
  }
  if (hash.startsWith('#saved')) {
    const queryPart = hash.split('?')[1] ?? ''
    const params = new URLSearchParams(queryPart)
    const itemsRaw = params.get('items') ?? ''
    const validIds = new Set(CATALOG_PRODUCTS.map((p) => p.id))
    const sharedSavedIds = itemsRaw
      .split(',')
      .map((s) => s.trim())
      .filter((id) => validIds.has(id))
    return { page: 'saved', productId: null, sharedSavedIds }
  }
  if (hash.startsWith('#catalog')) {
    return { page: 'catalog', productId: null, sharedSavedIds: [] }
  }
  if (hash.startsWith('#quote')) {
    return { page: 'quote', productId: null, sharedSavedIds: [] }
  }
  return { page: 'home', productId: null, sharedSavedIds: [] }
}

function loadStoredIds(): string[] {
  const { sharedSavedIds } = parseHashRoute()
  let stored: string[] = []
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    stored = Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : []
  } catch {
    stored = []
  }
  if (sharedSavedIds.length > 0) {
    return Array.from(new Set([...stored, ...sharedSavedIds]))
  }
  return stored
}

function createDefaultQuoteEntry(productId: string, qtyOverride?: number): QuoteEntry {
  const product = CATALOG_PRODUCTS.find((item) => item.id === productId)
  return {
    id: productId,
    qty: qtyOverride ?? product?.moq ?? 200,
    color: product?.colorSwatches[0] ?? '#0B1220',
    sizes: ['M', 'L'],
    note: '',
  }
}

function loadStoredQuotes(): QuoteEntry[] {
  try {
    const raw = localStorage.getItem(QUOTE_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    const validIds = new Set(CATALOG_PRODUCTS.map((p) => p.id))
    return parsed
      .filter(
        (entry): entry is Partial<QuoteEntry> & { id: string; qty: number } =>
          typeof entry === 'object' &&
          entry !== null &&
          typeof entry.id === 'string' &&
          validIds.has(entry.id) &&
          typeof entry.qty === 'number' &&
          entry.qty > 0,
      )
      .map((entry) => {
        const defaults = createDefaultQuoteEntry(entry.id, entry.qty)
        return {
          id: entry.id,
          qty: entry.qty,
          color: typeof entry.color === 'string' ? entry.color : defaults.color,
          sizes: Array.isArray(entry.sizes)
            ? entry.sizes.filter((s): s is string => typeof s === 'string')
            : defaults.sizes,
          note: typeof entry.note === 'string' ? entry.note : '',
        }
      })
  } catch {
    return []
  }
}

function AppShell() {
  const { copy } = useLocale()
  const catalogSectionRef = useRef<HTMLElement | null>(null)
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.09,
      smoothWheel: true,
      anchors: {
        offset: -144,
      },
    })
    lenisRef.current = lenis
    return () => {
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('all')
  const [activeSubCategory, setActiveSubCategory] = useState<SubCategoryKey | null>(null)
  const [activeFabric, setActiveFabric] = useState<FabricKey | null>(null)
  const [activeQuickTag, setActiveQuickTag] = useState<QuickTagFilter | null>(null)
  const [showAllProducts, setShowAllProducts] = useState(false)

  const [savedIds, setSavedIds] = useState<string[]>(loadStoredIds)
  const [quoteEntries, setQuoteEntries] = useState<QuoteEntry[]>(loadStoredQuotes)

  const [initialRoute] = useState(() => parseHashRoute())
  const [activePage, setActivePage] = useState<ActivePage>(initialRoute.page)
  const [activeProductId, setActiveProductId] = useState<string>(
    initialRoute.productId ?? CATALOG_PRODUCTS[0].id,
  )

  useEffect(() => {
    const onHashChange = () => {
      const { page, productId, sharedSavedIds } = parseHashRoute()
      setActivePage(page)
      if (productId) {
        setActiveProductId(productId)
      }
      if (sharedSavedIds.length > 0) {
        setSavedIds((prev) => Array.from(new Set([...prev, ...sharedSavedIds])))
      }
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true })
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' })
      }
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigateTo = useCallback((page: ActivePage, productId?: string) => {
    setActivePage(page)
    if (productId) {
      setActiveProductId(productId)
    }
    const targetHash =
      page === 'home'
        ? ''
        : page === 'product'
          ? `#product/${productId ?? activeProductId}`
          : `#${page}`
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash || window.location.pathname)
    }
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true })
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }, [activeProductId])

  const openProductPage = useCallback(
    (product: CatalogProduct) => {
      navigateTo('product', product.id)
    },
    [navigateTo],
  )

  const activeProduct = useMemo(
    () => CATALOG_PRODUCTS.find((item) => item.id === activeProductId) ?? CATALOG_PRODUCTS[0],
    [activeProductId],
  )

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

  const quoteItems = useMemo<QuotePageItem[]>(() => {
    return quoteEntries
      .map((entry) => {
        const product = CATALOG_PRODUCTS.find((item) => item.id === entry.id)
        return product ? { product, entry } : null
      })
      .filter((item): item is QuotePageItem => item !== null)
  }, [quoteEntries])

  const suggestedForQuote = useMemo(
    () =>
      CATALOG_PRODUCTS.filter((product) => !quoteIdSet.has(product.id)).slice(0, 4),
    [quoteIdSet],
  )

  const scrollToCatalog = useCallback(() => {
    window.requestAnimationFrame(() => {
      const target = catalogSectionRef.current
      if (!target) return
      if (lenisRef.current) {
        const offset = window.innerWidth >= 1024 ? -144 : -188
        lenisRef.current.scrollTo(target, { duration: 0.95, offset })
        return
      }
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }, [])

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 0.9 })
      return
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleToggleSave = useCallback((productId: string) => {
    setSavedIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    )
  }, [])

  const handleClearSaved = useCallback(() => {
    setSavedIds([])
  }, [])

  const handleToggleQuote = useCallback((productId: string) => {
    setQuoteEntries((prev) => {
      const existing = prev.find((item) => item.id === productId)
      if (existing) return prev.filter((item) => item.id !== productId)
      return [...prev, createDefaultQuoteEntry(productId)]
    })
  }, [])

  const handleConfigureQuote = useCallback(
    (
      productId: string,
      payload: { qty: number; color: string; sizes: string[]; note?: string },
    ) => {
      setQuoteEntries((prev) => {
        const existing = prev.find((item) => item.id === productId)
        if (existing) {
          return prev.map((item) =>
            item.id === productId
              ? {
                  ...item,
                  qty: Math.max(1, Math.round(payload.qty)),
                  color: payload.color,
                  sizes: payload.sizes,
                  note: payload.note ?? item.note,
                }
              : item,
          )
        }
        return [
          ...prev,
          {
            id: productId,
            qty: Math.max(1, Math.round(payload.qty)),
            color: payload.color,
            sizes: payload.sizes,
            note: payload.note ?? '',
          },
        ]
      })
    },
    [],
  )

  const handleRequestSample = useCallback(
    (
      productId: string,
      payload: { color: string; sizes: string[]; note: string },
    ) => {
      setQuoteEntries((prev) => {
        const existing = prev.find((item) => item.id === productId)
        if (existing) {
          return prev.map((item) =>
            item.id === productId
              ? {
                  ...item,
                  color: payload.color,
                  sizes: payload.sizes,
                  note: item.note
                    ? item.note.includes(payload.note)
                      ? item.note
                      : `${item.note} · ${payload.note}`
                    : payload.note,
                }
              : item,
          )
        }
        const product = CATALOG_PRODUCTS.find((item) => item.id === productId)
        return [
          ...prev,
          {
            id: productId,
            qty: product?.moq ?? 200,
            color: payload.color,
            sizes: payload.sizes,
            note: payload.note,
          },
        ]
      })
      navigateTo('quote')
    },
    [navigateTo],
  )

  const handleAddAllToQuote = useCallback((productIds: string[]) => {
    setQuoteEntries((prev) => {
      const existingIds = new Set(prev.map((item) => item.id))
      const additions = productIds
        .filter((id) => !existingIds.has(id))
        .map((id) => createDefaultQuoteEntry(id))
      return additions.length > 0 ? [...prev, ...additions] : prev
    })
  }, [])

  const handleSetQuoteColor = useCallback((productId: string, color: string) => {
    setQuoteEntries((prev) =>
      prev.map((item) => (item.id === productId ? { ...item, color } : item)),
    )
  }, [])

  const handleToggleQuoteSize = useCallback((productId: string, size: string) => {
    setQuoteEntries((prev) =>
      prev.map((item) => {
        if (item.id !== productId) return item
        const has = item.sizes.includes(size)
        return {
          ...item,
          sizes: has ? item.sizes.filter((s) => s !== size) : [...item.sizes, size],
        }
      }),
    )
  }, [])

  const handleSetQuoteNote = useCallback((productId: string, note: string) => {
    setQuoteEntries((prev) =>
      prev.map((item) => (item.id === productId ? { ...item, note } : item)),
    )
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

  const goToCatalogFromAnywhere = useCallback(
    (setup: () => void) => {
      setup()
      if (activePage !== 'catalog') {
        navigateTo('catalog')
      }
    },
    [activePage, navigateTo],
  )

  const handleClearCatalogFilters = useCallback(() => {
    setSearchQuery('')
    setActiveCategory('all')
    setActiveSubCategory(null)
    setActiveFabric(null)
    setActiveQuickTag(null)
    setShowAllProducts(false)
  }, [])

  const handleResetFilters = useCallback(() => {
    handleClearCatalogFilters()
    if (activePage !== 'home') {
      navigateTo('home')
    }
  }, [activePage, handleClearCatalogFilters, navigateTo])

  const handleGoPrivateLabel = useCallback(() => {
    setActivePage('home')
    if (window.location.hash) {
      window.history.pushState(null, '', window.location.pathname)
    }
    window.setTimeout(() => {
      const target = document.getElementById('private-label')
      if (!target) return
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { duration: 0.95, offset: -120 })
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 80)
  }, [])

  const handleShowAllProducts = useCallback(() => {
    goToCatalogFromAnywhere(() => {
      setSearchQuery('')
      setActiveCategory('all')
      setActiveSubCategory(null)
      setActiveFabric(null)
      setActiveQuickTag(null)
      setShowAllProducts(true)
    })
  }, [goToCatalogFromAnywhere])

  const handleSelectCategory = useCallback(
    (category: CategoryKey) => {
      goToCatalogFromAnywhere(() => {
        setActiveCategory(category)
        setActiveSubCategory(null)
        setActiveQuickTag(null)
        setShowAllProducts(true)
      })
    },
    [goToCatalogFromAnywhere],
  )

  const handleSelectSubCategory = useCallback(
    (sub: SubCategoryKey | null) => {
      if (!sub) {
        setActiveSubCategory(null)
        return
      }
      goToCatalogFromAnywhere(() => {
        setActiveSubCategory(sub)
        setActiveCategory('all')
        setActiveQuickTag(null)
        setShowAllProducts(true)
      })
    },
    [goToCatalogFromAnywhere],
  )

  const handleSelectFabric = useCallback(
    (fabric: FabricKey | null) => {
      setActiveFabric(fabric)
      if (fabric) {
        goToCatalogFromAnywhere(() => {
          setShowAllProducts(true)
        })
      }
    },
    [goToCatalogFromAnywhere],
  )

  const handleSelectQuickTag = useCallback(
    (tag: QuickTagFilter | null) => {
      if (!tag) {
        setActiveQuickTag(null)
        return
      }
      goToCatalogFromAnywhere(() => {
        setActiveQuickTag(tag)
        setActiveCategory('all')
        setActiveSubCategory(null)
        setShowAllProducts(true)
      })
    },
    [goToCatalogFromAnywhere],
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

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      lenisRef.current?.resize()
    })
    return () => window.cancelAnimationFrame(id)
  }, [activePage, displayedCatalog.length, showAllProducts, savedProducts.length, quoteItems.length])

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
          if (val.trim()) {
            setShowAllProducts(true)
            if (activePage !== 'home') {
              navigateTo('home')
              window.setTimeout(() => scrollToCatalog(), 60)
            }
          }
        }}
        activePage={activePage}
        activeSubCategory={activeSubCategory}
        activeQuickTag={activeQuickTag}
        onSelectSubCategory={handleSelectSubCategory}
        onSelectQuickTag={handleSelectQuickTag}
        onShowAllProducts={handleShowAllProducts}
        onResetAll={handleResetFilters}
        savedCount={savedProducts.length}
        quoteCount={quoteItems.length}
        onOpenSaved={() => navigateTo('saved')}
        onOpenQuoteList={() => navigateTo('quote')}
      />

      {activePage === 'catalog' ? (
        <main key="catalog" className="flex-1 page-transition">
          <CatalogPage
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            activeSubCategory={activeSubCategory}
            activeFabric={activeFabric}
            activeQuickTag={activeQuickTag}
            savedIds={savedSet}
            quoteIds={quoteIdSet}
            onSelectSubCategory={setActiveSubCategory}
            onSelectFabric={setActiveFabric}
            onSelectQuickTag={setActiveQuickTag}
            onResetFilters={handleClearCatalogFilters}
            onToggleSave={handleToggleSave}
            onToggleQuote={handleToggleQuote}
            onOpenProduct={openProductPage}
            onGoHome={() => navigateTo('home')}
            onGoPrivateLabel={handleGoPrivateLabel}
            onOpenQuoteList={() => navigateTo('quote')}
          />
        </main>
      ) : activePage === 'product' ? (
        <main key={`product-${activeProduct.id}`} className="flex-1 page-transition">
          <ProductPage
            product={activeProduct}
            isSaved={savedSet.has(activeProduct.id)}
            inQuoteList={quoteIdSet.has(activeProduct.id)}
            savedIds={savedSet}
            quoteIds={quoteIdSet}
            onGoCatalog={handleShowAllProducts}
            onSelectCategory={handleSelectCategory}
            onToggleSave={handleToggleSave}
            onToggleQuote={handleToggleQuote}
            onConfigureQuote={handleConfigureQuote}
            onRequestSample={handleRequestSample}
            onOpenProduct={openProductPage}
            onOpenQuoteList={() => navigateTo('quote')}
          />
        </main>
      ) : activePage === 'saved' ? (
        <main key="saved" className="flex-1 page-transition">
          <SavedProductsPage
            savedProducts={savedProducts}
            popularProducts={popularProducts}
            savedIds={savedSet}
            quoteIds={quoteIdSet}
            onGoHome={() => navigateTo('home')}
            onBrowseCatalog={handleShowAllProducts}
            onToggleSave={handleToggleSave}
            onToggleQuote={handleToggleQuote}
            onAddAllToQuote={handleAddAllToQuote}
            onClearSaved={handleClearSaved}
            onOpenProduct={openProductPage}
          />
        </main>
      ) : activePage === 'quote' ? (
        <main key="quote" className="flex-1 page-transition">
          <QuoteListPage
            items={quoteItems}
            suggestedProducts={suggestedForQuote}
            popularProducts={popularProducts}
            savedIds={savedSet}
            quoteIds={quoteIdSet}
            onGoHome={() => navigateTo('home')}
            onBrowseCatalog={handleShowAllProducts}
            onUpdateQty={handleUpdateQuoteQty}
            onSetQty={handleSetQuoteQty}
            onSetColor={handleSetQuoteColor}
            onToggleSize={handleToggleQuoteSize}
            onSetNote={handleSetQuoteNote}
            onRemoveItem={handleRemoveQuoteItem}
            onClearItems={handleClearQuote}
            onToggleSave={handleToggleSave}
            onToggleQuote={handleToggleQuote}
            onOpenProduct={openProductPage}
          />
        </main>
      ) : (
      <main key="home" className="flex-1 page-transition">
        <HeroBanner
          featuredProducts={popularProducts}
          savedIds={savedSet}
          quoteIds={quoteIdSet}
          onBrowseCatalog={handleShowAllProducts}
          onRequestQuote={() => navigateTo('quote')}
          onToggleSave={handleToggleSave}
          onAddToQuote={handleToggleQuote}
          onOpenProduct={openProductPage}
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
                    onOpenProduct={openProductPage}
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

        <PromoBanner onRequestQuote={() => navigateTo('quote')} />

        <FabricsSection
          activeFabric={activeFabric}
          onSelectFabric={handleSelectFabric}
          onShowAllProducts={handleShowAllProducts}
        />

        <section
          aria-labelledby="popular-grid-title"
          className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-16 sm:pb-[88px]"
        >
          <Reveal>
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
                  onOpenProduct={openProductPage}
                />
              ))}
            </div>
          </Reveal>
        </section>
      </main>
      )}

      <Footer
        onSelectSubCategory={handleSelectSubCategory}
        onOpenQuoteList={() => navigateTo('quote')}
        onScrollTop={scrollToTop}
      />
    </div>
  )
}

export default function App() {
  return (
    <LocaleProvider>
      <PageTransitionProvider>
        <AppShell />
      </PageTransitionProvider>
    </LocaleProvider>
  )
}
