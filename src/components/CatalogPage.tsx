import { useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import {
  ArrowRight,
  Check,
  Heart,
  LayoutGrid,
  Plus,
  RotateCcw,
  Search,
  Shirt,
  X,
} from 'lucide-react'
import { useLocale } from '../context/useLocale'
import { usePageTransition } from '../context/usePageTransition'
import {
  CATALOG_PRODUCTS,
  FABRIC_KEYS,
  SUBCATEGORY_KEYS,
  formatPriceFrom,
  formatProductCount,
  type CatalogProduct,
  type FabricKey,
  type Locale,
  type SubCategoryKey,
} from '../data/catalogData'
import { useSparkleParallaxFallback } from '../hooks/useSparkleParallaxFallback'
import { FilterDropdown } from './FilterDropdown'
import type { QuickTagFilter } from './Header'
import { ProductCard } from './ProductCard'
import { Reveal } from './Reveal'

const STAR_PATH =
  'M12 0C12.6 7 17 11.4 24 12C17 12.6 12.6 17 12 24C11.4 17 7 12.6 0 12C7 11.4 11.4 7 12 0Z'

const WIND_LINES = [
  { top: '17.5%', width: 190, thickness: 2.5, from: '90%', to: '-70%', dur: '740ms', delay: '0ms', opacity: 0.94 },
  { top: '24%', width: 135, thickness: 2, from: '82%', to: '-72%', dur: '700ms', delay: '95ms', opacity: 0.78 },
  { top: '31.5%', width: 220, thickness: 2, from: '88%', to: '-70%', dur: '760ms', delay: '40ms', opacity: 0.75 },
  { top: '46.5%', width: 245, thickness: 3, from: '80%', to: '-70%', dur: '720ms', delay: '20ms', opacity: 1 },
  { top: '60%', width: 200, thickness: 2.5, from: '88%', to: '-70%', dur: '750ms', delay: '75ms', opacity: 0.88 },
  { top: '73.5%', width: 170, thickness: 2.5, from: '82%', to: '-70%', dur: '710ms', delay: '120ms', opacity: 0.9 },
  { top: '86%', width: 210, thickness: 2, from: '92%', to: '-70%', dur: '770ms', delay: '55ms', opacity: 0.72 },
] as const

type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'moq-asc'

const SIZE_FILTER_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const
const MOQ_FILTER_OPTIONS = [200, 250, 300] as const

const FABRIC_WEAVES: Array<{ key: FabricKey; color: string }> = [
  { key: 'combed-jersey', color: '#2F6BFF' },
  { key: 'lacoste-pique', color: '#14308F' },
  { key: 'french-terry', color: '#6B9BFF' },
  { key: 'brushed-fleece', color: '#B9C2D6' },
]

interface CatalogPageCopy {
  home: string
  subtitleSuffix: string
  searchPlaceholder: string
  searchBtn: string
  itemsSuffix: string
  allLabel: string
  allOption: string
  fabric: string
  color: string
  size: string
  minOrder: string
  service: string
  sortPrefix: string
  sortNewest: string
  sortPriceAsc: string
  sortPriceDesc: string
  sortMoqAsc: string
  upToPrefix: string
  viewAll: string
  featured: string
  addToQuote: string
  inQuote: string
  privateLabelBadge: string
  privateLabelCardTitle: string
  howItWorks: string
  shopByFabric: string
  bottomsSleepwearTitle: string
  ownDesignTitle: string
  ownDesignText: string
  uploadTechPack: string
  loadMore: string
  showingPrefix: string
  ofWord: string
  ctaTitle: string
  ctaButton: string
  filteredTitle: string
  resetFilters: string
  photoLabel: string
}

const CATALOG_PAGE_COPY: Record<Locale, CatalogPageCopy> = {
  en: {
    home: 'Home',
    subtitleSuffix: 'knitwear products, made to your specification in Tashkent.',
    searchPlaceholder: 'What do you want to make? Hoodie, polo, MT-101…',
    searchBtn: 'Search',
    itemsSuffix: 'items',
    allLabel: 'All',
    allOption: 'All options',
    fabric: 'Fabric',
    color: 'Color',
    size: 'Size',
    minOrder: 'Minimum order',
    service: 'Service',
    sortPrefix: 'Sort',
    sortNewest: 'Newest',
    sortPriceAsc: 'Price: Low to High',
    sortPriceDesc: 'Price: High to Low',
    sortMoqAsc: 'MOQ: Low to High',
    upToPrefix: 'Up to',
    viewAll: 'View all',
    featured: 'Featured',
    addToQuote: 'Add to quote list',
    inQuote: 'In quote list',
    privateLabelBadge: 'Private label',
    privateLabelCardTitle: 'Any of these with your own label.',
    howItWorks: 'How it works',
    shopByFabric: 'Shop by fabric',
    bottomsSleepwearTitle: 'Bottoms & sleepwear',
    ownDesignTitle: 'Have your own design?',
    ownDesignText:
      'Send your tech pack and we will quote it, even if it is not in the catalog.',
    uploadTechPack: 'Upload tech pack',
    loadMore: 'Load more products',
    showingPrefix: 'Showing',
    ofWord: 'of',
    ctaTitle: 'Can’t find it? We’ll make it.',
    ctaButton: 'Request a quote',
    filteredTitle: 'Matching products',
    resetFilters: 'Reset filters',
    photoLabel: 'photo',
  },
  ru: {
    home: 'Главная',
    subtitleSuffix: 'трикотажных моделей, шьём по вашему ТЗ в Ташкенте.',
    searchPlaceholder: 'Что хотите пошить? Худи, поло, MT-101…',
    searchBtn: 'Найти',
    itemsSuffix: 'мод.',
    allLabel: 'Все',
    allOption: 'Все варианты',
    fabric: 'Ткань',
    color: 'Цвет',
    size: 'Размер',
    minOrder: 'Мин. заказ',
    service: 'Услуга',
    sortPrefix: 'Сортировка',
    sortNewest: 'Новые',
    sortPriceAsc: 'Цена: по возрастанию',
    sortPriceDesc: 'Цена: по убыванию',
    sortMoqAsc: 'MOQ: от меньшего',
    upToPrefix: 'До',
    viewAll: 'Смотреть все',
    featured: 'Хит',
    addToQuote: 'В запрос КП',
    inQuote: 'В списке',
    privateLabelBadge: 'Private label',
    privateLabelCardTitle: 'Любая модель под вашим брендом.',
    howItWorks: 'Как это работает',
    shopByFabric: 'Подбор по ткани',
    bottomsSleepwearTitle: 'Низ и пижамы',
    ownDesignTitle: 'Есть свой дизайн?',
    ownDesignText:
      'Отправьте техзадание — рассчитаем стоимость, даже если модели нет в каталоге.',
    uploadTechPack: 'Отправить ТЗ',
    loadMore: 'Показать ещё',
    showingPrefix: 'Показано',
    ofWord: 'из',
    ctaTitle: 'Не нашли нужное? Пошьём.',
    ctaButton: 'Запросить расчёт',
    filteredTitle: 'Найденные модели',
    resetFilters: 'Сбросить фильтры',
    photoLabel: 'фото',
  },
  uz: {
    home: 'Bosh sahifa',
    subtitleSuffix: 'ta trikotaj mahsulot, Toshkentda sizning talabingiz bo‘yicha tikiladi.',
    searchPlaceholder: 'Nima tikmoqchisiz? Xudi, polo, MT-101…',
    searchBtn: 'Qidirish',
    itemsSuffix: 'ta',
    allLabel: 'Barchasi',
    allOption: 'Barcha variantlar',
    fabric: 'Mato',
    color: 'Rang',
    size: 'O‘lcham',
    minOrder: 'Minimal buyurtma',
    service: 'Xizmat',
    sortPrefix: 'Saralash',
    sortNewest: 'Yangi',
    sortPriceAsc: 'Narx: arzondan qimmatga',
    sortPriceDesc: 'Narx: qimmatdan arzonga',
    sortMoqAsc: 'MOQ: kamidan ko‘piga',
    upToPrefix: 'Gacha',
    viewAll: 'Barchasini ko‘rish',
    featured: 'Tanlangan',
    addToQuote: 'Ro‘yxatga qo‘shish',
    inQuote: 'Ro‘yxatda',
    privateLabelBadge: 'Private label',
    privateLabelCardTitle: 'Istalgan modelni o‘z brendingiz bilan.',
    howItWorks: 'Qanday ishlaydi',
    shopByFabric: 'Mato bo‘yicha tanlash',
    bottomsSleepwearTitle: 'Shim va pijamalar',
    ownDesignTitle: 'O‘z dizayningiz bormi?',
    ownDesignText:
      'Texnik topshiriq yuboring — katalogda bo‘lmasa ham hisoblab beramiz.',
    uploadTechPack: 'Texnik topshiriq yuborish',
    loadMore: 'Yana ko‘rsatish',
    showingPrefix: 'Ko‘rsatilmoqda',
    ofWord: 'dan',
    ctaTitle: 'Topa olmadingizmi? Tikib beramiz.',
    ctaButton: 'Narx so‘rash',
    filteredTitle: 'Mos mahsulotlar',
    resetFilters: 'Filtrlarni tozalash',
    photoLabel: 'rasm',
  },
}

interface CatalogPageProps {
  searchQuery: string
  onSearchChange: (q: string) => void
  activeSubCategory: SubCategoryKey | null
  activeFabric: FabricKey | null
  activeQuickTag: QuickTagFilter | null
  savedIds: Set<string>
  quoteIds: Set<string>
  onSelectSubCategory: (sub: SubCategoryKey | null) => void
  onSelectFabric: (fabric: FabricKey | null) => void
  onSelectQuickTag: (tag: QuickTagFilter | null) => void
  onResetFilters: () => void
  onToggleSave: (productId: string) => void
  onToggleQuote: (productId: string) => void
  onOpenProduct: (product: CatalogProduct) => void
  onGoHome: () => void
  onGoPrivateLabel: () => void
  onOpenQuoteList: () => void
}

function parsePrice(priceFrom: string): number {
  const num = parseFloat(priceFrom.replace(/[^0-9.]/g, ''))
  return Number.isFinite(num) ? num : 0
}

function productMatchesSize(sizeRange: string, target: string): boolean {
  const order = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
  const parts = sizeRange.split(/[–-]/).map((s) => s.trim().toUpperCase())
  if (parts.length !== 2) return sizeRange.toUpperCase().includes(target)
  const start = order.indexOf(parts[0])
  const end = order.indexOf(parts[1])
  const idx = order.indexOf(target)
  if (start === -1 || end === -1 || idx === -1) return false
  return idx >= start && idx <= end
}

export function CatalogPage({
  searchQuery,
  onSearchChange,
  activeSubCategory,
  activeFabric,
  activeQuickTag,
  savedIds,
  quoteIds,
  onSelectSubCategory,
  onSelectFabric,
  onSelectQuickTag,
  onResetFilters,
  onToggleSave,
  onToggleQuote,
  onOpenProduct,
  onGoHome,
  onGoPrivateLabel,
  onOpenQuoteList,
}: CatalogPageProps) {
  const { locale, copy } = useLocale()
  const cp = CATALOG_PAGE_COPY[locale]

  const heroRef = useRef<HTMLElement>(null)
  const resultsRef = useRef<HTMLElement>(null)
  const ctaCardRef = useRef<HTMLDivElement>(null)
  const { triggerCardExpand } = usePageTransition()
  useSparkleParallaxFallback(heroRef)

  const [ctaLaunching, setCtaLaunching] = useState(false)
  const [activeColor, setActiveColor] = useState<string | null>(null)
  const [activeSize, setActiveSize] = useState<string | null>(null)
  const [maxMoq, setMaxMoq] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<SortKey>('newest')
  const [showAllBottoms, setShowAllBottoms] = useState(false)
  const [groupFilter, setGroupFilter] = useState<'all' | 'tops' | 'bottoms'>('all')

  const uniqueColors = useMemo(() => {
    const seen = new Set<string>()
    const list: string[] = []
    for (const p of CATALOG_PRODUCTS) {
      for (const hex of p.colorSwatches) {
        if (!seen.has(hex)) {
          seen.add(hex)
          list.push(hex)
        }
      }
    }
    return list
  }, [])

  const hasAnyFilter = Boolean(
    searchQuery.trim() ||
      activeSubCategory ||
      activeFabric ||
      activeQuickTag ||
      activeColor ||
      activeSize ||
      maxMoq ||
      groupFilter !== 'all' ||
      sortBy !== 'newest',
  )

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const moqLimit = maxMoq ? parseInt(maxMoq, 10) : null

    const list = CATALOG_PRODUCTS.filter((product) => {
      if (groupFilter === 'tops' && product.categoryKey !== 'tops') return false
      if (groupFilter === 'bottoms' && product.categoryKey === 'tops') return false
      if (activeSubCategory && product.subCategory !== activeSubCategory) return false
      if (activeFabric && product.fabricKey !== activeFabric) return false
      if (activeQuickTag === 'new' && !product.isNew) return false
      if (activeQuickTag === 'popular' && !product.isPopular) return false
      if (activeQuickTag === 'private-label' && !product.isPrivateLabel) return false
      if (activeColor && !product.colorSwatches.includes(activeColor)) return false
      if (activeSize && !productMatchesSize(product.sizes, activeSize)) return false
      if (moqLimit && product.moq > moqLimit) return false
      if (q) {
        const subName = copy.subCategories[product.subCategory].toLowerCase()
        const fabName = copy.fabrics[product.fabricKey].toLowerCase()
        const matches =
          product.code.toLowerCase().includes(q) ||
          subName.includes(q) ||
          fabName.includes(q) ||
          product.gsm.toLowerCase().includes(q)
        if (!matches) return false
      }
      return true
    })

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => parsePrice(a.priceFrom) - parsePrice(b.priceFrom))
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => parsePrice(b.priceFrom) - parsePrice(a.priceFrom))
    }
    if (sortBy === 'moq-asc') {
      return [...list].sort((a, b) => a.moq - b.moq)
    }
    return [...list].sort((a, b) => Number(b.isNew) - Number(a.isNew))
  }, [
    activeColor,
    activeFabric,
    activeQuickTag,
    activeSize,
    activeSubCategory,
    copy,
    groupFilter,
    maxMoq,
    searchQuery,
    sortBy,
  ])

  const topsProducts = useMemo(
    () => CATALOG_PRODUCTS.filter((p) => p.categoryKey === 'tops'),
    [],
  )
  const featuredTop = useMemo(
    () => topsProducts.find((p) => p.id === 'mt-104') ?? topsProducts[0],
    [topsProducts],
  )
  const secondaryTops = useMemo(
    () => topsProducts.filter((p) => p.id !== featuredTop?.id).slice(0, 6),
    [topsProducts, featuredTop],
  )
  const bottomsSleepwearProducts = useMemo(
    () => CATALOG_PRODUCTS.filter((p) => p.categoryKey !== 'tops'),
    [],
  )
  const visibleBottoms = showAllBottoms
    ? bottomsSleepwearProducts
    : bottomsSleepwearProducts.slice(0, 2)

  function handleResetAllLocal() {
    onResetFilters()
    setActiveColor(null)
    setActiveSize(null)
    setMaxMoq(null)
    setSortBy('newest')
    setGroupFilter('all')
    setShowAllBottoms(false)
  }

  function scrollToResults() {
    window.requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  function handleHeroSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    scrollToResults()
  }

  function handleCtaLaunch() {
    if (ctaLaunching) return
    const rect = ctaCardRef.current?.getBoundingClientRect()
    const expandRect = rect
      ? {
          top: Math.max(0, Math.round(rect.top)),
          right: Math.max(0, Math.round(window.innerWidth - rect.right)),
          bottom: Math.max(0, Math.round(window.innerHeight - rect.bottom)),
          left: Math.max(0, Math.round(rect.left)),
        }
      : { top: 200, right: 120, bottom: 200, left: 120 }

    const animated = triggerCardExpand(expandRect, onOpenQuoteList)
    if (animated) {
      setCtaLaunching(true)
    }
  }

  const showingCount = showAllBottoms
    ? CATALOG_PRODUCTS.length
    : Math.min(CATALOG_PRODUCTS.length, 1 + secondaryTops.length + visibleBottoms.length)

  return (
    <div className="flex-1">
      {/* Gradient Hero */}
      <section
        ref={heroRef}
        style={{ background: 'var(--hero-section-bg)' }}
        className="relative z-0 isolate overflow-hidden w-full -mt-7 sm:-mt-10 pt-[70px] sm:pt-[96px] lg:pt-[112px] pb-[152px] sm:pb-[168px]"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute left-0 top-0 -z-10 w-[240px] lg:w-[260px] h-auto aspect-square [transform:translate(-45%,-25%)_rotate(-18deg)] sparkle-parallax-left"
        >
          <path fill="#FFFFFF" fillOpacity="0.1" d={STAR_PATH} />
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute right-[6%] top-0 -z-10 w-[240px] lg:w-[300px] h-auto aspect-square [transform:translateY(-30%)_rotate(16deg)] sparkle-parallax-right"
        >
          <path
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.45"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            d={STAR_PATH}
          />
        </svg>

        <div className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 text-white">
          <nav aria-label="Breadcrumb" className="text-[14px] text-[#DDE8FF] mb-5">
            <button
              type="button"
              onClick={onGoHome}
              className="bg-transparent border-0 p-0 text-[#DDE8FF] hover:text-white cursor-pointer font-[inherit] text-[14px] transition-colors"
            >
              {cp.home}
            </button>{' '}
            <span aria-hidden="true">/</span>{' '}
            <span className="text-white">{copy.common.catalog}</span>
          </nav>

          <div className="flex flex-wrap gap-6 justify-between items-end mb-8">
            <h1 className="m-0 font-heading font-extrabold text-[clamp(52px,9vw,124px)] leading-[0.95] tracking-[-0.04em] text-white">
              {copy.common.catalog}
            </h1>
            <p className="m-0 text-[16px] sm:text-[18px] leading-[1.55] text-[#DDE8FF] max-w-[360px]">
              {CATALOG_PRODUCTS.length} {cp.subtitleSuffix}
            </p>
          </div>

          <form
            onSubmit={handleHeroSearchSubmit}
            className="flex items-center gap-2 sm:gap-3 bg-white rounded-[20px] p-1.5 sm:p-2 pl-4 sm:pl-5 text-[#56627A] shadow-[0_14px_36px_rgba(11,18,32,0.18)]"
          >
            <Search className="w-5 h-5 sm:w-[22px] sm:h-[22px] shrink-0" aria-hidden="true" />
            <label htmlFor="catalog-hero-search" className="visually-hidden">
              {copy.common.searchLabel}
            </label>
            <input
              id="catalog-hero-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={cp.searchPlaceholder}
              className="flex-1 min-w-0 border-0 outline-none focus:outline-none focus-visible:outline-none bg-transparent text-[#0B1220] placeholder:text-[#56627A] font-[inherit] text-[15px] sm:text-[17px] h-11 sm:h-12"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label={copy.common.clearSearch}
                className="border-0 bg-transparent text-[#56627A] hover:text-[#0B1220] cursor-pointer p-1.5"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="submit"
              className="border-0 bg-[#2F6BFF] hover:bg-[#255BE6] text-white font-semibold text-[14px] sm:text-[15px] px-4 sm:px-7 py-2.5 sm:py-3 rounded-[12px] cursor-pointer whitespace-nowrap transition-colors"
            >
              {cp.searchBtn}
            </button>
          </form>
        </div>
      </section>

      {/* Rounded Arch Divider */}
      <div
        aria-hidden="true"
        className="relative z-[1] h-10 -mt-10 bg-[var(--bg)] rounded-t-[40px]"
      />

      {/* Overlapping Category Thumbnail Strip */}
      <section
        aria-label={copy.sections.categoriesTitle}
        className="w-full max-w-[1200px] mx-auto box-border relative z-[2] -mt-[128px] px-4 sm:px-8 pb-7 sm:pb-8"
      >
        <div className="flex overflow-x-auto no-scrollbar gap-2.5 pb-2 -mx-4 px-4 lg:mx-0 lg:px-0 lg:pb-0 lg:grid lg:grid-cols-7 lg:gap-3 lg:overflow-visible">
          {/* All card */}
          <button
            type="button"
            aria-current={activeSubCategory === null && groupFilter === 'all' ? 'true' : undefined}
            onClick={() => {
              onSelectSubCategory(null)
              setGroupFilter('all')
            }}
            style={{ boxShadow: '0 14px 32px rgba(11,18,32,0.14)' }}
            className={`shrink-0 w-[132px] lg:w-auto flex flex-col gap-2.5 text-left box-border p-2 rounded-[20px] border cursor-pointer transition-[border-color,background-color,transform] duration-150 ${
              activeSubCategory === null && groupFilter === 'all'
                ? 'bg-[#2F6BFF] border-[#2F6BFF] text-white'
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text)] hover:border-[var(--accent)]'
            }`}
          >
            <div
              className={`w-full aspect-square rounded-[12px] flex items-center justify-center ${
                activeSubCategory === null && groupFilter === 'all'
                  ? 'bg-white/18 text-white'
                  : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
              }`}
            >
              <LayoutGrid className="w-7 h-7" strokeWidth={1.6} aria-hidden="true" />
            </div>
            <span className="px-1.5 pb-1 block">
              <span className="block font-heading font-bold text-[15px] leading-tight">
                {cp.allLabel}
              </span>
              <span
                className={`block text-[12px] mt-0.5 ${
                  activeSubCategory === null && groupFilter === 'all'
                    ? 'text-[#DDE8FF]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {CATALOG_PRODUCTS.length} {cp.itemsSuffix}
              </span>
            </span>
          </button>

          {SUBCATEGORY_KEYS.map((sub) => {
            const count = CATALOG_PRODUCTS.filter((p) => p.subCategory === sub).length
            const isActive = activeSubCategory === sub
            return (
              <button
                key={sub}
                type="button"
                aria-current={isActive ? 'true' : undefined}
                onClick={() => {
                  onSelectSubCategory(isActive ? null : sub)
                  setGroupFilter('all')
                  scrollToResults()
                }}
                style={{ boxShadow: '0 14px 32px rgba(11,18,32,0.14)' }}
                className={`shrink-0 w-[132px] lg:w-auto flex flex-col gap-2.5 text-left box-border p-2 rounded-[20px] border cursor-pointer transition-[border-color,background-color,transform] duration-150 ${
                  isActive
                    ? 'bg-[#2F6BFF] border-[#2F6BFF] text-white'
                    : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text)] hover:border-[var(--accent)]'
                }`}
              >
                <div
                  className={`w-full aspect-square rounded-[12px] flex flex-col items-center justify-center gap-1 ${
                    isActive
                      ? 'bg-white/18 text-white'
                      : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  <Shirt className="w-7 h-7 opacity-65" strokeWidth={1.5} aria-hidden="true" />
                  <span className="text-[11px] opacity-75">{cp.photoLabel}</span>
                </div>
                <span className="px-1.5 pb-1 block min-w-0">
                  <span className="block font-heading font-bold text-[15px] leading-tight truncate">
                    {copy.subCategories[sub]}
                  </span>
                  <span
                    className={`block text-[12px] mt-0.5 ${
                      isActive ? 'text-[#DDE8FF]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {count} {cp.itemsSuffix}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Sticky Filter & Sort Bar */}
      <section
        ref={resultsRef}
        className="w-full max-w-[1200px] mx-auto box-border lg:sticky lg:top-[128px] z-30 px-4 sm:px-8 mb-8 sm:mb-12"
      >
        <div
          style={{ boxShadow: '0 10px 28px rgba(11,18,32,0.10)' }}
          className="flex flex-wrap gap-2 items-center bg-[var(--surface)] border border-[var(--border)] rounded-[20px] p-2.5"
        >
          <FilterDropdown
            label={cp.fabric}
            value={activeFabric}
            allLabel={cp.allOption}
            options={FABRIC_KEYS.map((key) => ({
              value: key,
              label: copy.fabrics[key],
            }))}
            onChange={(val) => onSelectFabric(val as FabricKey | null)}
          />

          <FilterDropdown
            label={cp.color}
            value={activeColor}
            allLabel={cp.allOption}
            options={uniqueColors.map((hex) => ({
              value: hex,
              label: copy.colorNames[hex] ?? hex,
              swatchHex: hex,
            }))}
            onChange={setActiveColor}
          />

          <FilterDropdown
            label={cp.size}
            value={activeSize}
            allLabel={cp.allOption}
            options={SIZE_FILTER_OPTIONS.map((sz) => ({
              value: sz,
              label: sz,
            }))}
            onChange={setActiveSize}
          />

          <FilterDropdown
            label={cp.minOrder}
            value={maxMoq}
            allLabel={cp.allOption}
            options={MOQ_FILTER_OPTIONS.map((moq) => ({
              value: String(moq),
              label: `${cp.upToPrefix} ${moq} ${copy.common.pcsSuffix}`,
            }))}
            onChange={setMaxMoq}
          />

          <FilterDropdown
            label={cp.service}
            value={activeQuickTag}
            allLabel={cp.allOption}
            options={[
              { value: 'new', label: copy.common.newTag },
              { value: 'popular', label: copy.common.popularTag },
              { value: 'private-label', label: copy.common.privateLabelTag },
            ]}
            onChange={(val) => onSelectQuickTag(val as QuickTagFilter | null)}
          />

          {/* Removable Active Chips (for filters without a dedicated dropdown) */}
          {activeSubCategory && (
            <button
              type="button"
              onClick={() => onSelectSubCategory(null)}
              className="inline-flex items-center gap-1.5 h-[42px] sm:h-[44px] px-3.5 rounded-[12px] border-0 bg-[var(--icon-chip-bg)] text-[var(--accent-text)] font-semibold text-[14px] cursor-pointer"
            >
              <span>{copy.subCategories[activeSubCategory]}</span>
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
          {groupFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setGroupFilter('all')}
              className="inline-flex items-center gap-1.5 h-[42px] sm:h-[44px] px-3.5 rounded-[12px] border-0 bg-[var(--icon-chip-bg)] text-[var(--accent-text)] font-semibold text-[14px] cursor-pointer"
            >
              <span>
                {groupFilter === 'tops' ? copy.categories.tops : cp.bottomsSleepwearTitle}
              </span>
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}

          <span className="flex-1 hidden md:block" aria-hidden="true" />

          <FilterDropdown
            label={cp.sortPrefix}
            prefix={cp.sortPrefix}
            value={sortBy}
            allLabel={cp.sortNewest}
            align="right"
            options={[
              { value: 'newest', label: cp.sortNewest },
              { value: 'price-asc', label: cp.sortPriceAsc },
              { value: 'price-desc', label: cp.sortPriceDesc },
              { value: 'moq-asc', label: cp.sortMoqAsc },
            ]}
            onChange={(val) => setSortBy((val as SortKey) || 'newest')}
          />
        </div>
      </section>

      {hasAnyFilter ? (
        /* Filtered Results View */
        <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-16 sm:pb-20">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="m-0 font-heading font-extrabold text-[clamp(26px,3.2vw,36px)] tracking-[-0.02em] text-[var(--text)]">
              {cp.filteredTitle} ({filteredProducts.length})
            </h2>
            <button
              type="button"
              onClick={handleResetAllLocal}
              className="inline-flex items-center gap-2 cursor-pointer rounded-[12px] border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] px-4 py-2.5 text-[14px] font-medium text-[var(--text)] transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{cp.resetFilters}</span>
            </button>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] px-6 py-14 text-center">
              <p className="m-0 mb-4 text-[15px] text-[var(--text-secondary)]">
                {copy.common.noResults}
              </p>
              <button
                type="button"
                onClick={handleResetAllLocal}
                className="inline-flex items-center gap-2 cursor-pointer rounded-[12px] border-0 bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>{cp.resetFilters}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {filteredProducts.map((product) => (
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
      ) : (
        <>
          {/* Section 01 — Tops */}
          <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-16 sm:pb-[72px]">
            <div className="flex flex-wrap gap-4 justify-between items-end mb-6">
              <div className="flex items-end gap-4 sm:gap-5">
                <span
                  aria-hidden="true"
                  style={{
                    backgroundImage: 'var(--catalog-numeral-bg)',
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent',
                  }}
                  className="font-heading font-extrabold text-[64px] sm:text-[96px] leading-[0.85] tracking-[-0.05em]"
                >
                  01
                </span>
                <div>
                  <h2 className="m-0 font-heading font-extrabold text-[28px] sm:text-[36px] tracking-[-0.02em] text-[var(--text)]">
                    {copy.categories.tops}
                  </h2>
                  <p className="m-0 text-[var(--text-muted)]">
                    {formatProductCount(topsProducts.length, copy)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setGroupFilter('tops')
                  scrollToResults()
                }}
                className="inline-flex items-center gap-2 bg-transparent border-0 p-0 text-[var(--text)] hover:text-[var(--accent-text)] font-semibold text-[15px] cursor-pointer transition-colors"
              >
                <span>{cp.viewAll}</span>
                <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {/* Featured 2x2 Card */}
              {featuredTop && (
                <article className="col-span-2 lg:row-span-2 relative bg-[var(--surface)] border border-[var(--border)] rounded-[24px] sm:rounded-[28px] p-2 flex flex-col min-h-[380px] sm:min-h-[540px]">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(featuredTop)}
                    aria-label={`${copy.subCategories[featuredTop.subCategory]} · ${featuredTop.code}`}
                    className="w-full flex-1 min-h-[240px] sm:min-h-[400px] bg-[var(--surface-subtle)] border-0 rounded-[16px] sm:rounded-[20px] flex flex-col items-center justify-center gap-2 text-[var(--text-muted)] cursor-pointer hover:opacity-95 transition-opacity"
                  >
                    <Shirt className="w-16 h-16 opacity-35" strokeWidth={1.3} aria-hidden="true" />
                    <span className="text-[14px] font-medium">
                      {copy.subCategories[featuredTop.subCategory]} · {featuredTop.code}
                    </span>
                    <span className="text-[13px] opacity-75">
                      {formatPriceFrom(locale, copy, featuredTop.priceFrom)}
                    </span>
                  </button>

                  <span className="absolute left-5 top-5 bg-[#2F6BFF] text-white text-[13px] font-semibold px-3 py-1.5 rounded-[8px] pointer-events-none">
                    {cp.featured}
                  </span>

                  <button
                    type="button"
                    aria-label={
                      savedIds.has(featuredTop.id)
                        ? `${copy.common.unsaveItem} ${copy.subCategories[featuredTop.subCategory]}`
                        : `${copy.common.saveItem} ${copy.subCategories[featuredTop.subCategory]}`
                    }
                    aria-pressed={savedIds.has(featuredTop.id)}
                    onClick={() => onToggleSave(featuredTop.id)}
                    className={`absolute top-4 right-4 w-11 h-11 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center cursor-pointer p-0 transition-colors ${
                      savedIds.has(featuredTop.id)
                        ? 'text-rose-500 border-rose-400/50'
                        : 'text-[var(--text)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <Heart
                      className={`w-5 h-5 ${savedIds.has(featuredTop.id) ? 'fill-current' : ''}`}
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                  </button>

                  <div className="flex flex-wrap justify-between items-center gap-3 px-3 sm:px-4 pt-4 sm:pt-5 pb-2.5 sm:pb-3">
                    <div>
                      <button
                        type="button"
                        onClick={() => onOpenProduct(featuredTop)}
                        className="m-0 bg-transparent border-0 p-0 text-left font-heading font-extrabold text-[22px] sm:text-[28px] tracking-[-0.02em] text-[var(--text)] hover:text-[var(--accent-text)] cursor-pointer transition-colors"
                      >
                        {copy.subCategories[featuredTop.subCategory]} · {featuredTop.code}
                      </button>
                      <p className="m-0 mt-0.5 text-[14px] text-[var(--text-muted)]">
                        {copy.fabrics[featuredTop.fabricKey]} · {featuredTop.gsm} ·{' '}
                        {copy.common.moqPrefix} {featuredTop.moq} {copy.common.pcsSuffix}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleQuote(featuredTop.id)}
                      className={`inline-flex items-center gap-2 border-0 font-semibold text-[14px] sm:text-[15px] px-5 py-3.5 rounded-[12px] cursor-pointer whitespace-nowrap transition-colors ${
                        quoteIds.has(featuredTop.id)
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : 'bg-[#2F6BFF] hover:bg-[#255BE6] text-white'
                      }`}
                    >
                      <span>
                        {quoteIds.has(featuredTop.id) ? cp.inQuote : cp.addToQuote}
                      </span>
                      {quoteIds.has(featuredTop.id) ? (
                        <Check className="w-[18px] h-[18px]" aria-hidden="true" />
                      ) : (
                        <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </article>
              )}

              {/* 6 Tops Product Cards */}
              {secondaryTops.map((product) => (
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

              {/* 2-Col Private Label Card */}
              <div
                style={{
                  background:
                    'linear-gradient(115deg, #2F6BFF 0%, #1F4FD8 45%, #0B1220 100%)',
                }}
                className="col-span-2 relative isolate overflow-hidden rounded-[24px] sm:rounded-[28px] p-6 sm:p-8 box-border text-white flex flex-col justify-between gap-7"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="pointer-events-none absolute right-0 top-0 -z-10 w-[220px] h-[220px] [transform:translate(25%,-30%)_rotate(20deg)]"
                >
                  <path fill="#FFFFFF" fillOpacity="0.14" d={STAR_PATH} />
                </svg>

                <span className="self-start bg-white/16 text-[13px] font-medium px-3 py-1.5 rounded-[12px]">
                  {cp.privateLabelBadge}
                </span>

                <div>
                  <p className="m-0 mb-4 font-heading font-extrabold text-[clamp(24px,3vw,38px)] leading-[1.08] tracking-[-0.03em] text-white max-w-[380px]">
                    {cp.privateLabelCardTitle}
                  </p>
                  <button
                    type="button"
                    onClick={onGoPrivateLabel}
                    className="inline-block border-0 bg-white hover:bg-[#F3F6FD] text-[#0B1220] font-semibold text-[15px] px-5 py-3 rounded-[12px] cursor-pointer transition-colors"
                  >
                    {cp.howItWorks}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Shop by fabric */}
          <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-16 sm:pb-[72px]">
            <Reveal>
              <h2 className="m-0 mb-5 font-heading font-extrabold text-[26px] sm:text-[28px] tracking-[-0.02em] text-[var(--text)]">
                {cp.shopByFabric}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {FABRIC_WEAVES.map(({ key, color }) => {
                  const items = CATALOG_PRODUCTS.filter((p) => p.fabricKey === key)
                  const gsm = items[0]?.gsm ?? '180 GSM'
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        onSelectFabric(key)
                        scrollToResults()
                      }}
                      className="flex items-center gap-4 text-left bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] rounded-[20px] p-5 text-[var(--text)] cursor-pointer transition-colors"
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          background: `repeating-linear-gradient(45deg, ${color} 0 3px, transparent 3px 7px), repeating-linear-gradient(-45deg, ${color} 0 3px, transparent 3px 7px)`,
                        }}
                        className="w-14 h-14 rounded-[12px] shrink-0"
                      />
                      <span className="min-w-0">
                        <span className="block font-heading font-bold text-[16px] text-[var(--text)] truncate">
                          {copy.fabrics[key]}
                        </span>
                        <span className="block text-[13px] text-[var(--text-muted)] mt-0.5">
                          {gsm} · {items.length} {cp.itemsSuffix}
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </Reveal>
          </section>

          {/* Section 02 — Bottoms & sleepwear */}
          <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-10">
            <Reveal>
              <div className="flex flex-wrap gap-4 justify-between items-end mb-6">
                <div className="flex items-end gap-4 sm:gap-5">
                  <span
                    aria-hidden="true"
                    style={{
                      backgroundImage: 'var(--catalog-numeral-bg)',
                      WebkitBackgroundClip: 'text',
                      backgroundClip: 'text',
                      color: 'transparent',
                    }}
                    className="font-heading font-extrabold text-[64px] sm:text-[96px] leading-[0.85] tracking-[-0.05em]"
                  >
                    02
                  </span>
                  <div>
                    <h2 className="m-0 font-heading font-extrabold text-[28px] sm:text-[36px] tracking-[-0.02em] text-[var(--text)]">
                      {cp.bottomsSleepwearTitle}
                    </h2>
                    <p className="m-0 text-[var(--text-muted)]">
                      {formatProductCount(bottomsSleepwearProducts.length, copy)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setGroupFilter('bottoms')
                    scrollToResults()
                  }}
                  className="inline-flex items-center gap-2 bg-transparent border-0 p-0 text-[var(--text)] hover:text-[var(--accent-text)] font-semibold text-[15px] cursor-pointer transition-colors"
                >
                  <span>{cp.viewAll}</span>
                  <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {/* 2-col Have your own design card */}
                <div className="col-span-2 relative isolate overflow-hidden rounded-[24px] sm:rounded-[28px] p-6 sm:p-8 box-border bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] flex flex-col justify-between gap-6">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="pointer-events-none absolute right-0 bottom-0 -z-10 w-[240px] h-[240px] [transform:translate(30%,30%)_rotate(14deg)]"
                  >
                    <path
                      fill="none"
                      strokeWidth="1.5"
                      vectorEffect="non-scaling-stroke"
                      style={{
                        stroke: 'var(--star-stroke-color)',
                        strokeOpacity: 'var(--star-stroke-opacity)',
                      }}
                      d={STAR_PATH}
                    />
                  </svg>

                  <p className="m-0 font-heading font-extrabold text-[clamp(24px,3vw,38px)] leading-[1.08] tracking-[-0.03em] text-[var(--text)] max-w-[360px]">
                    {cp.ownDesignTitle}
                  </p>
                  <div>
                    <p className="m-0 mb-4 text-[15px] text-[var(--text-secondary)] max-w-[360px]">
                      {cp.ownDesignText}
                    </p>
                    <button
                      type="button"
                      onClick={onOpenQuoteList}
                      className="inline-block border-0 bg-[#2F6BFF] hover:bg-[#255BE6] text-white font-semibold text-[15px] px-5 py-3 rounded-[12px] cursor-pointer transition-colors"
                    >
                      {cp.uploadTechPack}
                    </button>
                  </div>
                </div>

                {visibleBottoms.map((product) => (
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
            </Reveal>
          </section>

          {/* Load more */}
          <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-16 sm:pb-20 text-center">
            {!showAllBottoms && bottomsSleepwearProducts.length > 2 && (
              <button
                type="button"
                onClick={() => setShowAllBottoms(true)}
                className="inline-block bg-[var(--surface)] border border-[var(--border-strong)] hover:border-[var(--accent)] text-[var(--text)] font-semibold text-[15px] px-8 py-3.5 rounded-[12px] cursor-pointer transition-colors"
              >
                {cp.loadMore}
              </button>
            )}
            <p className="m-0 mt-2.5 text-[14px] text-[var(--text-muted)]">
              {cp.showingPrefix} {showingCount} {cp.ofWord} {CATALOG_PRODUCTS.length}
            </p>
          </section>
        </>
      )}

      {/* Bottom Blue CTA Banner with Mays-UZ Wave Portal Transition */}
      <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-8">
        <Reveal>
          <div
            ref={ctaCardRef}
            style={{
              background:
                'linear-gradient(115deg, #2F6BFF 0%, #1F4FD8 45%, #0B1220 100%)',
            }}
            className="relative isolate overflow-hidden rounded-[24px] sm:rounded-[28px] px-6 py-10 sm:px-12 sm:py-14 flex flex-wrap items-center justify-between gap-6"
          >
            <span
              aria-hidden="true"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(147, 197, 253, 0.05) 28%, rgba(255, 255, 255, 0.16) 50%, rgba(147, 197, 253, 0.05) 72%, transparent 100%)',
                mixBlendMode: 'screen',
              }}
              className="cta-sheen-layer pointer-events-none absolute inset-y-0 left-0 w-[42%]"
            />

            {WIND_LINES.map((line) => (
              <span
                key={line.top}
                aria-hidden="true"
                style={
                  {
                    top: line.top,
                    height: `${line.thickness}px`,
                    '--wind-from': line.from,
                    '--wind-to': line.to,
                    '--wind-dur': line.dur,
                    '--wind-delay': line.delay,
                    '--wind-opacity': String(line.opacity),
                  } as CSSProperties
                }
                className={`cta-wind-line pointer-events-none absolute inset-x-0 z-10 ${
                  ctaLaunching ? 'cta-wind-line-active' : ''
                }`}
              >
                <span
                  style={{
                    width: `${line.width}px`,
                    background:
                      'linear-gradient(90deg, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0.92) 72%, rgba(224, 242, 254, 0) 100%)',
                  }}
                  className="block h-full rounded-full"
                />
              </span>
            ))}

            <span
              aria-hidden="true"
              className={`pointer-events-none absolute left-0 bottom-0 -z-10 w-[180px] h-[180px] [transform:translate(-45%,40%)_rotate(-12deg)] transition-opacity duration-500 ${
                ctaLaunching ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="w-full h-full">
                <path
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.5"
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                  d={STAR_PATH}
                />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                style={{
                  filter: 'drop-shadow(0 0 12px rgba(255, 255, 255, 0.9))',
                }}
                className="cta-star-ignite-left absolute inset-0 w-full h-full overflow-visible"
              >
                <path
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity={0.95}
                  strokeWidth={1.5}
                  vectorEffect="non-scaling-stroke"
                  d={STAR_PATH}
                />
              </svg>
            </span>

            <span
              aria-hidden="true"
              className={`pointer-events-none absolute right-[100px] sm:right-[160px] top-0 -z-10 w-[160px] sm:w-[200px] h-auto aspect-square [transform:translateY(-35%)_rotate(20deg)] transition-opacity duration-500 ${
                ctaLaunching ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="w-full h-full">
                <path fill="#FFFFFF" fillOpacity="0.16" d={STAR_PATH} />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                style={{
                  filter:
                    'drop-shadow(0 0 18px rgba(255, 255, 255, 1)) drop-shadow(0 0 42px rgba(255, 255, 255, 0.9)) drop-shadow(0 0 72px rgba(191, 219, 254, 0.85))',
                }}
                className="cta-star-ignite-right absolute inset-0 w-full h-full overflow-visible"
              >
                <path fill="#FFFFFF" fillOpacity={0.95} d={STAR_PATH} />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                style={{
                  filter: 'drop-shadow(0 0 12px rgba(255, 255, 255, 0.95))',
                }}
                className="cta-star-light-trace absolute inset-0 w-full h-full overflow-visible"
              >
                <path
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity={0.98}
                  vectorEffect="non-scaling-stroke"
                  d={STAR_PATH}
                />
              </svg>
            </span>

            <h2
              className={`relative z-10 m-0 font-heading font-extrabold text-[clamp(28px,4vw,52px)] leading-[1.08] tracking-[-0.03em] text-white max-w-[640px] ${
                ctaLaunching ? 'cta-launch-text-left' : ''
              }`}
            >
              {cp.ctaTitle}
            </h2>

            <button
              type="button"
              onClick={handleCtaLaunch}
              className="relative z-10 inline-flex items-center gap-4 bg-transparent border-0 p-0 text-white font-medium text-[16px] sm:text-[17px] cursor-pointer group"
            >
              <span className={ctaLaunching ? 'cta-launch-text-left' : ''}>
                {cp.ctaButton}
              </span>
              <span
                className={`flex items-center justify-center w-14 h-14 sm:w-[68px] sm:h-[68px] rounded-[12px] bg-white text-[#1F4FD8] transition-transform duration-200 ${
                  ctaLaunching
                    ? 'cta-launch-circle-right'
                    : 'group-hover:translate-x-1'
                }`}
              >
                <ArrowRight className="w-6 h-6 sm:w-[26px] sm:h-[26px]" aria-hidden="true" />
              </span>
            </button>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
