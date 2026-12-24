import { useId, useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  ArrowRight,
  Check,
  Download,
  Heart,
  Plus,
  Shirt,
} from 'lucide-react'
import { useLocale } from '../context/useLocale'
import { usePageTransition } from '../context/usePageTransition'
import {
  CATALOG_PRODUCTS,
  formatLeadTime,
  formatPriceFrom,
  type CatalogProduct,
  type CategoryKey,
  type FabricKey,
  type Locale,
} from '../data/catalogData'
import { useSparkleParallaxFallback } from '../hooks/useSparkleParallaxFallback'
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

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const
type SizeKey = (typeof SIZES)[number]
type UnitKey = 'cm' | 'in'

const COLOR_NAME_MAP: Record<string, Record<Locale, string>> = {
  '#0B1220': { en: 'Midnight', ru: 'Тёмно-синий', uz: 'To‘q ko‘k' },
  '#F5F7FA': { en: 'White', ru: 'Белый', uz: 'Oq' },
  '#2F6BFF': { en: 'Royal Blue', ru: 'Королевский синий', uz: 'Moviy' },
  '#1F4FD8': { en: 'Cobalt', ru: 'Кобальт', uz: 'Kobalt' },
  '#3B4252': { en: 'Charcoal', ru: 'Графит', uz: 'Grafit' },
  '#7C8598': { en: 'Steel Grey', ru: 'Серый', uz: 'Kulrang' },
  '#1C3D32': { en: 'Forest', ru: 'Хвойный', uz: 'To‘q yashil' },
  '#64748B': { en: 'Slate', ru: 'Сланец', uz: 'Kulrang' },
  '#334155': { en: 'Dark Slate', ru: 'Тёмно-серый', uz: 'To‘q kulrang' },
  '#E2E8F0': { en: 'Light Grey', ru: 'Светло-серый', uz: 'Och kulrang' },
  '#1E293B': { en: 'Navy', ru: 'Тёмно-синий', uz: 'Ko‘k' },
  '#475569': { en: 'Storm Grey', ru: 'Серый', uz: 'Kulrang' },
  '#CBD5E1': { en: 'Ash Grey', ru: 'Пепельный', uz: 'Kulrang' },
  '#93C5FD': { en: 'Sky Blue', ru: 'Голубой', uz: 'Havorang' },
  '#94A3B8': { en: 'Mist Grey', ru: 'Дымчатый', uz: 'Kulrang' },
}

const FABRIC_META: Record<FabricKey, Record<Locale, string>> = {
  'combed-jersey': {
    en: '100% Combed Cotton · Machine wash 30°C',
    ru: '100% гребенной хлопок · Стирка 30°C',
    uz: '100% taralgan paxta · 30°C da yuvish',
  },
  'lacoste-pique': {
    en: '100% Cotton Pique · Wash inside out 30°C',
    ru: '100% хлопок пике · Стирка наизнанку 30°C',
    uz: '100% paxta pike · Teskari ag‘darib 30°C da yuvish',
  },
  'french-terry': {
    en: '80% Cotton / 20% Polyester · Gentle wash 30°C',
    ru: '80% хлопок / 20% полиэстер · Бережная стирка 30°C',
    uz: '80% paxta / 20% poliester · 30°C da ehtiyotkor yuvish',
  },
  'brushed-fleece': {
    en: '75% Cotton / 25% Polyester · Do not tumble dry',
    ru: '75% хлопок / 25% полиэстер · Без сушки в барабане',
    uz: '75% paxta / 25% poliester · Barabanli quritish mumkin emas',
  },
  interlock: {
    en: '100% Combed Cotton · Machine wash 40°C',
    ru: '100% гребенной хлопок · Стирка 40°C',
    uz: '100% taralgan paxta · 40°C da yuvish',
  },
  'rib-knit': {
    en: '95% Cotton / 5% Elastane · Gentle wash 30°C',
    ru: '95% хлопок / 5% эластан · Бережная стирка 30°C',
    uz: '95% paxta / 5% elastan · 30°C da yuvish',
  },
  loopback: {
    en: '85% Cotton / 15% Polyester · Wash 30°C',
    ru: '85% хлопок / 15% полиэстер · Стирка 30°C',
    uz: '85% paxta / 15% poliester · 30°C da yuvish',
  },
  'ring-spun': {
    en: '100% Ring-spun Cotton · Machine wash 30°C',
    ru: '100% хлопок ring-spun · Стирка 30°C',
    uz: '100% ring-spun paxta · 30°C da yuvish',
  },
}

interface SizeMeasurementRow {
  size: SizeKey
  col2: number
  col3: number
  col4: number
}

