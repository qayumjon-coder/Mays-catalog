import { useLocale } from '../context/useLocale'
import {
  ALL_LOCALES,
  CATALOG_COPY,
  CATALOG_PRODUCTS,
  formatProductCount,
  type CategoryKey,
  type SubCategoryKey,
} from '../data/catalogData'
import { StableLabel } from './StableLabel'

interface CategoriesBentoProps {
  onSelectCategory: (category: CategoryKey) => void
  onSelectSubCategory: (sub: SubCategoryKey) => void
}

const STAR_PATH =
  'M12 0C12.6 7 17 11.4 24 12C17 12.6 12.6 17 12 24C11.4 17 7 12.6 0 12C7 11.4 11.4 7 12 0Z'

const TOPS_SUBS: SubCategoryKey[] = [
  't-shirts',
  'polo-shirts',
  'sweatshirts',
  'hoodies',
]

export function CategoriesBento({
  onSelectCategory,
  onSelectSubCategory,
}: CategoriesBentoProps) {
  const { copy } = useLocale()

  const topsCount = CATALOG_PRODUCTS.filter(
    (p) => p.categoryKey === 'tops'
  ).length
  const bottomsCount = CATALOG_PRODUCTS.filter(
    (p) => p.categoryKey === 'bottoms'
  ).length
  const sleepwearCount = CATALOG_PRODUCTS.filter(
    (p) => p.categoryKey === 'sleepwear'
  ).length

  return (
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

      <section
        id="categories"
        className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-16 sm:pb-[88px]"
      >
        <div className="flex flex-wrap gap-4 justify-between items-center mb-7">
          <h2 className="m-0 font-heading font-extrabold text-[clamp(28px,3.4vw,40px)] tracking-[-0.02em]">
            {copy.sections.categoriesTitle}
          </h2>
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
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

        <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-4">
          {/* Tops tall Bento Card */}
          <div
            style={{ backgroundColor: 'var(--cat-tops-bg)' }}
            className="group anim-card relative overflow-hidden flex flex-col justify-between min-h-[210px] sm:min-h-[380px] lg:min-h-[480px] box-border p-6 sm:p-7 rounded-[24px] sm:rounded-[28px] text-[var(--text)]"
          >
            {/* Dedicated right-column zone so decorative cards never overlap header arrow or bottom-left pills */}
            <div
              aria-hidden="true"
              className="hidden sm:block pointer-events-none absolute right-6 top-[96px] bottom-6 w-[42%] z-0"
            >
              <div className="absolute right-0 top-2 w-[78%] max-w-[200px] rotate-[6deg] bg-[var(--surface)] rounded-[20px] p-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)] transition-transform duration-300 group-hover:rotate-[4deg] group-hover:-translate-y-1">
                <div className="w-full aspect-square bg-[var(--surface-subtle)] rounded-[12px] flex items-center justify-center text-center px-2 text-[var(--text-muted)] text-[14px]">
                  {copy.subCategories['t-shirts']}
                </div>
              </div>
              <div className="absolute left-0 bottom-2 w-[62%] max-w-[155px] -rotate-[6deg] bg-[var(--surface)] rounded-[20px] p-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)] transition-transform duration-300 group-hover:-rotate-[4deg] group-hover:translate-y-1">
                <div className="w-full aspect-square bg-[var(--surface-subtle)] rounded-[12px] flex items-center justify-center text-center px-2 text-[var(--text-muted)] text-[13px]">
                  {copy.subCategories.hoodies}
                </div>
              </div>
            </div>

            <div className="relative z-10 flex justify-between items-start gap-3">
              <div>
                <p className="m-0 font-heading font-extrabold text-[clamp(24px,2.6vw,34px)] tracking-[-0.02em]">
                  {copy.categories.tops}
                </p>
                <p className="m-0 mt-0.5 text-[14px] text-[var(--text-muted)]">
                  {formatProductCount(topsCount, copy)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectCategory('tops')}
                aria-label={copy.categories.tops}
                className="anim-btn cursor-pointer border-0 flex items-center justify-center w-11 h-11 rounded-[12px] bg-[var(--surface)] hover:bg-[var(--accent)] hover:text-white text-[var(--text)] flex-none transition-colors"
              >
                <svg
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
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            </div>

            <div className="relative z-10 flex flex-wrap gap-2 sm:max-w-[50%] mt-6 sm:mt-8">
              {TOPS_SUBS.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => onSelectSubCategory(sub)}
                  className="anim-btn cursor-pointer border-0 bg-[var(--surface)] hover:bg-[var(--accent)] hover:text-white text-[var(--text)] text-[14px] font-medium px-3.5 py-2 rounded-[12px] transition-colors"
                >
                  <StableLabel
                    values={ALL_LOCALES.map(
                      (code) => CATALOG_COPY[code].subCategories[sub],
                    )}
                    current={copy.subCategories[sub]}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Right Stacked Bento Cards */}
          <div className="flex flex-col gap-4">
            {[
              {
                category: 'bottoms' as const,
                sub: 'joggers' as const,
                title: copy.categories.bottoms,
                count: bottomsCount,
                chip: copy.subCategories.joggers,
              },
              {
                category: 'sleepwear' as const,
                sub: 'pyjamas' as const,
                title: copy.categories.sleepwear,
                count: sleepwearCount,
                chip: copy.subCategories.pyjamas,
              },
            ].map((item) => (
              <div
                key={item.category}
                style={{ backgroundColor: 'var(--cat-alt-bg)' }}
                className="group anim-card relative overflow-hidden flex flex-col justify-between min-h-[152px] sm:min-h-[228px] lg:min-h-[232px] box-border p-6 sm:p-7 rounded-[24px] sm:rounded-[28px] text-[var(--text)]"
              >
                {/* Positioned cleanly below header row & arrow button */}
                <div
                  aria-hidden="true"
                  className="hidden sm:block pointer-events-none absolute right-7 bottom-4 w-[108px] lg:w-[112px] rotate-[6deg] z-0 bg-[var(--surface)] rounded-[18px] p-2 shadow-[0_8px_24px_rgba(0,0,0,0.12)] transition-transform duration-300 group-hover:rotate-[4deg] group-hover:-translate-y-0.5"
                >
                  <div className="w-full aspect-square bg-[var(--surface-subtle)] rounded-[10px] flex items-center justify-center text-center px-1.5 text-[var(--text-muted)] text-[13px]">
                    <StableLabel
                    values={ALL_LOCALES.map(
                      (code) => CATALOG_COPY[code].subCategories[item.sub],
                    )}
                    current={item.chip}
                  />
                  </div>
                </div>

                <div className="relative z-10 flex justify-between items-start gap-3">
                  <div>
                    <p className="m-0 font-heading font-extrabold text-[clamp(24px,2.6vw,34px)] tracking-[-0.02em]">
                      {item.title}
                    </p>
                    <p className="m-0 mt-0.5 text-[14px] text-[var(--text-muted)]">
                      {formatProductCount(item.count, copy)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(item.category)}
                    aria-label={item.title}
                    className="anim-btn cursor-pointer border-0 flex items-center justify-center w-11 h-11 rounded-[12px] bg-[var(--surface)] hover:bg-[var(--accent)] hover:text-white text-[var(--text)] flex-none transition-colors"
                  >
                    <svg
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
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </button>
                </div>

                <div className="relative z-10 flex flex-wrap gap-2 mt-5 sm:mt-6">
                  <button
                    type="button"
                    onClick={() => onSelectSubCategory(item.sub)}
                    className="anim-btn cursor-pointer border-0 bg-[var(--surface)] hover:bg-[var(--accent)] hover:text-white text-[var(--text)] text-[14px] font-medium px-3.5 py-2 rounded-[12px] transition-colors"
                  >
                    <StableLabel
                    values={ALL_LOCALES.map(
                      (code) => CATALOG_COPY[code].subCategories[item.sub],
                    )}
                    current={item.chip}
                  />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
