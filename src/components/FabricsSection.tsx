import { useLocale } from '../context/useLocale'
import {
  ALL_LOCALES,
  CATALOG_COPY,
  CATALOG_PRODUCTS,
  FABRIC_KEYS,
  formatProductCount,
  type FabricKey,
} from '../data/catalogData'
import { Reveal } from './Reveal'
import { SparkleSection } from './SparkleSection'
import { StableLabel } from './StableLabel'

interface FabricsSectionProps {
  activeFabric: FabricKey | null
  onSelectFabric: (fabric: FabricKey | null) => void
  onShowAllProducts: () => void
}

export function FabricsSection({
  activeFabric,
  onSelectFabric,
  onShowAllProducts,
}: FabricsSectionProps) {
  const { copy } = useLocale()

  return (
    <SparkleSection placement="top-right-filled">
      <section
        id="fabrics"
        className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-16 sm:pb-[88px]"
      >
        <Reveal>
        <div className="flex flex-wrap gap-4 justify-between items-center mb-7">
          <h2 className="m-0 font-heading font-extrabold text-[clamp(28px,3.4vw,40px)] tracking-[-0.02em]">
            {copy.sections.fabricsTitle}
          </h2>
          <button
            type="button"
            onClick={onShowAllProducts}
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

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {FABRIC_KEYS.map((fabricKey) => {
            const count = CATALOG_PRODUCTS.filter(
              (p) => p.fabricKey === fabricKey
            ).length
            const isActive = activeFabric === fabricKey

            return (
              <button
                key={fabricKey}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectFabric(isActive ? null : fabricKey)}
                className={`anim-card cursor-pointer flex flex-col items-center justify-center gap-1 min-h-[88px] rounded-[20px] px-3 py-4 text-center border transition-colors ${
                  isActive
                    ? 'bg-[var(--icon-chip-bg)] border-[var(--accent)] text-[var(--accent-text)]'
                    : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--accent)] text-[var(--text)]'
                }`}
              >
                <span className="font-semibold text-[15px] leading-tight">
                  {copy.fabrics[fabricKey]}
                </span>
                <span className="text-[13px] text-[var(--text-muted)]">
                  {formatProductCount(count, copy)}
                </span>
              </button>
            )
          })}
        </div>
        </Reveal>
      </section>
    </SparkleSection>
  )
}
