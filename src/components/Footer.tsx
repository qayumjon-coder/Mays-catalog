import { useLocale } from '../context/useLocale'
import {
  CONTACT_INFO,
  SUBCATEGORY_KEYS,
  type SubCategoryKey,
} from '../data/catalogData'
import { MaysLogo } from './MaysLogo'
import { SparkleSection } from './SparkleSection'

interface FooterProps {
  onSelectSubCategory: (sub: SubCategoryKey) => void
  onOpenQuoteList: () => void
  onScrollTop: () => void
}

const STAR_PATH =
  'M12 0C12.6 7 17 11.4 24 12C17 12.6 12.6 17 12 24C11.4 17 7 12.6 0 12C7 11.4 11.4 7 12 0Z'

export function Footer({
  onSelectSubCategory,
  onOpenQuoteList,
  onScrollTop,
}: FooterProps) {
  const { copy } = useLocale()

  return (
    <div className="mt-auto">
      <SparkleSection placement="top-right-filled">
        <div className="px-3 sm:px-4 pb-4">
          <footer
            id="contact"
            style={{
              backgroundColor: 'var(--footer-bg)',
              borderColor: 'var(--footer-border)',
            }}
            className="w-full max-w-[1200px] mx-auto box-border border rounded-[28px] p-6 sm:p-8 text-[var(--text)] relative overflow-hidden"
          >
            {/* Top social / collections header (dark card banner / light clean bordered row) */}
            <div
              style={{
                background: 'var(--footer-banner-bg)',
                borderBottom: '1px solid var(--footer-banner-border)',
                borderRadius: 'var(--footer-banner-radius)',
                padding: 'var(--footer-banner-pad)',
                marginBottom: 'var(--footer-banner-mb)',
              }}
              className="relative isolate overflow-hidden flex flex-wrap gap-5 items-center justify-between"
            >
              <span
                aria-hidden="true"
                style={{
                  display: 'var(--footer-banner-fx-display)',
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(147, 197, 253, 0.05) 28%, rgba(255, 255, 255, 0.18) 50%, rgba(147, 197, 253, 0.05) 72%, transparent 100%)',
                  mixBlendMode: 'screen',
                }}
                className="cta-sheen-layer pointer-events-none absolute inset-y-0 left-0 w-[42%]"
              />

              <span
                aria-hidden="true"
                style={{ display: 'var(--footer-banner-fx-display)' }}
                className="pointer-events-none absolute left-[62%] -top-12 w-36 h-36 rotate-[20deg]"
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

              <span
                aria-hidden="true"
                style={{ display: 'var(--footer-banner-fx-display)' }}
                className="pointer-events-none absolute -left-14 top-6 w-28 h-28 -rotate-[12deg]"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="w-full h-full">
                  <path
                    fill="none"
                    stroke="#FFFFFF"
                    strokeOpacity="0.35"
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
                    strokeWidth={2}
                    vectorEffect="non-scaling-stroke"
                    d={STAR_PATH}
                  />
                </svg>
              </span>

              <div className="relative z-10">
                <p
                  style={{ color: 'var(--footer-banner-title)' }}
                  className="m-0 font-heading font-extrabold text-[20px] sm:text-[22px] tracking-[-0.01em]"
                >
                  {copy.footer.newsletterTitle}
                </p>
                <p
                  style={{ color: 'var(--footer-banner-sub)' }}
                  className="m-0 mt-1 text-[15px]"
                >
                  {copy.footer.newsletterSubtitle}
                </p>
              </div>

              <div className="relative z-10 flex flex-wrap gap-2">
                {(['Facebook', 'Instagram', 'WhatsApp'] as const).map((label) => (
                  <button
                    key={label}
                    type="button"
                    aria-disabled="true"
                    title={`${label} — link pending`}
                    style={{
                      backgroundColor: 'var(--footer-btn-bg)',
                      borderColor: 'var(--footer-btn-border)',
                      color: 'var(--footer-btn-text)',
                    }}
                    className="anim-btn border font-medium text-[15px] px-[18px] py-[11px] rounded-[12px] opacity-95 cursor-not-allowed"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

        {/* Footer 4-column grid */}
        <div
          style={{ borderColor: 'var(--footer-divider)' }}
          className="flex flex-wrap gap-10 pb-8 border-b"
        >
          <div className="flex-[2_1_280px]">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault()
                onScrollTop()
              }}
              aria-label={copy.common.homeAriaLabel}
              className="inline-block mb-4 text-[var(--text)] hover:opacity-90 transition-opacity"
            >
              <MaysLogo className="h-11 w-auto block" title="Logo Tekstil" />
            </a>
            <p className="m-0 mb-4 text-[15px] text-[var(--text-secondary)]">
              {copy.footer.tagline}
            </p>
            <p className="m-0 mb-1.5 text-[15px] text-[var(--text-secondary)]">
              {CONTACT_INFO.address}
            </p>
            <p className="m-0 mb-1.5 text-[15px]">
              <a
                href={`mailto:${CONTACT_INFO.email}`}
                className="text-[var(--text)] hover:text-[var(--accent-text)] transition-colors"
              >
                {CONTACT_INFO.email}
              </a>
            </p>
            <p className="m-0 text-[15px]">
              <a
                href={CONTACT_INFO.phoneHref}
                className="text-[var(--text)] hover:text-[var(--accent-text)] transition-colors"
              >
                {CONTACT_INFO.phone}
              </a>
            </p>
          </div>

          <div className="flex-[1_1_160px]">
            <p className="m-0 mb-3.5 font-heading font-bold text-[13px] tracking-[0.08em] text-[var(--text)]">
              {copy.footer.companyHeading}
            </p>
            {copy.footer.companyLinks.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (idx === 0) {
                    onScrollTop()
                  } else if (idx === 2) {
                    document
                      .getElementById('private-label')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  } else if (idx === 4) {
                    document
                      .getElementById('contact')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  } else {
                    document
                      .getElementById('trust-strip')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                }}
                className="block text-left bg-transparent border-0 p-0 cursor-pointer mb-2.5 last:mb-0 text-[15px] text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors font-[inherit]"
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex-[1_1_160px]">
            <p className="m-0 mb-3.5 font-heading font-bold text-[13px] tracking-[0.08em] text-[var(--text)]">
              {copy.footer.catalogHeading}
            </p>
            {SUBCATEGORY_KEYS.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => onSelectSubCategory(sub)}
                className="block text-left bg-transparent border-0 p-0 cursor-pointer mb-2.5 last:mb-0 text-[15px] text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors font-[inherit]"
              >
                {copy.subCategories[sub]}
              </button>
            ))}
          </div>

          <div className="flex-[1_1_160px]">
            <p className="m-0 mb-3.5 font-heading font-bold text-[13px] tracking-[0.08em] text-[var(--text)]">
              {copy.footer.serviceHeading}
            </p>
            {copy.footer.serviceLinks.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (idx === copy.footer.serviceLinks.length - 1) {
                    onOpenQuoteList()
                  } else if (idx === 2) {
                    document
                      .getElementById('fabrics')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  } else {
                    document
                      .getElementById('private-label')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                }}
                className="block text-left bg-transparent border-0 p-0 cursor-pointer mb-2.5 last:mb-0 text-[15px] text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors font-[inherit]"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-4 justify-between pt-5 text-[14px] text-[var(--text-secondary)]">
          <span>{copy.footer.copyright}</span>
          <span className="flex gap-5">
            <span
              aria-disabled="true"
              className="text-[var(--text-secondary)] opacity-75"
            >
              {copy.footer.privacy}
            </span>
            <span
              aria-disabled="true"
              className="text-[var(--text-secondary)] opacity-75"
            >
              {copy.footer.terms}
            </span>
          </span>
        </div>
      </footer>
        </div>
      </SparkleSection>
    </div>
  )
}
