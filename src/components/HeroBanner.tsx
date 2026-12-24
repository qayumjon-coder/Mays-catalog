import { useRef, useState } from 'react'
import { useLocale } from '../context/useLocale'
import {
  formatLeadTime,
  formatPriceFrom,
  type CatalogProduct,
} from '../data/catalogData'
import { useSparkleParallaxFallback } from '../hooks/useSparkleParallaxFallback'

interface HeroBannerProps {
  featuredProducts: CatalogProduct[]
  savedIds: Set<string>
  quoteIds: Set<string>
  onBrowseCatalog: () => void
  onRequestQuote: () => void
  onToggleSave: (productId: string) => void
  onAddToQuote: (productId: string) => void
  onOpenProduct: (product: CatalogProduct) => void
}

const STAR_PATH =
  'M12 0C12.6 7 17 11.4 24 12C17 12.6 12.6 17 12 24C11.4 17 7 12.6 0 12C7 11.4 11.4 7 12 0Z'

const TICKER_ICONS = [
  <svg
    key="check"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12l5 5 9-10" />
  </svg>,
  <svg
    key="box"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 8l-9-5-9 5v8l9 5 9-5z" />
    <path d="M3 8l9 5 9-5M12 13v8" />
  </svg>,
  <svg
    key="clock"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>,
  <svg
    key="tag"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 12V4h8l9 9-8 8-9-9z" />
    <circle cx="7.5" cy="8.5" r="1" />
  </svg>,
  <svg
    key="globe"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
  </svg>,
  <svg
    key="shield"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
    <path d="M9 12l2 2 4-4" />
  </svg>,
  <svg
    key="labels"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 12V4h8l9 9-8 8-9-9z" />
    <circle cx="7.5" cy="8.5" r="1" />
  </svg>,
]