const SIZE_MEASUREMENTS: Record<Exclude<CategoryKey, 'all'>, SizeMeasurementRow[]> = {
  tops: [
    { size: 'S', col2: 52, col3: 68, col4: 61 },
    { size: 'M', col2: 55, col3: 70, col4: 63 },
    { size: 'L', col2: 58, col3: 72, col4: 65 },
    { size: 'XL', col2: 61, col3: 74, col4: 67 },
    { size: 'XXL', col2: 64, col3: 76, col4: 69 },
  ],
  bottoms: [
    { size: 'S', col2: 74, col3: 98, col4: 72 },
    { size: 'M', col2: 78, col3: 101, col4: 74 },
    { size: 'L', col2: 82, col3: 103, col4: 76 },
    { size: 'XL', col2: 87, col3: 106, col4: 78 },
    { size: 'XXL', col2: 92, col3: 108, col4: 79 },
  ],
  sleepwear: [
    { size: 'S', col2: 50, col3: 66, col4: 96 },
    { size: 'M', col2: 53, col3: 68, col4: 98 },
    { size: 'L', col2: 56, col3: 70, col4: 101 },
    { size: 'XL', col2: 59, col3: 72, col4: 103 },
    { size: 'XXL', col2: 62, col3: 74, col4: 105 },
  ],
}

interface BrandingSpot {
  id: number
  title: string
  text: string
  posClass: string
}

interface ProductPageCopy {
  catalog: string
  showPhotoPrefix: string
  photoViews: [string, string, string, string]
  minOrderPrefix: string
  colorLabel: string
  customColor: string
  quantityBySize: string
  qtyAriaPrefix: string
  totalLabel: string
  moqWarning: string
  orderSample: string
  sampleNote: string
  updateQuote: string
  quoteUpdated: string
  detailsTitle: string
  fabricLabel: string
  weightLabel: string
  sampleLabel: string
  sampleDays: string
  techSheetTitle: string
  techSheetSubtitle: string
  downloadPdf: string
  productionLabel: string
  packingLabel: string
  packingValue: string
  brandTitle: string
  flatPhotoLabel: string
  brandingSpots: BrandingSpot[]
  sizeChartTitle: string
  sizeCol: string
  measureCols: Record<Exclude<CategoryKey, 'all'>, [string, string, string]>
  pairsWellTitle: string
  ctaTitle: string
  ctaButton: string
}

