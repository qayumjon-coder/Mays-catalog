import { Heart, Shirt } from 'lucide-react'
import { useLocale } from '../context/useLocale'
import { formatPriceFrom, type CatalogProduct } from '../data/catalogData'

interface ProductCardProps {
  product: CatalogProduct
  isSaved: boolean
  inQuoteList: boolean
  onToggleSave: (id: string) => void
  onToggleQuote: (id: string) => void
  onOpenProduct: (product: CatalogProduct) => void
}

export function ProductCard({
  product,
  isSaved,
  inQuoteList,
  onToggleSave,
  onToggleQuote,
  onOpenProduct,
}: ProductCardProps) {
  const { locale, copy } = useLocale()
  const title = copy.subCategories[product.subCategory]
  const fabricName = copy.fabrics[product.fabricKey]
  const priceLabel = formatPriceFrom(locale, copy, product.priceFrom)

  return (
    <article className="anim-card relative overflow-hidden bg-[var(--surface)] border border-[var(--border)] rounded-[16px] sm:rounded-[20px] p-2 sm:p-[10px] box-border min-w-0">
      {/* Emerald flood layer expanding smoothly from the + button center */}
      <div
        aria-hidden="true"
        className={`card-quote-flood pointer-events-none absolute inset-0 z-0 bg-emerald-600 ${
          inQuoteList ? 'is-active' : ''
        }`}
      />

      {/* Invisible default-state sizer locks card width & height identically in both states */}
      <div
        aria-hidden="true"
        className="invisible pointer-events-none select-none flex flex-col"
      >
        <div className="w-full aspect-square rounded-[11px] sm:rounded-[12px]" />
        <div className="px-1.5 sm:px-2 pt-3 sm:pt-[14px] pb-1 sm:pb-1.5 flex flex-col">
          <div className="font-semibold text-[14px] sm:text-[16px] leading-snug">
            {title} · {product.code}
          </div>
          <div className="pt-0.5 sm:pt-1 flex flex-col">
            <p className="m-0 text-[12px] sm:text-[14px] leading-snug">
              {fabricName} · {product.gsm}
            </p>
            <div className="pt-3 sm:pt-[14px]">
              <p className="m-0 font-heading font-extrabold text-[15px] sm:text-[18px] leading-tight">
                {priceLabel}
              </p>
              <p className="m-0 mt-0.5 text-[12px] sm:text-[13px]">
                {product.colorsCount} {copy.common.colorsSuffix}
              </p>
              <p className="m-0 text-[11px] sm:text-[13px]">
                {copy.common.moqPrefix} {product.moq} {copy.common.pcsSuffix}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Live interactive layer fills the exact locked card bounds */}
      <div className="absolute inset-0 z-10 flex flex-col p-2 sm:p-[10px]">
        <div className="relative flex-1 min-h-0">
          <button
            type="button"
            onClick={() => onOpenProduct(product)}
            aria-label={`${title} · ${product.code}`}
            className={`w-full h-full rounded-[11px] sm:rounded-[12px] border-0 flex flex-col items-center justify-center gap-1.5 cursor-pointer p-3 sm:p-4 relative overflow-hidden group motion-safe:transition-colors motion-safe:duration-500 ${
              inQuoteList
                ? 'bg-white/15 text-white'
                : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
            }`}
          >
            <Shirt
              className={`group-hover:opacity-80 motion-safe:transition-all motion-safe:duration-500 ${
                inQuoteList
                  ? 'w-11 h-11 sm:w-14 sm:h-14 opacity-85'
                  : 'w-8 h-8 sm:w-10 sm:h-10 opacity-35'
              }`}
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span
              className={`text-[11px] sm:text-[13px] motion-safe:transition-colors motion-safe:duration-500 ${
                inQuoteList ? 'text-white/90' : 'text-[var(--text-muted)] opacity-80'
              }`}
            >
              {copy.common.photoPlaceholder}
            </span>
            <span
              className="absolute bottom-3 sm:bottom-3.5 left-1/2 -translate-x-1/2 flex items-center gap-2"
              aria-hidden="true"
            >
              {product.colorSwatches.map((hex) => (
                <span
                  key={hex}
                  style={{
                    backgroundColor: hex,
                    borderColor: inQuoteList
                      ? 'rgba(255, 255, 255, 0.5)'
                      : 'var(--swatch-border)',
                  }}
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full border shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.18)]"
                />
              ))}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(product.id)}
            aria-pressed={isSaved}
            aria-label={
              isSaved
                ? `${copy.common.unsaveItem} ${title}`
                : `${copy.common.saveItem} ${title}`
            }
            className={`anim-btn absolute top-2 right-2 sm:top-[10px] sm:right-[10px] w-9 h-9 sm:w-[44px] sm:h-[44px] rounded-[10px] sm:rounded-[12px] flex items-center justify-center cursor-pointer p-0 motion-safe:transition-colors motion-safe:duration-300 ${
              isSaved
                ? inQuoteList
                  ? 'bg-white border-0 text-rose-500 shadow-sm hover:bg-rose-50'
                  : 'bg-rose-500 border-0 text-white shadow-sm hover:bg-rose-600'
                : inQuoteList
                  ? 'bg-white/20 border border-white/30 text-white hover:bg-white/30'
                  : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] shadow-sm hover:text-rose-500'
            }`}
          >
            <Heart
              className={`h-[19px] w-[19px] sm:h-[21px] sm:w-[21px] ${
                isSaved ? 'fill-current' : ''
              }`}
              strokeWidth={1.9}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Bottom area: button stays strictly pinned bottom-right (0px jump during collapse!) */}
        <div
          className={`relative px-1.5 sm:px-2 pb-1 sm:pb-1.5 flex flex-col motion-safe:transition-[padding] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] ${
            inQuoteList ? 'pt-2.5 sm:pt-3' : 'pt-3 sm:pt-[14px]'
          }`}
        >
          {/* Title sits on a dedicated row matching button height when added */}
          <div
            className={`flex items-center ${
              inQuoteList ? 'min-h-[36px] sm:min-h-[44px] pr-[44px] sm:pr-[52px]' : ''
            }`}
          >
            <button
              type="button"
              onClick={() => onOpenProduct(product)}
              className={`w-full text-left bg-transparent border-0 p-0 cursor-pointer font-semibold text-[14px] sm:text-[16px] leading-snug motion-safe:transition-colors motion-safe:duration-500 ${
                inQuoteList
                  ? 'truncate text-white hover:text-white/85'
                  : 'text-[var(--text)] hover:text-[var(--accent-text)]'
              }`}
            >
              {title} · {product.code}
            </button>
          </div>

          {/* Collapsible details block */}
          <div
            aria-hidden={inQuoteList}
            className={`grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-[520ms] motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] ${
              inQuoteList
                ? 'grid-rows-[0fr] opacity-0 pointer-events-none'
                : 'grid-rows-[1fr] opacity-100'
            }`}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="pt-0.5 sm:pt-1 flex flex-col">
                <p className="m-0 text-[12px] sm:text-[14px] leading-snug text-[var(--text-muted)]">
                  {fabricName} · {product.gsm}
                </p>
                <div className="pt-3 sm:pt-[14px] pr-[44px] sm:pr-[52px]">
                  <p className="m-0 font-heading font-extrabold text-[15px] sm:text-[18px] leading-tight text-[var(--text)]">
                    {priceLabel}
                  </p>
                  <p className="m-0 mt-0.5 text-[12px] sm:text-[13px] text-[var(--accent-text)]">
                    {product.colorsCount} {copy.common.colorsSuffix}
                  </p>
                  <p className="m-0 text-[11px] sm:text-[13px] text-[var(--text-muted)]">
                    {copy.common.moqPrefix} {product.moq} {copy.common.pcsSuffix}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Pinned + / ✓ button: never shifts vertically during collapse or expand */}
          <button
            type="button"
            onClick={() => onToggleQuote(product.id)}
            aria-pressed={inQuoteList}
            aria-label={
              inQuoteList
                ? `${copy.common.removeFromQuote}: ${title}`
                : `${copy.common.addToQuote}: ${title}`
            }
            title={
              inQuoteList ? copy.common.removeFromQuote : copy.common.addToQuote
            }
            className={`anim-btn absolute right-1.5 sm:right-2 bottom-1 sm:bottom-1.5 flex items-center justify-center w-9 h-9 sm:w-[44px] sm:h-[44px] rounded-[10px] sm:rounded-[12px] border-0 cursor-pointer p-0 motion-safe:transition-colors motion-safe:duration-500 ${
              inQuoteList
                ? 'bg-white hover:bg-emerald-50 text-emerald-700 shadow-sm'
                : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white'
            }`}
          >
            {inQuoteList ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="sm:w-[20px] sm:h-[20px]"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            ) : (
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
                className="sm:w-[20px] sm:h-[20px]"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </article>
  )
}