export function HeroBanner({
  featuredProducts,
  savedIds,
  quoteIds,
  onBrowseCatalog,
  onRequestQuote,
  onToggleSave,
  onAddToQuote,
  onOpenProduct,
}: HeroBannerProps) {
  const { locale, copy } = useLocale()
  const lead = copy.heroSlides[0]
  const qq = copy.heroQuickQuote

  const [activeIndex, setActiveIndex] = useState(0)
  const [swatchMap, setSwatchMap] = useState<Record<string, number>>({})
  const heroRef = useRef<HTMLElement>(null)
  useSparkleParallaxFallback(heroRef)

  const activeProduct = featuredProducts[activeIndex] ?? featuredProducts[0]
  const activeSwatchIdx = activeProduct ? swatchMap[activeProduct.id] ?? 0 : 0
  const activeSwatchColor =
    activeProduct?.colorSwatches[activeSwatchIdx] ??
    activeProduct?.colorSwatches[0] ??
    '#2F6BFF'

  const productTitle = activeProduct
    ? copy.subCategories[activeProduct.subCategory]
    : ''
  const fabricName = activeProduct ? copy.fabrics[activeProduct.fabricKey] : ''
  const isSaved = activeProduct ? savedIds.has(activeProduct.id) : false
  const inQuote = activeProduct ? quoteIds.has(activeProduct.id) : false

  function handlePrev() {
    setActiveIndex((prev) =>
      prev === 0 ? featuredProducts.length - 1 : prev - 1,
    )
  }

  function handleNext() {
    setActiveIndex((prev) => (prev + 1) % featuredProducts.length)
  }

  const tickerEntries = qq.tickerItems.map((label, idx) => ({
    label,
    icon: TICKER_ICONS[idx % TICKER_ICONS.length],
  }))

  return (
    <>
      <section
        ref={heroRef}
        style={{ background: 'var(--hero-section-bg)' }}
        className="relative z-0 isolate overflow-hidden w-full -mt-7 sm:-mt-10 pt-[76px] sm:pt-[112px] lg:pt-[136px] pb-24 sm:pb-28 lg:pb-36"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute left-0 top-0 -z-10 w-[260px] lg:w-[300px] h-[260px] lg:h-[300px] [transform:translate(-45%,-25%)_rotate(-18deg)] sparkle-parallax-left"
        >
          <path fill="#FFFFFF" fillOpacity="0.1" d={STAR_PATH} />
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute right-0 bottom-6 -z-10 w-[280px] lg:w-[320px] h-[280px] lg:h-[320px] [transform:translate(35%,20%)_rotate(14deg)] sparkle-parallax-right"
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
          <div className="flex flex-wrap gap-8 lg:gap-12 items-center">
            {/* Left Copy Column */}
            <div className="flex-[1_1_520px] min-w-0 flex flex-col gap-6 sm:gap-7 items-start">
              <span className="bg-white/16 text-white text-[13px] font-medium px-3.5 py-1.5 rounded-[12px]">
                {lead.badge}
              </span>

              <h1 className="m-0 font-heading font-extrabold text-[clamp(38px,5vw,68px)] leading-[1.03] tracking-[-0.03em] text-white">
                {lead.headline}
              </h1>

              <p className="m-0 text-[17px] sm:text-[19px] leading-[1.55] text-[#DDE8FF] max-w-[500px]">
                {lead.subtitle}
              </p>

              <div className="flex flex-col-reverse sm:inline-flex sm:flex-row w-full sm:w-auto rounded-[16px] bg-white/14 p-1 gap-1 shadow-[0_12px_30px_rgba(0,0,0,0.18)]">
                <button
                  type="button"
                  onClick={onBrowseCatalog}
                  className="flex items-center justify-center sm:justify-start bg-white hover:bg-[#F3F6FD] text-[#0B1220] font-semibold text-[16px] px-7 min-h-[52px] rounded-[12px] border-0 cursor-pointer transition-colors duration-150"
                >
                  {lead.primaryCta}
                </button>
                <button
                  type="button"
                  onClick={onRequestQuote}
                  className="flex flex-col items-center sm:items-start justify-center text-center sm:text-left bg-transparent hover:bg-white/10 text-white px-5 py-2.5 sm:py-2 text-[13px] leading-[1.35] min-h-[52px] rounded-[12px] box-border border-0 cursor-pointer transition-colors duration-150"
                >
                  <span className="font-semibold">{qq.needQuoteLabel}</span>
                  <span className="text-white/90">{qq.replyTimeLabel}</span>
                </button>
              </div>
            </div>

            {/* Right Featured SKU Switcher Card */}
            {activeProduct && (
              <div className="flex-[1_1_440px] min-w-0 bg-[var(--surface)] border border-[var(--border)] rounded-[28px] p-5 sm:p-7 box-border shadow-[0_20px_50px_rgba(0,0,0,0.25)] text-[var(--text)]">
                {/* Card Top Bar */}
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="rounded-[10px] bg-[var(--icon-chip-bg)] text-[var(--accent-text)] px-2.5 py-1 text-[12px] font-bold tracking-wide">
                      {activeProduct.code}
                    </span>
                    <span className="text-[12px] font-semibold text-[var(--text-muted)]">
                      {copy.common.popularTag}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label={copy.common.prevSlide}
                      className="anim-btn flex items-center justify-center w-9 h-9 rounded-[10px] border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--accent)] text-[var(--text)] cursor-pointer p-0"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M15 18l-6-6 6-6" />
                      </svg>
                    </button>
                    <span className="min-w-[38px] text-center text-[12px] font-semibold tabular-nums text-[var(--text-muted)]">
                      {activeIndex + 1} / {featuredProducts.length}
                    </span>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label={copy.common.nextSlide}
                      className="anim-btn flex items-center justify-center w-9 h-9 rounded-[10px] border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--accent)] text-[var(--text)] cursor-pointer p-0"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M9 18l6-6-6-6" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Product Showcase Stage */}
                <div className="relative rounded-[18px] bg-[var(--surface-subtle)] border border-[var(--border)] p-4 sm:p-5 flex flex-col justify-between min-h-[196px] sm:min-h-[212px] overflow-hidden">
                  <div
                    aria-hidden="true"
                    style={{
                      background: `radial-gradient(circle at 82% 24%, ${activeSwatchColor}33 0%, transparent 62%)`,
                    }}
                    className="pointer-events-none absolute inset-0 transition-all duration-300"
                  />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="rounded-[8px] bg-[var(--surface)]/90 border border-[var(--border)] px-2.5 py-1 text-[12px] font-medium text-[var(--text-secondary)]">
                      {fabricName} · {activeProduct.gsm}
                    </span>

                    <button
                      type="button"
                      onClick={() => onToggleSave(activeProduct.id)}
                      aria-pressed={isSaved}
                      aria-label={
                        isSaved
                          ? `${copy.common.unsaveItem} ${productTitle}`
                          : `${copy.common.saveItem} ${productTitle}`
                      }
                      className={`anim-btn flex items-center justify-center w-9 h-9 rounded-[10px] border cursor-pointer p-0 ${
                        isSaved
                          ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                          : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill={isSaved ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />
                      </svg>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenProduct(activeProduct)}
                    className="relative z-10 my-3 text-left bg-transparent border-0 p-0 cursor-pointer group"
                  >
                    <div className="font-heading font-extrabold text-[24px] sm:text-[26px] leading-tight tracking-[-0.02em] text-[var(--text)] group-hover:text-[var(--accent-text)] transition-colors">
                      {productTitle} · {activeProduct.code}
                    </div>
                    <div className="mt-1 text-[14px] text-[var(--text-muted)]">
                      {activeProduct.sizes} · {formatLeadTime(activeProduct.leadTime, copy)}
                    </div>
                  </button>

                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-1.5" role="group" aria-label={copy.dialogs.colorsLabel}>
                      {activeProduct.colorSwatches.map((hex, idx) => {
                        const selected = idx === activeSwatchIdx
                        return (
                          <button
                            key={hex}
                            type="button"
                            onClick={() =>
                              setSwatchMap((prev) => ({
                                ...prev,
                                [activeProduct.id]: idx,
                              }))
                            }
                            aria-label={`${hex}`}
                            aria-pressed={selected}
                            style={{
                              backgroundColor: hex,
                              borderColor: 'var(--swatch-border)',
                            }}
                            className={`w-5 h-5 rounded-full border cursor-pointer p-0 transition-transform ${
                              selected
                                ? 'scale-110 ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--surface-subtle)]'
                                : 'opacity-85 hover:opacity-100'
                            }`}
                          />
                        )
                      })}
                      <span className="ml-1 text-[12px] font-medium text-[var(--accent-text)]">
                        {activeProduct.colorsCount} {copy.common.colorsSuffix}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="font-heading font-extrabold text-[20px] text-[var(--text)]">
                        {formatPriceFrom(locale, copy, activeProduct.priceFrom)}
                      </span>
                      <span className="ml-2 text-[12px] text-[var(--text-muted)]">
                        {copy.common.moqPrefix} {activeProduct.moq} {copy.common.pcsSuffix}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="flex flex-wrap gap-2 sm:gap-2.5 mt-5 pt-4 border-t border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(activeProduct)}
                    className="anim-btn cursor-pointer rounded-[12px] border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--accent)] px-3.5 sm:px-4 min-h-[48px] text-[13px] sm:text-[14px] font-semibold text-[var(--text)] whitespace-nowrap"
                  >
                    {copy.common.viewSpecs}
                  </button>

                  <button
                    type="button"
                    onClick={() => onAddToQuote(activeProduct.id)}
                    className={`anim-btn flex-1 inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-[12px] border-0 px-3.5 sm:px-5 min-h-[48px] text-[14px] sm:text-[15px] font-semibold text-white whitespace-nowrap cursor-pointer ${
                      inQuote
                        ? 'bg-emerald-600'
                        : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)]'
                    }`}
                  >
                    {inQuote ? (
                      <>
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                        <span>{copy.common.addedToQuote}</span>
                      </>
                    ) : (
                      <>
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
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                        <span>{copy.common.addToQuote}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Masked Ticker Row */}
          <div
            style={{
              WebkitMaskImage:
                'linear-gradient(90deg, transparent 0, #000 4%, #000 96%, transparent 100%)',
              maskImage:
                'linear-gradient(90deg, transparent 0, #000 4%, #000 96%, transparent 100%)',
            }}
            className="hero-marquee-wrap mt-12 sm:mt-16 lg:mt-20 overflow-hidden"
          >
            <div className="hero-marquee-track flex gap-3 w-max">
              {[...tickerEntries, ...tickerEntries].map((item, idx) => (
                <span
                  key={`${item.label}-${idx}`}
                  aria-hidden={idx >= tickerEntries.length ? true : undefined}
                  className="inline-flex items-center gap-2.5 h-[52px] px-5 rounded-[12px] bg-white/12 text-white font-semibold text-[15px] whitespace-nowrap flex-none"
                >
                  {item.icon}
                  <span>{item.label}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Arch Sheet Transition */}
      <div
        aria-hidden="true"
        className="relative z-[1] h-10 -mt-10 bg-[var(--bg)] rounded-t-[40px]"
      />
    </>
  )
}
