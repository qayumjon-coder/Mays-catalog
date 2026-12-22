import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useLocale } from '../context/useLocale'
import { ALL_LOCALES, CATALOG_COPY } from '../data/catalogData'
import { StableLabel } from './StableLabel'

interface HeroBannerProps {
  onBrowseCatalog: () => void
  onRequestQuote: () => void
}

const STAR_PATH =
  'M12 0C12.6 7 17 11.4 24 12C17 12.6 12.6 17 12 24C11.4 17 7 12.6 0 12C7 11.4 11.4 7 12 0Z'

const SLIDE_IMAGES = [
  '/images/hero-factory.jpg',
  '/images/about-factory.jpg',
  '/images/manufacturing-line.jpg',
] as const

export function HeroBanner({
  onBrowseCatalog,
  onRequestQuote,
}: HeroBannerProps) {
  const { copy } = useLocale()
  const [slideIndex, setSlideIndex] = useState(0)

  const slides = copy.heroSlides
  const activeSlide = slides[slideIndex] ?? slides[0]

  const goPrev = () =>
    setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)
  const goNext = () => setSlideIndex((prev) => (prev + 1) % slides.length)

  return (
    <section
      id="top"
      className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pt-4 sm:pt-5 pb-6"
    >
      <div
        style={{ background: 'var(--hero-bg)' }}
        className="relative isolate overflow-hidden rounded-[24px] sm:rounded-[28px] lg:min-h-[558px] grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] items-stretch"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute left-0 top-0 w-[180px] sm:w-[220px] h-[180px] sm:h-[220px] -translate-x-[45%] -translate-y-[25%] -rotate-[18deg]"
        >
          <path fill="#FFFFFF" fillOpacity="0.1" d={STAR_PATH} />
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute right-0 bottom-0 z-20 w-[200px] sm:w-[240px] h-[200px] sm:h-[240px] translate-x-[35%] translate-y-[35%] rotate-[14deg]"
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

        <div className="relative z-10 p-6 sm:p-10 lg:p-12 flex flex-col justify-center gap-4 sm:gap-5 box-border">
          <span className="self-start bg-white/16 text-white text-[13px] font-medium px-3 py-1.5 rounded-[12px]">
            {activeSlide.badge}
          </span>

          <h1 className="m-0 font-heading font-extrabold text-[clamp(28px,3.6vw,46px)] leading-[1.08] tracking-[-0.03em] text-white">
            {activeSlide.headline}
          </h1>

          <p className="m-0 text-[16px] sm:text-[17px] text-[#DDE8FF] max-w-[460px]">
            {activeSlide.subtitle}
          </p>

          <div className="flex flex-wrap gap-3 mt-1">
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="anim-btn cursor-pointer border-0 bg-white text-[#0B1220] font-semibold text-[15px] sm:text-[16px] px-5 sm:px-6 py-3 sm:py-3.5 rounded-[12px]"
            >
              <StableLabel
                values={ALL_LOCALES.map(
                  (code) => CATALOG_COPY[code].heroSlides[slideIndex]?.primaryCta ?? '',
                )}
                current={activeSlide.primaryCta}
              />
            </button>
            <button
              type="button"
              onClick={onRequestQuote}
              className="anim-btn cursor-pointer bg-transparent border border-white/60 hover:border-white text-white font-medium text-[15px] sm:text-[16px] px-5 sm:px-6 py-3 sm:py-3.5 rounded-[12px]"
            >
              <StableLabel
                values={ALL_LOCALES.map(
                  (code) => CATALOG_COPY[code].heroSlides[slideIndex]?.secondaryCta ?? '',
                )}
                current={activeSlide.secondaryCta}
              />
            </button>
          </div>

          <div className="flex items-center gap-3 mt-1">
            <div
              role="group"
              aria-label={copy.common.featuredAriaLabel}
              className="flex items-center gap-0.5"
            >
              {slides.map((slide, idx) => {
                const isCurrent = idx === slideIndex
                return (
                  <button
                    key={slide.badge}
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    aria-label={`${slide.badge} (${idx + 1}/${slides.length})`}
                    aria-current={isCurrent ? 'true' : undefined}
                    className="h-8 px-1 border-0 bg-transparent cursor-pointer flex items-center justify-center rounded-md"
                  >
                    <span
                      className={`block h-[6px] rounded-[3px] transition-all ${
                        isCurrent
                          ? 'w-[28px] bg-white'
                          : 'w-[10px] bg-white/45 hover:bg-white/75'
                      }`}
                    />
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-1.5 ml-1">
              <button
                type="button"
                onClick={goPrev}
                aria-label={copy.common.prevSlide}
                className="anim-btn h-8 w-8 rounded-[10px] border border-white/25 hover:border-white/60 bg-white/10 text-white flex items-center justify-center cursor-pointer p-0"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label={copy.common.nextSlide}
                className="anim-btn h-8 w-8 rounded-[10px] border border-white/25 hover:border-white/60 bg-white/10 text-white flex items-center justify-center cursor-pointer p-0"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="relative z-10 p-4 pt-0 sm:p-6 sm:pt-0 lg:p-6 lg:pl-0 box-border flex items-center">
          <div className="w-full aspect-[16/10] lg:aspect-[4/3] lg:max-h-[380px] rounded-[18px] sm:rounded-[20px] bg-white/12 border border-white/25 overflow-hidden relative">
            <img
              src={SLIDE_IMAGES[slideIndex]}
              alt={activeSlide.photoLabel}
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
