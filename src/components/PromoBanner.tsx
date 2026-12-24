import { useEffect, useLayoutEffect, useRef, useState, type SyntheticEvent } from 'react'
import {
  ArrowUpRight,
  Clock,
  Layers,
  PackageCheck,
  Tag,
} from 'lucide-react'
import { useLocale } from '../context/useLocale'
import {
  ALL_LOCALES,
  CATALOG_COPY,
  type Locale,
} from '../data/catalogData'
import { useSparkleParallaxFallback } from '../hooks/useSparkleParallaxFallback'
import { StableLabel } from './StableLabel'

interface PromoBannerProps {
  onRequestQuote: () => void
}

interface FrameInsets {
  top: number
  right: number
  bottom: number
  left: number
}

interface SlotMetrics {
  width: number
  height: number
  cx: number
  cy: number
}

interface StickyMetrics {
  width: number
  height: number
}

interface PromoFeature {
  step: string
  title: string
  text: string
  icon: 'tag' | 'layers' | 'package' | 'clock'
}

interface PromoMetric {
  value: string
  label: string
}

interface PromoCopyBundle {
  eyebrow: string
  focusHint: string
  metrics: PromoMetric[]
  items: PromoFeature[]
}

const STAR_PATH =
  'M12 0C12.6 7 17 11.4 24 12C17 12.6 12.6 17 12 24C11.4 17 7 12.6 0 12C7 11.4 11.4 7 12 0Z'

const PROMO_CONTENT: Record<Locale, PromoCopyBundle> = {
  en: {
    eyebrow: 'Full-cycle OEM & Private label',
    focusHint: 'Scroll to explore',
    metrics: [
      { value: '200+', label: 'MOQ per style' },
      { value: '7–10d', label: 'Pre-prod sample' },
      { value: 'AQL 2.5', label: 'Final quality check' },
    ],
    items: [
      {
        step: '01',
        title: 'Labels & hang tags',
        text: 'Woven neck labels, printed care tags, and custom hang tags.',
        icon: 'tag',
      },
      {
        step: '02',
        title: 'Embroidery & print',
        text: 'High-density embroidery, screen print, and DTF branding.',
        icon: 'layers',
      },
      {
        step: '03',
        title: 'Export packaging',
        text: 'Individual polybags, size stickers, barcoding, and master cartons.',
        icon: 'package',
      },
      {
        step: '04',
        title: 'Flexible MOQ',
        text: 'Orders from 200 pcs per style with 7–10 day pre-production samples.',
        icon: 'clock',
      },
    ],
  },
  ru: {
    eyebrow: 'Полный цикл OEM и Private label',
    focusHint: 'Листайте дальше',
    metrics: [
      { value: '200+', label: 'MOQ на модель' },
      { value: '7–10 дн.', label: 'Образец до партии' },
      { value: 'AQL 2.5', label: 'Финальный контроль' },
    ],
    items: [
      {
        step: '01',
        title: 'Бирки и ярлыки',
        text: 'Тканые лейблы, составники и фирменные навесные бирки.',
        icon: 'tag',
      },
      {
        step: '02',
        title: 'Вышивка и принт',
        text: 'Плотная вышивка, шелкография и DTF-брендирование.',
        icon: 'layers',
      },
      {
        step: '03',
        title: 'Экспортная упаковка',
        text: 'Индивидуальные пакеты, стикеры размеров, штрихкоды и короба.',
        icon: 'package',
      },
      {
        step: '04',
        title: 'Гибкий MOQ',
        text: 'Заказ от 200 шт. на модель и образцы за 7–10 дней.',
        icon: 'clock',
      },
    ],
  },
  uz: {
    eyebrow: 'To‘liq siklli OEM va Private label',
    focusHint: 'Pastga aylantiring',
    metrics: [
      { value: '200+', label: 'Model uchun MOQ' },
      { value: '7–10 kun', label: 'Namuna tayyorlash' },
      { value: 'AQL 2.5', label: 'Yakuniy tekshiruv' },
    ],
    items: [
      {
        step: '01',
        title: 'Yorliq va birkalar',
        text: 'To‘qima yorliqlar, parvarish teglari va brendli osma birkalar.',
        icon: 'tag',
      },
      {
        step: '02',
        title: 'Kashta va bosma',
        text: 'Zich kashta, sholkografiya va DTF bosma xizmatlari.',
        icon: 'layers',
      },
      {
        step: '03',
        title: 'Eksport qadoqlash',
        text: 'Alohida paketlar, o‘lcham stikerlari, shtrix-kod va qutilar.',
        icon: 'package',
      },
      {
        step: '04',
        title: 'Qulay MOQ',
        text: 'Har model uchun 200 donadan boshlab, namunalar 7–10 kunda.',
        icon: 'clock',
      },
    ],
  },
}