const PRODUCT_PAGE_COPY: Record<Locale, ProductPageCopy> = {
  en: {
    catalog: 'Catalog',
    showPhotoPrefix: 'Show photo',
    photoViews: ['Front view', 'Back view', 'Fabric close-up', 'Label & detail'],
    minOrderPrefix: 'Minimum order',
    colorLabel: 'Color',
    customColor: 'Custom',
    quantityBySize: 'Quantity by size',
    qtyAriaPrefix: 'Quantity, size',
    totalLabel: 'Total',
    moqWarning: 'Minimum order quantity is',
    orderSample: 'Order a sample',
    sampleNote: 'Sample request — 1 pc',
    updateQuote: 'Update quote',
    quoteUpdated: 'Updated',
    detailsTitle: 'The details',
    fabricLabel: 'Fabric',
    weightLabel: 'Weight',
    sampleLabel: 'Sample',
    sampleDays: '7–10 days',
    techSheetTitle: 'Tech sheet',
    techSheetSubtitle: 'Measurements, fabric and care in one PDF',
    downloadPdf: 'Download PDF',
    productionLabel: 'Production',
    packingLabel: 'Packing',
    packingValue: 'Polybag & carton',
    brandTitle: 'Put your brand on it',
    flatPhotoLabel: 'Garment branding map',
    brandingSpots: [
      { id: 1, title: 'Neck label', text: 'Woven or printed with your brand.', posClass: 'left-1/2 -translate-x-1/2 top-[29%]' },
      { id: 2, title: 'Chest print', text: 'Screen print or embroidery.', posClass: 'left-[48%] top-[44%]' },
      { id: 3, title: 'Sleeve detail', text: 'Small logo or patch.', posClass: 'left-[33%] top-[34%]' },
      { id: 4, title: 'Hang tag and packing', text: 'Your tag, bag and box.', posClass: 'right-[18%] bottom-[16%]' },
    ],
    sizeChartTitle: 'Size chart',
    sizeCol: 'Size',
    measureCols: {
      tops: ['Chest', 'Length', 'Sleeve'],
      bottoms: ['Waist', 'Length', 'Inseam'],
      sleepwear: ['Chest', 'Top length', 'Bottom length'],
    },
    pairsWellTitle: 'Pairs well with',
    ctaTitle: 'Want it in your own design?',
    ctaButton: 'Upload tech pack',
  },
  ru: {
    catalog: 'Каталог',
    showPhotoPrefix: 'Показать фото',
    photoViews: ['Вид спереди', 'Вид сзади', 'Крупный план ткани', 'Бирка и детали'],
    minOrderPrefix: 'Мин. заказ',
    colorLabel: 'Цвет',
    customColor: 'Выбранный',
    quantityBySize: 'Количество по размерам',
    qtyAriaPrefix: 'Количество, размер',
    totalLabel: 'Итого',
    moqWarning: 'Минимальный заказ от',
    orderSample: 'Заказать образец',
    sampleNote: 'Запрос образца — 1 шт.',
    updateQuote: 'Обновить в запросе',
    quoteUpdated: 'Обновлено',
    detailsTitle: 'Детали модели',
    fabricLabel: 'Ткань',
    weightLabel: 'Плотность',
    sampleLabel: 'Образец',
    sampleDays: '7–10 дн.',
    techSheetTitle: 'Техкарта',
    techSheetSubtitle: 'Замеры, состав и уход в одном PDF',
    downloadPdf: 'Скачать PDF',
    productionLabel: 'Пошив',
    packingLabel: 'Упаковка',
    packingValue: 'Пакет и короб',
    brandTitle: 'Добавьте свой бренд',
    flatPhotoLabel: 'Схема брендирования',
    brandingSpots: [
      { id: 1, title: 'Бирка на вороте', text: 'Жаккардовая или печатная с вашим логотипом.', posClass: 'left-1/2 -translate-x-1/2 top-[29%]' },
      { id: 2, title: 'Принт на груди', text: 'Шелкография или вышивка.', posClass: 'left-[48%] top-[44%]' },
      { id: 3, title: 'Деталь на рукаве', text: 'Небольшой логотип или патч.', posClass: 'left-[33%] top-[34%]' },
      { id: 4, title: 'Ярлык и упаковка', text: 'Ваша бирка, пакет и коробка.', posClass: 'right-[18%] bottom-[16%]' },
    ],
    sizeChartTitle: 'Таблица размеров',
    sizeCol: 'Размер',
    measureCols: {
      tops: ['Грудь', 'Длина', 'Рукав'],
      bottoms: ['Талия', 'Длина', 'Внутр. шов'],
      sleepwear: ['Грудь', 'Длина верха', 'Длина низа'],
    },
    pairsWellTitle: 'Хорошо сочетается с',
    ctaTitle: 'Нужен собственный дизайн?',
    ctaButton: 'Загрузить техзадание',
  },
  uz: {
    catalog: 'Katalog',
    showPhotoPrefix: 'Rasmni ko‘rish',
    photoViews: ['Old ko‘rinish', 'Orqa ko‘rinish', 'Mato yaqindan', 'Yorliq va detal'],
    minOrderPrefix: 'Minimal buyurtma',
    colorLabel: 'Rang',
    customColor: 'Tanlangan',
    quantityBySize: 'O‘lchamlar bo‘yicha miqdor',
    qtyAriaPrefix: 'Miqdor, o‘lcham',
    totalLabel: 'Jami',
    moqWarning: 'Minimal buyurtma miqdori:',
    orderSample: 'Namuna buyurtma qilish',
    sampleNote: 'Namuna so‘rovi — 1 dona',
    updateQuote: 'So‘rovni yangilash',
    quoteUpdated: 'Yangilandi',
    detailsTitle: 'Model tafsilotlari',
    fabricLabel: 'Mato',
    weightLabel: 'Zichlik',
    sampleLabel: 'Namuna',
    sampleDays: '7–10 kun',
    techSheetTitle: 'Texnik varaq',
    techSheetSubtitle: 'O‘lchamlar, mato va parvarish bitta PDFda',
    downloadPdf: 'PDF yuklab olish',
    productionLabel: 'Ishlab chiqarish',
    packingLabel: 'Qadoqlash',
    packingValue: 'Paket va quti',
    brandTitle: 'O‘z brendingizni qo‘shing',
    flatPhotoLabel: 'Brending joylashuv sxemasi',
    brandingSpots: [
      { id: 1, title: 'Yoqa yorlig‘i', text: 'Brendingiz bilan to‘qilgan yoki bosma.', posClass: 'left-1/2 -translate-x-1/2 top-[29%]' },
      { id: 2, title: 'Ko‘krak bosmasi', text: 'Trafaret bosma yoki kashta.', posClass: 'left-[48%] top-[44%]' },
      { id: 3, title: 'Yeng detali', text: 'Kichik logotip yoki patch.', posClass: 'left-[33%] top-[34%]' },
      { id: 4, title: 'Osma birka va qadoqlash', text: 'Sizning birka, paket va qutingiz.', posClass: 'right-[18%] bottom-[16%]' },
    ],
    sizeChartTitle: 'O‘lchamlar jadvali',
    sizeCol: 'O‘lcham',
    measureCols: {
      tops: ['Ko‘krak', 'Uzunlik', 'Yeng'],
      bottoms: ['Bel', 'Uzunlik', 'Ichki chok'],
      sleepwear: ['Ko‘krak', 'Tepa uzunlik', 'Past uzunlik'],
    },
    pairsWellTitle: 'Yaxshi mos keladi',
    ctaTitle: 'O‘z dizayningizda kerakmi?',
    ctaButton: 'Texnik fayl yuklash',
  },
}

interface ProductPageProps {
  product: CatalogProduct
  isSaved: boolean
  inQuoteList: boolean
  savedIds: Set<string>
  quoteIds: Set<string>
  onGoCatalog: () => void
  onSelectCategory: (category: CategoryKey) => void
  onToggleSave: (productId: string) => void
  onToggleQuote: (productId: string) => void
  onConfigureQuote: (
    productId: string,
    payload: { qty: number; color: string; sizes: string[]; note?: string },
  ) => void
  onRequestSample: (
    productId: string,
    payload: { color: string; sizes: string[]; note: string },
  ) => void
  onOpenProduct: (product: CatalogProduct) => void
  onOpenQuoteList: () => void
}

