import { useLocale } from '../context/useLocale'
import { ALL_LOCALES, CATALOG_COPY } from '../data/catalogData'
import { StableLabel } from './StableLabel'

interface PromoBannerProps {
  onRequestQuote: () => void
}

const STAR_PATH =
  'M12 0C12.6 7 17 11.4 24 12C17 12.6 12.6 17 12 24C11.4 17 7 12.6 0 12C7 11.4 11.4 7 12 0Z'

export function PromoBanner({ onRequestQuote }: PromoBannerProps) {
  const { copy } = useLocale()

  return (
    <div className="relative z-0 overflow-x-clip">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="pointer-events-none absolute top-0 left-0 -z-10 w-[clamp(140px,18vw,240px)] h-auto aspect-square -translate-x-[55%] -translate-y-[35%] -rotate-[14deg]"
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
        className="pointer-events-none absolute top-0 right-0 -z-10 w-[clamp(160px,22vw,300px)] h-auto aspect-square translate-x-1/2 -translate-y-[35%] rotate-[18deg]"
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
        <div
          style={{
            backgroundColor: 'var(--promo-bg)',
            borderColor: 'var(--promo-border)',
          }}
          className="relative overflow-hidden rounded-[24px] sm:rounded-[28px] border grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] items-stretch lg:min-h-[430px]"
        >
          <div className="p-6 sm:p-10 lg:p-12 flex flex-col justify-center gap-[18px] box-border">
            <span className="self-start bg-white/12 text-[#F5F7FA] text-[13px] font-medium px-3 py-1.5 rounded-[12px]">
              {copy.promo.badge}
            </span>
            <h2 className="m-0 font-heading font-extrabold text-[clamp(28px,3.6vw,46px)] leading-[1.08] tracking-[-0.03em] text-[#F5F7FA]">
              {copy.promo.title}
            </h2>
            <p className="m-0 text-[17px] text-[#B9C2D6] max-w-[420px]">
              {copy.promo.subtitle}
            </p>
            <div>
              <button
                type="button"
                onClick={onRequestQuote}
                className="anim-btn cursor-pointer border-0 inline-block bg-[#F5F7FA] text-[#0B1220] font-medium text-[15px] sm:text-[16px] px-6 py-3.5 rounded-[12px]"
              >
                <StableLabel
                  values={ALL_LOCALES.map((code) => CATALOG_COPY[code].promo.cta)}
                  current={copy.promo.cta}
                />
              </button>
            </div>
          </div>

          <div className="p-4 pt-0 sm:p-6 sm:pt-0 lg:p-6 lg:pl-0 box-border flex items-center">
            <div
              style={{ backgroundColor: 'var(--promo-slot-bg)' }}
              className="w-full aspect-[16/10] lg:aspect-[4/3] lg:max-h-[380px] rounded-[18px] sm:rounded-[20px] border border-white/15 overflow-hidden relative"
            >
              <img
                src="/images/manufacturing-line.jpg"
                alt={copy.promo.photoLabel}
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