const CARD_SURFACE_STYLE = {
  background: 'var(--promo-surface)',
  borderColor: 'var(--promo-border)',
  boxShadow: 'var(--promo-shadow)',
}

const SLOT_VIGNETTE_STYLE = {
  background:
    'linear-gradient(180deg, rgba(11, 18, 32, 0.14) 0%, rgba(11, 18, 32, 0.02) 48%, rgba(11, 18, 32, 0.34) 100%)',
  boxShadow: 'inset 0 0 0 1px var(--promo-slot-border)',
}

function FeatureIcon({ icon }: { icon: PromoFeature['icon'] }) {
  switch (icon) {
    case 'tag':
      return <Tag className="w-4 h-4 sm:w-[18px] sm:h-[18px]" strokeWidth={2} aria-hidden="true" />
    case 'layers':
      return <Layers className="w-4 h-4 sm:w-[18px] sm:h-[18px]" strokeWidth={2} aria-hidden="true" />
    case 'package':
      return (
        <PackageCheck className="w-4 h-4 sm:w-[18px] sm:h-[18px]" strokeWidth={2} aria-hidden="true" />
      )
    case 'clock':
      return <Clock className="w-4 h-4 sm:w-[18px] sm:h-[18px]" strokeWidth={2} aria-hidden="true" />
  }
}

function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val))
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