function buildInitialSizeQty(moq: number): Record<SizeKey, number> {
  if (moq <= 200) {
    return { S: 50, M: 150, L: 200, XL: 80, XXL: 20 }
  }
  if (moq <= 250) {
    return { S: 30, M: 75, L: 90, XL: 40, XXL: 15 }
  }
  return { S: 40, M: 90, L: 100, XL: 50, XXL: 20 }
}

function formatMeasure(cmValue: number, unit: UnitKey): string {
  if (unit === 'cm') return `${cmValue} cm`
  return `${(cmValue / 2.54).toFixed(1)} in`
}

export function ProductPage({
  product,
  isSaved,
  inQuoteList,
  savedIds,
  quoteIds,
  onGoCatalog,
  onSelectCategory,
  onToggleSave,
  onToggleQuote,
  onConfigureQuote,
  onRequestSample,
  onOpenProduct,
  onOpenQuoteList,
}: ProductPageProps) {
  const { locale, copy } = useLocale()
  const { triggerCardExpand } = usePageTransition()
  const pp = PRODUCT_PAGE_COPY[locale]

  const heroRef = useRef<HTMLElement>(null)
  const ctaCardRef = useRef<HTMLDivElement>(null)
  const sizeHeadingId = useId()
  useSparkleParallaxFallback(heroRef)

  const [activePhotoIndex, setActivePhotoIndex] = useState(0)
  const [selectedColor, setSelectedColor] = useState(
    product.colorSwatches[0] ?? '#0B1220',
  )
  const [sizeQuantities, setSizeQuantities] = useState<Record<SizeKey, number>>(
    () => buildInitialSizeQty(product.moq),
  )
  const [activeBrandSpot, setActiveBrandSpot] = useState(1)
  const [unit, setUnit] = useState<UnitKey>('cm')
  const [justUpdated, setJustUpdated] = useState(false)
  const [ctaLaunching, setCtaLaunching] = useState(false)

  const title = copy.subCategories[product.subCategory]
  const categoryName = copy.categories[product.categoryKey]
  const fabricName = copy.fabrics[product.fabricKey]
  const colorName = COLOR_NAME_MAP[selectedColor]?.[locale] ?? pp.customColor

  const totalPieces = useMemo(
    () => SIZES.reduce((sum, size) => sum + (sizeQuantities[size] || 0), 0),
    [sizeQuantities],
  )

  const selectedSizes = useMemo(
    () => SIZES.filter((size) => (sizeQuantities[size] || 0) > 0),
    [sizeQuantities],
  )

  const pairsWellProducts = useMemo(() => {
    const others = CATALOG_PRODUCTS.filter((item) => item.id !== product.id)
    const complementary = others.filter(
      (item) => item.subCategory !== product.subCategory,
    )
    const picked: CatalogProduct[] = []
    const usedSubs = new Set<string>()

    for (const candidate of complementary) {
      if (picked.length >= 4) break
      if (!usedSubs.has(candidate.subCategory)) {
        usedSubs.add(candidate.subCategory)
        picked.push(candidate)
      }
    }
    for (const candidate of others) {
      if (picked.length >= 4) break
      if (!picked.some((item) => item.id === candidate.id)) {
        picked.push(candidate)
      }
    }
    return picked
  }, [product.id, product.subCategory])

  const measureCols = pp.measureCols[product.categoryKey]
  const sizeRows = SIZE_MEASUREMENTS[product.categoryKey]

  function handleQtyChange(size: SizeKey, raw: string) {
    const parsed = parseInt(raw, 10)
    const safe = Number.isFinite(parsed) && parsed >= 0 ? Math.min(99999, parsed) : 0
    setSizeQuantities((prev) => ({ ...prev, [size]: safe }))
    setJustUpdated(false)
  }

  function handleAddOrUpdateQuote() {
    const safeQty = totalPieces > 0 ? totalPieces : product.moq
    const safeSizes = selectedSizes.length > 0 ? [...selectedSizes] : ['M', 'L']
    onConfigureQuote(product.id, {
      qty: safeQty,
      color: selectedColor,
      sizes: safeSizes,
    })
    setJustUpdated(true)
    window.setTimeout(() => setJustUpdated(false), 1800)
  }

  function handleOrderSample() {
    const safeSizes = selectedSizes.length > 0 ? [...selectedSizes] : ['M']
    onRequestSample(product.id, {
      color: selectedColor,
      sizes: safeSizes,
      note: pp.sampleNote,
    })
  }

  function handleCtaLaunch() {
    if (ctaLaunching) return
    const el = ctaCardRef.current
    if (!el) {
      onOpenQuoteList()
      return
    }
    const r = el.getBoundingClientRect()
    const started = triggerCardExpand(
      { top: r.top, left: r.left, right: r.right, bottom: r.bottom },
      onOpenQuoteList,
    )
    if (started) {
      setCtaLaunching(true)
    }
  }

  return (
    <div className="w-full">
      {/* Hero Product Section */}
      <section
        ref={heroRef}
        style={{ background: 'var(--hero-section-bg)' }}
        className="relative z-0 isolate overflow-hidden w-full -mt-7 sm:-mt-10 pt-[76px] sm:pt-[96px] lg:pt-[108px] pb-20 sm:pb-24"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute left-0 bottom-0 -z-10 w-[220px] sm:w-[260px] h-auto aspect-square [transform:translate(-40%,10%)_rotate(-18deg)] sparkle-parallax-left"
        >
          <path fill="#FFFFFF" fillOpacity="0.12" d={STAR_PATH} />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute right-0 top-0 -z-10 w-[240px] sm:w-[280px] h-auto aspect-square [transform:translate(35%,-30%)_rotate(16deg)] sparkle-parallax-right"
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

        <div className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex flex-wrap items-center gap-1.5 text-[14px] text-[#DDE8FF]"
          >
            <button
              type="button"
              onClick={onGoCatalog}
              className="border-0 bg-transparent p-0 text-[#DDE8FF] hover:text-white cursor-pointer font-[inherit] transition-colors"
            >
              {pp.catalog}
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => onSelectCategory(product.categoryKey)}
              className="border-0 bg-transparent p-0 text-[#DDE8FF] hover:text-white cursor-pointer font-[inherit] transition-colors"
            >
              {categoryName}
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">{title}</span>
          </nav>

          <div className="flex flex-wrap gap-6 lg:gap-8 items-start">
            {/* Left Photo Gallery */}
            <div className="flex-[1_1_480px] min-w-0 w-full">
              <div
                style={{
                  background: `radial-gradient(circle at 50% 42%, ${selectedColor}44 0%, rgba(255, 255, 255, 0.14) 72%)`,
                }}
                className="relative w-full h-[360px] sm:h-[520px] lg:h-[620px] rounded-[20px] border border-white/15 flex flex-col items-center justify-center gap-4 text-[#DDE8FF] overflow-hidden transition-colors duration-300"
              >
                <span className="absolute top-4 left-4 rounded-[10px] bg-black/25 backdrop-blur-sm px-3 py-1 text-[12px] font-semibold tracking-wide text-white">
                  {product.code} · {pp.photoViews[activePhotoIndex]}
                </span>

                <Shirt
                  style={{ color: selectedColor === '#F5F7FA' ? '#FFFFFF' : selectedColor }}
                  className={`transition-transform duration-300 drop-shadow-[0_14px_32px_rgba(0,0,0,0.28)] ${
                    activePhotoIndex === 2
                      ? 'w-44 h-44 sm:w-64 sm:h-64 scale-125'
                      : activePhotoIndex === 3
                        ? 'w-32 h-32 sm:w-44 sm:h-44 -rotate-6'
                        : 'w-36 h-36 sm:w-52 sm:h-52'
                  }`}
                  strokeWidth={1.35}
                  aria-hidden="true"
                />

                <span className="text-[14px] text-[#DDE8FF]/90">
                  {title} · {pp.photoViews[activePhotoIndex]}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-center gap-2.5">
                {pp.photoViews.map((viewLabel, idx) => {
                  const active = idx === activePhotoIndex
                  return (
                    <button
                      key={viewLabel}
                      type="button"
                      onClick={() => setActivePhotoIndex(idx)}
                      aria-label={`${pp.showPhotoPrefix} ${idx + 1}: ${viewLabel}`}
                      aria-pressed={active}
                      className={`anim-btn flex flex-col items-center justify-center w-16 h-16 sm:w-[76px] sm:h-[76px] rounded-[12px] bg-white/14 text-white text-[13px] font-semibold cursor-pointer p-1 transition-colors ${
                        active
                          ? 'border-2 border-white'
                          : 'border-2 border-transparent hover:border-white/50'
                      }`}
                    >
                      <span>{idx + 1}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Right Spec / Order Card */}
            <div className="flex-[1_1_400px] min-w-0 w-full box-border bg-[var(--surface)] border border-[var(--border)] rounded-[24px] sm:rounded-[28px] p-6 sm:p-8 text-[var(--text)] shadow-[0_24px_60px_rgba(0,0,0,0.22)] flex flex-col gap-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block bg-[var(--icon-chip-bg)] text-[var(--accent-text)] text-[13px] font-semibold px-3 py-1 rounded-[8px]">
                    {categoryName}
                  </span>
                  <h1 className="m-0 mt-3 mb-1 font-heading font-extrabold text-[clamp(28px,3.6vw,44px)] leading-[1.08] tracking-[-0.03em] text-[var(--text)]">
                    {title} · {product.code}
                  </h1>
                  <p className="m-0 text-[var(--text-muted)]">
                    {fabricName} · {product.gsm}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleSave(product.id)}
                  aria-pressed={isSaved}
                  aria-label={
                    isSaved
                      ? `${copy.common.unsaveItem} ${title}`
                      : `${copy.common.saveItem} ${title}`
                  }
                  className={`anim-btn flex items-center justify-center w-11 h-11 rounded-[12px] border cursor-pointer p-0 shrink-0 transition-colors ${
                    isSaved
                      ? 'border-rose-500/50 bg-rose-500/12 text-rose-500 hover:bg-rose-500/20'
                      : 'border-[var(--border)] bg-transparent text-[var(--text)] hover:border-rose-400 hover:text-rose-500'
                  }`}
                >
                  <Heart
                    className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`}
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
                <p className="m-0 font-heading font-extrabold text-[26px] sm:text-[28px] text-[var(--text)]">
                  {formatPriceFrom(locale, copy, product.priceFrom)}
                </p>
                <p className="m-0 text-[15px] text-[var(--text-muted)]">
                  {pp.minOrderPrefix} {product.moq} {copy.common.pcsSuffix}
                </p>
              </div>

              <div>
                <p className="m-0 mb-2.5 text-[14px] text-[var(--text-muted)]">
                  {pp.colorLabel}:{' '}
                  <span className="font-semibold text-[var(--text)]">{colorName}</span>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {product.colorSwatches.map((hex) => {
                    const selected = hex === selectedColor
                    const label = COLOR_NAME_MAP[hex]?.[locale] ?? hex
                    return (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => {
                          setSelectedColor(hex)
                          setJustUpdated(false)
                        }}
                        aria-label={label}
                        aria-pressed={selected}
                        style={{ backgroundColor: hex }}
                        className={`w-10 h-10 rounded-[12px] border border-[var(--border-strong)] cursor-pointer p-0 transition-transform ${
                          selected
                            ? 'outline-2 outline-[var(--accent)] outline-offset-2 scale-105'
                            : 'hover:scale-105'
                        }`}
                      />
                    )
                  })}
                </div>
              </div>

              <fieldset className="border-0 m-0 p-0 min-w-0">
                <legend className="p-0 mb-2.5 text-[14px] text-[var(--text-muted)]">
                  {pp.quantityBySize}
                </legend>
                <div className="grid grid-cols-5 gap-2">
                  {SIZES.map((size) => (
                    <label
                      key={size}
                      className="flex flex-col items-center gap-1.5 text-[13px] font-semibold text-[var(--text)]"
                    >
                      <span>{size}</span>
                      <input
                        type="number"
                        min={0}
                        inputMode="numeric"
                        aria-label={`${pp.qtyAriaPrefix} ${size}`}
                        value={sizeQuantities[size]}
                        onChange={(e) => handleQtyChange(size, e.target.value)}
                        className="w-full min-w-0 box-border h-11 text-center bg-[var(--bg)] border border-[var(--border-strong)] focus:border-[var(--accent)] rounded-[8px] text-[var(--text)] font-[inherit] text-[15px] tabular-nums"
                      />
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="flex items-center justify-between gap-3 bg-[var(--icon-chip-bg)] rounded-[12px] px-4 py-3">
                <span className="text-[14px] font-medium text-[var(--text)]">
                  {pp.totalLabel}
                </span>
                <span className="font-heading font-extrabold text-[22px] text-[var(--text)] tabular-nums">
                  {totalPieces} {copy.common.pcsSuffix}
                </span>
              </div>

              {totalPieces < product.moq && (
                <p className="m-0 -mt-2 text-[13px] text-[var(--accent-text)]">
                  {pp.moqWarning} {product.moq} {copy.common.pcsSuffix}
                </p>
              )}

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleAddOrUpdateQuote}
                  className={`anim-btn flex-1 inline-flex items-center justify-center gap-2 min-h-[52px] px-5 rounded-[12px] border-0 font-semibold text-[15px] text-white whitespace-nowrap cursor-pointer transition-colors ${
                    inQuoteList
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)]'
                  }`}
                >
                  {inQuoteList ? (
                    <>
                      <Check className="w-[18px] h-[18px]" strokeWidth={2.2} aria-hidden="true" />
                      <span>
                        {justUpdated ? pp.quoteUpdated : pp.updateQuote}
                      </span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-[18px] h-[18px]" strokeWidth={2.2} aria-hidden="true" />
                      <span>{copy.common.addToQuote}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleOrderSample}
                  className="anim-btn inline-flex items-center justify-center min-h-[52px] px-5 rounded-[12px] border border-[var(--border-strong)] bg-transparent hover:border-[var(--accent)] text-[var(--text)] font-semibold text-[15px] whitespace-nowrap cursor-pointer transition-colors"
                >
                  {pp.orderSample}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Arch Sheet Transition */}
      <div
        aria-hidden="true"
        className="relative z-[1] h-10 -mt-10 bg-[var(--bg)] rounded-t-[40px]"
      />

      {/* The details Bento Grid */}
      <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pt-6 pb-16 sm:pb-[72px]">
        <Reveal>
          <h2 className="m-0 mb-5 font-heading font-extrabold text-[clamp(28px,3.4vw,40px)] tracking-[-0.02em] text-[var(--text)]">
            {pp.detailsTitle}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div
              style={{
                backgroundImage:
                  'repeating-linear-gradient(45deg, rgba(47, 107, 255, 0.16) 0 4px, transparent 4px 10px), repeating-linear-gradient(-45deg, rgba(47, 107, 255, 0.16) 0 4px, transparent 4px 10px)',
              }}
              className="sm:col-span-2 lg:row-span-2 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7 flex flex-col justify-end min-h-[260px] lg:min-h-[340px]"
            >
              <div className="self-start rounded-[20px] bg-[var(--surface)] border border-[var(--border)] px-5 py-4 sm:px-6 sm:py-5">
                <p className="m-0 text-[14px] text-[var(--text-muted)]">
                  {pp.fabricLabel}
                </p>
                <p className="m-0 my-1 font-heading font-extrabold text-[24px] sm:text-[28px] text-[var(--text)]">
                  {fabricName}
                </p>
                <p className="m-0 text-[14px] text-[var(--text-muted)]">
                  {FABRIC_META[product.fabricKey][locale]}
                </p>
              </div>
            </div>

            <div className="rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7 flex flex-col justify-between gap-6">
              <span className="text-[14px] text-[var(--text-muted)]">
                {pp.weightLabel}
              </span>
              <span className="font-heading font-extrabold text-[28px] sm:text-[32px] tracking-[-0.02em] text-[var(--text)]">
                {product.gsm}
              </span>
            </div>

            <div className="rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7 flex flex-col justify-between gap-6">
              <span className="text-[14px] text-[var(--text-muted)]">
                {pp.sampleLabel}
              </span>
              <span className="font-heading font-extrabold text-[28px] sm:text-[32px] tracking-[-0.02em] text-[var(--text)]">
                {pp.sampleDays}
              </span>
            </div>

            <div
              style={{
                background:
                  'linear-gradient(115deg, #2F6BFF 0%, #1F4FD8 45%, #0B1220 100%)',
              }}
              className="sm:col-span-2 rounded-[28px] p-6 sm:p-7 text-white flex flex-wrap gap-4 items-center justify-between"
            >
              <div>
                <p className="m-0 font-heading font-extrabold text-[22px] sm:text-[24px]">
                  {pp.techSheetTitle}
                </p>
                <p className="m-0 mt-1 text-[14px] text-[#DDE8FF]">
                  {pp.techSheetSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="anim-btn inline-flex items-center gap-2 border-0 bg-white hover:bg-[#F3F6FD] text-[#0B1220] font-semibold text-[15px] px-5 py-3.5 rounded-[12px] cursor-pointer whitespace-nowrap"
              >
                <Download className="w-[18px] h-[18px]" strokeWidth={2} aria-hidden="true" />
                <span>{pp.downloadPdf}</span>
              </button>
            </div>

            <div className="sm:col-span-2 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7 flex flex-col justify-between gap-6">
              <span className="text-[14px] text-[var(--text-muted)]">
                {pp.productionLabel}
              </span>
              <span className="font-heading font-extrabold text-[28px] sm:text-[32px] tracking-[-0.02em] text-[var(--text)]">
                {formatLeadTime(product.leadTime, copy)}
              </span>
            </div>

            <div className="sm:col-span-2 rounded-[28px] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7 flex flex-col justify-between gap-6">
              <span className="text-[14px] text-[var(--text-muted)]">
                {pp.packingLabel}
              </span>
              <span className="font-heading font-extrabold text-[28px] sm:text-[32px] tracking-[-0.02em] text-[var(--text)]">
                {pp.packingValue}
              </span>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Put your brand on it */}
      <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-16 sm:pb-[72px]">
        <Reveal>
          <h2 className="m-0 mb-5 font-heading font-extrabold text-[clamp(28px,3.4vw,40px)] tracking-[-0.02em] text-[var(--text)]">
            {pp.brandTitle}
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-4">
            <div className="relative w-full min-h-[380px] sm:min-h-[480px] lg:min-h-[520px] rounded-[28px] bg-[var(--icon-chip-bg)] border border-[var(--border)] flex flex-col items-center justify-center gap-3 overflow-hidden">
              <Shirt
                className="w-48 h-48 sm:w-64 sm:h-64 text-[var(--accent-text)] opacity-25"
                strokeWidth={1.1}
                aria-hidden="true"
              />
              <span className="text-[14px] text-[var(--text-muted)]">
                {pp.flatPhotoLabel}
              </span>

              {pp.brandingSpots.map((spot) => {
                const isActive = activeBrandSpot === spot.id
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveBrandSpot(spot.id)}
                    onMouseEnter={() => setActiveBrandSpot(spot.id)}
                    aria-label={`${spot.id}. ${spot.title}`}
                    aria-pressed={isActive}
                    className={`absolute ${spot.posClass} flex items-center justify-center w-10 h-10 rounded-[12px] border-0 bg-[var(--accent)] text-white font-heading font-extrabold text-[15px] cursor-pointer transition-transform ${
                      isActive
                        ? 'scale-110 shadow-[0_0_0_8px_rgba(47,107,255,0.34)]'
                        : 'shadow-[0_0_0_6px_rgba(47,107,255,0.22)] hover:scale-105'
                    }`}
                  >
                    {spot.id}
                  </button>
                )
              })}
            </div>

            <ol className="list-none m-0 p-0 flex flex-col justify-center gap-3">
              {pp.brandingSpots.map((spot) => {
                const isActive = activeBrandSpot === spot.id
                return (
                  <li key={spot.id}>
                    <button
                      type="button"
                      onClick={() => setActiveBrandSpot(spot.id)}
                      onMouseEnter={() => setActiveBrandSpot(spot.id)}
                      className={`w-full text-left flex gap-4 rounded-[20px] border p-5 cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[var(--surface)] border-[var(--accent)]'
                          : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--accent)]/60'
                      }`}
                    >
                      <span
                        className={`flex items-center justify-center w-10 h-10 shrink-0 rounded-[12px] font-heading font-extrabold text-[15px] transition-colors ${
                          isActive
                            ? 'bg-[var(--accent)] text-white'
                            : 'bg-[var(--icon-chip-bg)] text-[var(--accent-text)]'
                        }`}
                      >
                        {spot.id}
                      </span>
                      <span>
                        <span className="block font-heading font-bold text-[17px] sm:text-[18px] text-[var(--text)]">
                          {spot.title}
                        </span>
                        <span className="block text-[14px] sm:text-[15px] text-[var(--text-muted)]">
                          {spot.text}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
        </Reveal>
      </section>

      {/* Size Chart */}
      <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-16 sm:pb-[72px]">
        <Reveal>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <h2
              id={sizeHeadingId}
              className="m-0 font-heading font-extrabold text-[clamp(28px,3.4vw,40px)] tracking-[-0.02em] text-[var(--text)]"
            >
              {pp.sizeChartTitle}
            </h2>

            <div
              role="group"
              aria-label={pp.sizeChartTitle}
              className="inline-flex p-1 rounded-[12px] bg-[var(--surface)] border border-[var(--border)]"
            >
              {(['cm', 'in'] as const).map((key) => {
                const active = unit === key
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setUnit(key)}
                    className={`cursor-pointer border-0 rounded-[8px] px-3.5 py-1.5 text-[13px] font-semibold uppercase transition-colors ${
                      active
                        ? 'bg-[var(--pill-active-bg)] text-[var(--pill-active-text)]'
                        : 'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text)]'
                    }`}
                  >
                    {key}
                  </button>
                )
              })}
            </div>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby={sizeHeadingId}
            className="size-chart-wrap bg-[var(--surface)] border border-[var(--border)] rounded-[20px]"
          >
            <table
              style={
                {
                  '--col-2': `"${measureCols[0]}"`,
                  '--col-3': `"${measureCols[1]}"`,
                  '--col-4': `"${measureCols[2]}"`,
                } as CSSProperties
              }
              className="size-chart-table"
            >
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="px-5 py-4 text-left text-[14px] font-semibold bg-[var(--icon-chip-bg)] text-[var(--text)]"
                  >
                    {pp.sizeCol}
                  </th>
                  {measureCols.map((colLabel) => (
                    <th
                      key={colLabel}
                      scope="col"
                      className="px-5 py-4 text-left text-[14px] font-semibold bg-[var(--icon-chip-bg)] text-[var(--text)]"
                    >
                      {colLabel}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sizeRows.map((row) => (
                  <tr key={row.size}>
                    <th
                      scope="row"
                      className="px-5 py-3.5 border-t border-[var(--border)] text-left text-[15px] font-semibold text-[var(--text)]"
                    >
                      {row.size}
                    </th>
                    <td className="px-5 py-3.5 border-t border-[var(--border)] text-[15px] text-[var(--text-secondary)] tabular-nums">
                      {formatMeasure(row.col2, unit)}
                    </td>
                    <td className="px-5 py-3.5 border-t border-[var(--border)] text-[15px] text-[var(--text-secondary)] tabular-nums">
                      {formatMeasure(row.col3, unit)}
                    </td>
                    <td className="px-5 py-3.5 border-t border-[var(--border)] text-[15px] text-[var(--text-secondary)] tabular-nums">
                      {formatMeasure(row.col4, unit)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </section>

      {/* Pairs well with */}
      <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-16 sm:pb-[72px]">
        <Reveal>
          <h2 className="m-0 mb-5 font-heading font-extrabold text-[clamp(28px,3.4vw,40px)] tracking-[-0.02em] text-[var(--text)]">
            {pp.pairsWellTitle}
          </h2>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {pairsWellProducts.map((related) => (
              <ProductCard
                key={related.id}
                product={related}
                isSaved={savedIds.has(related.id)}
                inQuoteList={quoteIds.has(related.id)}
                onToggleSave={onToggleSave}
                onToggleQuote={onToggleQuote}
                onOpenProduct={onOpenProduct}
              />
            ))}
          </div>
        </Reveal>
      </section>

      {/* Bottom CTA Banner */}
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
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                  d={STAR_PATH}
                />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                style={{ filter: 'drop-shadow(0 0 12px rgba(255, 255, 255, 0.9))' }}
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

            <h2
              className={`relative z-10 m-0 font-heading font-extrabold text-[clamp(28px,4vw,52px)] leading-[1.08] tracking-[-0.03em] text-white max-w-[640px] ${
                ctaLaunching ? 'cta-launch-text-left' : ''
              }`}
            >
              {pp.ctaTitle}
            </h2>

            <button
              type="button"
              onClick={handleCtaLaunch}
              className="relative z-10 inline-flex items-center gap-4 bg-transparent border-0 p-0 text-white font-medium text-[16px] sm:text-[17px] cursor-pointer group"
            >
              <span className={ctaLaunching ? 'cta-launch-text-left' : ''}>
                {pp.ctaButton}
              </span>
              <span
                className={`flex items-center justify-center w-14 h-14 sm:w-[68px] sm:h-[68px] rounded-[12px] bg-white text-[#1F4FD8] transition-transform duration-200 ${
                  ctaLaunching ? 'cta-launch-circle-right' : 'group-hover:translate-x-1'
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