export function PromoBanner({ onRequestQuote }: PromoBannerProps) {
  const { locale, copy } = useLocale()
  const details = PROMO_CONTENT[locale]

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  const [inFocus, setInFocus] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const runwayRef = useRef<HTMLElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const anchorRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const frameImgRef = useRef<HTMLImageElement>(null)
  const staticVignetteRef = useRef<HTMLDivElement>(null)
  const scrimRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const headerBlockRef = useRef<HTMLDivElement>(null)
  const featureCardRefs = useRef<Array<HTMLDivElement | null>>([])
  const ctaBlockRef = useRef<HTMLDivElement>(null)
  const progressWrapRef = useRef<HTMLDivElement>(null)
  const progressFillRef = useRef<HTMLDivElement>(null)
  const starsWrapRef = useRef<HTMLDivElement>(null)

  const baseInsetsRef = useRef<FrameInsets>({
    top: 160,
    right: 64,
    bottom: 160,
    left: 680,
  })
  const slotMetricsRef = useRef<SlotMetrics>({
    width: 560,
    height: 380,
    cx: 960,
    cy: 480,
  })
  const stickyMetricsRef = useRef<StickyMetrics>({
    width: 1440,
    height: 960,
  })
  const imgAspectRef = useRef(1.5)
  const baseRadiusRef = useRef(20)
  const cardLiftRef = useRef(0)
  const inFocusRef = useRef(false)
  const syncMotionRef = useRef<(() => void) | null>(null)

  useSparkleParallaxFallback(containerRef)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useLayoutEffect(() => {
    if (reducedMotion) return

    function measureAnchor() {
      const stickyEl = stickyRef.current
      const anchorEl = anchorRef.current
      if (!stickyEl || !anchorEl) return
      const s = stickyEl.getBoundingClientRect()
      const a = anchorEl.getBoundingClientRect()
      const lift = cardLiftRef.current
      const aTop = a.top - lift
      const aBottom = a.bottom - lift
      baseInsetsRef.current = {
        top: Math.max(0, aTop - s.top),
        right: Math.max(0, s.right - a.right),
        bottom: Math.max(0, s.bottom - aBottom),
        left: Math.max(0, a.left - s.left),
      }
      slotMetricsRef.current = {
        width: Math.max(1, a.width),
        height: Math.max(1, a.height),
        cx: a.left - s.left + a.width / 2,
        cy: aTop - s.top + a.height / 2,
      }
      stickyMetricsRef.current = {
        width: Math.max(1, s.width),
        height: Math.max(1, s.height),
      }
      baseRadiusRef.current = (stickyEl.offsetWidth || window.innerWidth) >= 640 ? 20 : 18
    }

    function applyProgress(progress: number) {
      const base = baseInsetsRef.current
      const startR = baseRadiusRef.current
      const slot = slotMetricsRef.current
      const sticky = stickyMetricsRef.current
      const aspect = Math.max(0.2, imgAspectRef.current)

      // Phase 1: Aperture frame expands from card slot -> full viewport (0 -> 0.25)
      const expandT = smoothstep(0, 0.25, progress)
      // Phase 3: Graceful pull-in before handing off to Fabrics (0.84 -> 1)
      const exitT = smoothstep(0.84, 1, progress)

      const topInset = lerp(base.top, 0, expandT) + lerp(0, 20, exitT)
      const rightInset = lerp(base.right, 0, expandT) + lerp(0, 24, exitT)
      const bottomInset = lerp(base.bottom, 0, expandT) + lerp(0, 20, exitT)
      const leftInset = lerp(base.left, 0, expandT) + lerp(0, 24, exitT)
      const radius = lerp(startR, 0, expandT) + lerp(0, 28, exitT)

      if (frameRef.current) {
        frameRef.current.style.clipPath = `inset(${topInset.toFixed(1)}px ${rightInset.toFixed(1)}px ${bottomInset.toFixed(1)}px ${leftInset.toFixed(1)}px round ${radius.toFixed(1)}px)`
      }

      // Keep photo cleanly framed (exact cover) inside the card slot at rest,
      // then smoothly scale and center it to fill the full viewport on scroll.
      if (frameImgRef.current) {
        const fullW = Math.max(sticky.width, sticky.height * aspect)
        const fullH = fullW / aspect
        const slotW = Math.max(slot.width, slot.height * aspect)
        const startScale = slotW / fullW
        const scale = lerp(startScale, 1, expandT)
        const startTx = slot.cx - sticky.width / 2
        const startTy = slot.cy - sticky.height / 2
        const tx = lerp(startTx, 0, expandT)
        const ty = lerp(startTy, 0, expandT)
        frameImgRef.current.style.width = `${fullW.toFixed(1)}px`
        frameImgRef.current.style.height = `${fullH.toFixed(1)}px`
        frameImgRef.current.style.transform = `translate3d(calc(-50% + ${tx.toFixed(1)}px), calc(-50% + ${ty.toFixed(1)}px), 0) scale(${scale.toFixed(4)})`
      }

      if (anchorRef.current) {
        const borderFade = 1 - smoothstep(0, 0.05, progress)
        anchorRef.current.style.opacity = String(borderFade)
      }

      // Editorial card fades out cleanly before the aperture crosses left
      const cardFade = 1 - smoothstep(0, 0.09, progress)
      const cardLift = -28 * smoothstep(0, 0.2, progress)
      cardLiftRef.current = cardLift
      if (cardRef.current) {
        cardRef.current.style.opacity = String(cardFade)
        cardRef.current.style.transform = `translate3d(0, ${cardLift.toFixed(1)}px, 0)`
        cardRef.current.style.pointerEvents = cardFade < 0.15 ? 'none' : 'auto'
      }

      if (staticVignetteRef.current) {
        staticVignetteRef.current.style.opacity = String(cardFade)
      }

      if (starsWrapRef.current) {
        starsWrapRef.current.style.opacity = String(1 - smoothstep(0.05, 0.22, progress))
      }

      // Fullscreen moody editorial scrim
      const scrimIn = smoothstep(0.10, 0.27, progress)
      const scrimOut = 1 - smoothstep(0.84, 0.98, progress)
      if (scrimRef.current) {
        scrimRef.current.style.opacity = String(scrimIn * scrimOut)
      }

      // Phase 2: Staggered showcase reveal (0.24 -> 0.84)
      const masterIn = smoothstep(0.24, 0.34, progress)
      const masterOut = 1 - smoothstep(0.77, 0.88, progress)
      const masterAlpha = masterIn * masterOut

      if (contentRef.current) {
        contentRef.current.style.opacity = String(masterOut)
        contentRef.current.style.pointerEvents = masterAlpha > 0.2 ? 'auto' : 'none'
      }

      if (headerBlockRef.current) {
        const hIn = smoothstep(0.23, 0.37, progress)
        headerBlockRef.current.style.opacity = String(hIn)
        headerBlockRef.current.style.transform = `translate3d(0, ${lerp(28, 0, hIn).toFixed(1)}px, 0)`
      }

      featureCardRefs.current.forEach((el, idx) => {
        if (!el) return
        const start = 0.28 + idx * 0.035
        const t = smoothstep(start, start + 0.14, progress)
        el.style.opacity = String(t)
        el.style.transform = `translate3d(0, ${lerp(32, 0, t).toFixed(1)}px, 0)`
      })

      if (ctaBlockRef.current) {
        const cIn = smoothstep(0.42, 0.56, progress)
        ctaBlockRef.current.style.opacity = String(cIn)
        ctaBlockRef.current.style.transform = `translate3d(0, ${lerp(22, 0, cIn).toFixed(1)}px, 0)`
      }

      const barT = clamp((progress - 0.24) / (0.84 - 0.24), 0, 1)
      if (progressWrapRef.current) {
        progressWrapRef.current.style.opacity = String(masterAlpha)
      }
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${barT.toFixed(3)})`
      }

      const nextInFocus = progress >= 0.24 && progress <= 0.88
      if (nextInFocus !== inFocusRef.current) {
        inFocusRef.current = nextInFocus
        setInFocus(nextInFocus)
      }
    }

    function readRawProgress() {
      const runway = runwayRef.current
      const sticky = stickyRef.current
      if (!runway || !sticky) return 0
      const rect = runway.getBoundingClientRect()
      const maxTravel = Math.max(1, runway.offsetHeight - sticky.offsetHeight)
      return rect.top >= 0 ? 0 : clamp(-rect.top / maxTravel, 0, 1)
    }

    const syncMotion = () => {
      const img = frameImgRef.current
      if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
        imgAspectRef.current = img.naturalWidth / img.naturalHeight
      }
      measureAnchor()
      applyProgress(readRawProgress())
    }
    syncMotionRef.current = syncMotion
    syncMotion()

    let rafId = 0
    const onScroll = () => {
      if (rafId) return
      rafId = requestAnimationFrame(() => {
        rafId = 0
        applyProgress(readRawProgress())
      })
    }

    const onResize = () => {
      syncMotion()
    }

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            onResize()
          })
        : null

    if (resizeObserver && stickyRef.current) {
      resizeObserver.observe(stickyRef.current)
      if (anchorRef.current) {
        resizeObserver.observe(anchorRef.current)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      syncMotionRef.current = null
      if (rafId) cancelAnimationFrame(rafId)
      resizeObserver?.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [reducedMotion])

  function handleFrameImageLoad(event: SyntheticEvent<HTMLImageElement>) {
    const img = event.currentTarget
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      imgAspectRef.current = img.naturalWidth / img.naturalHeight
      syncMotionRef.current?.()
    }
  }

  function renderInitialCardContent(includeImg: boolean) {
    return (
      <div
        ref={includeImg ? undefined : cardRef}
        style={CARD_SURFACE_STYLE}
        className="relative overflow-hidden rounded-[24px] sm:rounded-[28px] border grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] items-stretch lg:min-h-[450px]"
      >
        {/* Brand Sparkle Accents (matching HeroBanner & Footer) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute -left-14 -bottom-14 w-44 h-44 -rotate-[14deg]"
        >
          <path
            fill="none"
            stroke="#FFFFFF"
            style={{ strokeOpacity: 'var(--promo-star-stroke-opacity)' }}
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            d={STAR_PATH}
          />
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute left-[38%] -top-12 w-36 h-36 rotate-[18deg]"
        >
          <path
            fill="#FFFFFF"
            style={{ fillOpacity: 'var(--promo-star-fill-opacity)' }}
            d={STAR_PATH}
          />
        </svg>

        {/* Editorial Left Column */}
        <div className="relative z-10 p-6 sm:p-10 lg:py-12 lg:pl-12 lg:pr-10 flex flex-col justify-center items-start gap-[18px] box-border">
          <span
            style={{ backgroundColor: 'var(--promo-badge-bg)' }}
            className="inline-flex items-center text-white text-[13px] font-medium px-3.5 py-1.5 rounded-[12px]"
          >
            {copy.promo.badge}
          </span>

          <h2 className="m-0 font-heading font-extrabold text-[clamp(28px,3.8vw,48px)] leading-[1.06] tracking-[-0.03em] text-white">
            {copy.promo.title}
          </h2>

          <p
            style={{ color: 'var(--promo-subtitle-color)' }}
            className="m-0 text-[15px] sm:text-[17px] leading-[1.58] max-w-[430px]"
          >
            {copy.promo.subtitle}
          </p>

          <div className="mt-2 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4 w-full sm:w-auto">
            <button
              type="button"
              onClick={onRequestQuote}
              style={{
                color: 'var(--promo-btn-text)',
                boxShadow: 'var(--promo-btn-shadow)',
              }}
              className="group anim-btn cursor-pointer border-0 w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[var(--promo-btn-bg)] hover:bg-[var(--promo-btn-hover)] font-semibold text-[15px] px-6 py-3.5 rounded-[12px]"
            >
              <StableLabel
                values={ALL_LOCALES.map((code) => CATALOG_COPY[code].promo.cta)}
                current={copy.promo.cta}
              />
              <ArrowUpRight
                className="w-[18px] h-[18px] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </button>

            <span
              style={{ color: 'var(--promo-note-color)' }}
              className="text-center sm:text-left text-[13px] font-medium"
            >
              {copy.heroQuickQuote.replyTimeLabel}
            </span>
          </div>
        </div>

        {/* Right Integrated Photo Slot */}
        <div className="relative z-10 p-4 pt-0 sm:p-6 sm:pt-0 lg:p-6 lg:pl-0 box-border flex">
          <div
            ref={includeImg ? undefined : anchorRef}
            style={{ backgroundColor: includeImg ? 'var(--promo-slot-bg)' : undefined }}
            className={`relative w-full aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[380px] rounded-[18px] sm:rounded-[20px] overflow-hidden ${
              includeImg ? 'border border-[var(--promo-slot-border)]' : ''
            }`}
          >
            {includeImg && (
              <>
                <img
                  src="/images/manufacturing-line.jpg"
                  alt={copy.promo.photoLabel}
                  className="w-full h-full object-cover object-center contrast-[1.04] saturate-[0.94]"
                />
                <div
                  aria-hidden="true"
                  style={SLOT_VIGNETTE_STYLE}
                  className="absolute inset-0"
                />
              </>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (reducedMotion) {
    return (
      <div ref={containerRef} className="relative z-0 overflow-x-clip">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute top-0 left-0 -z-10 w-[clamp(140px,18vw,240px)] h-auto aspect-square [transform:translate(-55%,-35%)_rotate(-14deg)] sparkle-parallax-left"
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

        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute top-0 right-0 -z-10 w-[clamp(160px,22vw,300px)] h-auto aspect-square [transform:translate(50%,-35%)_rotate(18deg)] sparkle-parallax-right"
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

        <section
          id="private-label"
          className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-16 sm:pb-[88px]"
        >
          {renderInitialCardContent(true)}
        </section>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="relative z-0 overflow-x-clip">
      <div
        ref={starsWrapRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[140px] sm:top-[160px] -z-10"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute top-0 left-0 w-[clamp(140px,18vw,240px)] h-auto aspect-square [transform:translate(-55%,-35%)_rotate(-14deg)] sparkle-parallax-left"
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

        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute top-0 right-0 w-[clamp(160px,22vw,300px)] h-auto aspect-square [transform:translate(50%,-35%)_rotate(18deg)] sparkle-parallax-right"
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
      </div>

      <section
        id="private-label"
        ref={runwayRef}
        aria-label={copy.promo.title}
        className="relative min-h-[260svh] sm:min-h-[290svh] pb-16 sm:pb-[88px]"
      >
        <div
          ref={stickyRef}
          className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center"
        >
          {/* Initial Heavy Architectural Card Stage */}
          <div className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pt-[152px] pb-6 sm:pt-[136px] lg:pt-[122px]">
            {renderInitialCardContent(false)}
          </div>

          {/* Expanding Clipped Aperture Frame (photo smoothly scales from slot cover -> full viewport cover) */}
          <div
            ref={frameRef}
            className="absolute inset-0 z-10 overflow-hidden pointer-events-none will-change-[clip-path]"
          >
            <img
              ref={frameImgRef}
              onLoad={handleFrameImageLoad}
              src="/images/manufacturing-line.jpg"
              alt={copy.promo.photoLabel}
              className="absolute left-1/2 top-1/2 max-w-none select-none contrast-[1.04] saturate-[0.94] will-change-transform"
            />

            {/* Subtle editorial vignette matching the initial card slot */}
            <div
              ref={staticVignetteRef}
              style={SLOT_VIGNETTE_STYLE}
              className="absolute inset-0"
            />

            {/* Deep full-screen moody scrim during expanded showcase */}
            <div
              ref={scrimRef}
              style={{
                opacity: 0,
                background: 'var(--promo-scrim)',
              }}
              className="absolute inset-0"
            />
          </div>

          {/* Revealed Full-Bleed Private Label Showcase (Staggered Cards + Icons) */}
          <div
            ref={contentRef}
            inert={!inFocus}
            style={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex items-center px-4 sm:px-8 pt-[180px] pb-[68px] sm:pt-[140px] lg:pt-[122px] sm:pb-20 box-border pointer-events-none"
          >
            <div className="w-full max-w-[1200px] mx-auto flex flex-col gap-3.5 sm:gap-7">
              <div
                ref={headerBlockRef}
                className="flex flex-col gap-2 sm:gap-4 max-w-[740px]"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    style={{
                      backgroundColor: 'var(--promo-pill-bg)',
                      borderColor: 'var(--promo-glass-border)',
                    }}
                    className="inline-flex items-center gap-2 rounded-full border backdrop-blur-md px-3 py-1 sm:py-1.5 text-[12px] sm:text-[13px] font-semibold tracking-[0.03em] text-[#8CB2FF]"
                  >
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-[#4F8BFF]"
                    />
                    {details.eyebrow}
                  </span>
                </div>
                <h2 className="m-0 font-heading font-extrabold text-[clamp(26px,4.8vw,60px)] leading-[1.04] tracking-[-0.035em] text-white">
                  {copy.promo.title}
                </h2>
                <p className="m-0 text-[14px] sm:text-[18px] leading-[1.45] sm:leading-[1.6] text-[#DDE8FF]/90 max-w-[580px]">
                  {copy.promo.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
                {details.items.map((item, idx) => (
                  <div
                    key={item.step}
                    ref={(el) => {
                      featureCardRefs.current[idx] = el
                    }}
                    style={{
                      backgroundColor: 'var(--promo-glass-bg)',
                      borderColor: 'var(--promo-glass-border)',
                      boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
                    }}
                    className="rounded-[16px] sm:rounded-[20px] border backdrop-blur-md p-3.5 sm:p-6 transition-[border-color] duration-200 hover:border-[#6B9BFF]/60"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2.5 sm:mb-4">
                      <span className="inline-flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-[10px] sm:rounded-[12px] bg-[#2F6BFF]/22 border border-[#6B9BFF]/32 text-[#8CB2FF]">
                        <FeatureIcon icon={item.icon} />
                      </span>
                      <span className="font-heading font-bold text-[11px] sm:text-[12px] tracking-[0.08em] text-white/45">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="m-0 mb-1 sm:mb-1.5 font-heading font-bold text-[14px] sm:text-[19px] leading-snug text-white">
                      {item.title}
                    </h3>
                    <p className="m-0 text-[12px] sm:text-[14px] leading-[1.4] sm:leading-[1.55] text-[#CBD5E1]">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>

              <div
                ref={ctaBlockRef}
                className="flex flex-wrap items-center justify-between gap-4 pt-1"
              >
                <button
                  type="button"
                  onClick={onRequestQuote}
                  className="group anim-btn cursor-pointer border-0 inline-flex items-center gap-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-[14px] sm:text-[16px] px-5 sm:px-7 py-3 sm:py-3.5 rounded-[12px] whitespace-nowrap"
                >
                  <StableLabel
                    values={ALL_LOCALES.map((code) => CATALOG_COPY[code].promo.cta)}
                    current={copy.promo.cta}
                  />
                  <ArrowUpRight
                    className="w-[18px] h-[18px] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                </button>

                <div
                  style={{
                    backgroundColor: 'var(--promo-pill-bg)',
                    borderColor: 'var(--promo-glass-border)',
                  }}
                  className="hidden sm:flex items-center divide-x divide-white/15 rounded-[14px] border backdrop-blur-md"
                >
                  {details.metrics.map((metric) => (
                    <div key={metric.label} className="px-5 py-2.5">
                      <span className="font-heading font-bold text-[15px] text-white mr-2 tabular-nums">
                        {metric.value}
                      </span>
                      <span className="text-[12px] text-[#CBD5E1]">
                        {metric.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Subtle Bottom Focus Progress Pill */}
          <div
            ref={progressWrapRef}
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-x-0 bottom-5 sm:bottom-7 z-20 px-4 sm:px-8"
          >
            <div
              style={{
                backgroundColor: 'var(--promo-pill-bg)',
                borderColor: 'var(--promo-glass-border)',
              }}
              className="max-w-[1200px] mx-auto flex items-center gap-3 text-[12px] sm:text-[13px] text-[#DDE8FF] rounded-full border backdrop-blur-md px-4 py-2 w-fit"
            >
              <span>{copy.promo.badge}</span>
              <div className="h-0.5 w-24 sm:w-40 bg-white/20 overflow-hidden rounded-full">
                <div
                  ref={progressFillRef}
                  style={{ transform: 'scaleX(0)' }}
                  className="h-full w-full origin-left bg-[#2F6BFF]"
                />
              </div>
              <span className="hidden sm:inline">{details.focusHint}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
