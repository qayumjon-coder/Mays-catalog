import { useId } from 'react'
import { Check, Heart, Plus, Shirt, X } from 'lucide-react'
import {
  formatLeadTime,
  formatPriceFrom,
  type CatalogProduct,
} from '../data/catalogData'
import { useLocale } from '../context/useLocale'
import { useModalDialog } from '../hooks/useModalDialog'

interface ProductDetailDialogProps {
  product: CatalogProduct | null
  isSaved: boolean
  inQuoteList: boolean
  onClose: () => void
  onToggleSave: (productId: string) => void
  onToggleQuote: (productId: string) => void
}

export function ProductDetailDialog({
  product,
  isSaved,
  inQuoteList,
  onClose,
  onToggleSave,
  onToggleQuote,
}: ProductDetailDialogProps) {
  const { locale, copy } = useLocale()
  const titleId = useId()
  const { dialogRef, dialogExtraProps } = useModalDialog(Boolean(product), onClose)

  const subName = product ? copy.subCategories[product.subCategory] : ''
  const fabricName = product ? copy.fabrics[product.fabricKey] : ''

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      data-lenis-prevent
      aria-labelledby={titleId}
      {...dialogExtraProps}
      className="m-auto w-[min(92vw,720px)] max-h-[88dvh] overflow-y-auto rounded-[18px] border border-[var(--border-strong)] bg-[var(--surface)] p-0 text-[var(--text)] shadow-2xl"
    >
      {product && (
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
                <span className="rounded-md border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-0.5 font-semibold text-[var(--text)]">
                  {product.code}
                </span>
                <span>{copy.categories[product.categoryKey]}</span>
                {product.isNew && (
                  <span className="rounded-full bg-[var(--icon-chip-bg)] px-2 py-0.5 font-semibold text-[var(--accent-text)]">
                    {copy.common.newTag}
                  </span>
                )}
              </div>
              <h2
                id={titleId}
                className="mt-2 font-heading text-xl font-bold tracking-tight text-[var(--text)] sm:text-2xl"
              >
                {subName} · {product.code}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={copy.common.close}
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-[240px_1fr]">
            <div className="flex aspect-[4/4.2] flex-col items-center justify-center gap-3 rounded-[14px] border border-[var(--border)] bg-[var(--surface-subtle)] p-5 text-center">
              <Shirt
                className="h-12 w-12 text-[var(--text-muted)] opacity-40"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span className="text-xs text-[var(--text-muted)]">
                {copy.common.photoPlaceholder}
              </span>
              <div className="flex items-center gap-1.5">
                {product.colorSwatches.map((hex) => (
                  <span
                    key={hex}
                    className="h-5 w-5 rounded-full border shadow-sm"
                    style={{
                      backgroundColor: hex,
                      borderColor: 'var(--swatch-border)',
                    }}
                  />
                ))}
              </div>
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                {product.code} · {fabricName}
              </span>
              <span className="text-2xl font-bold text-[var(--text)]">
                {formatPriceFrom(locale, copy, product.priceFrom)}
                <span className="ml-1 text-xs font-normal text-[var(--text-muted)]">
                  / {copy.common.pcsSuffix}
                </span>
              </span>
            </div>

            <div className="flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--accent-text)]">
                  {copy.dialogs.productSpecsTitle}
                </h3>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 rounded-[12px] border border-[var(--border)] bg-[var(--surface-subtle)] p-4 text-sm">
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">{copy.dialogs.fabricLabel}</dt>
                    <dd className="mt-0.5 font-medium text-[var(--text)]">{fabricName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">{copy.dialogs.weightLabel}</dt>
                    <dd className="mt-0.5 font-medium text-[var(--text)]">{product.gsm}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">{copy.dialogs.sizesLabel}</dt>
                    <dd className="mt-0.5 font-medium text-[var(--text)]">{product.sizes}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">{copy.dialogs.colorsLabel}</dt>
                    <dd className="mt-0.5 font-medium text-[var(--text)]">
                      {product.colorsCount} {copy.common.colorsSuffix}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">{copy.dialogs.moqLabel}</dt>
                    <dd className="mt-0.5 font-medium text-[var(--text)]">
                      {product.moq} {copy.common.pcsSuffix}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">{copy.dialogs.leadTimeLabel}</dt>
                    <dd className="mt-0.5 font-medium text-[var(--text)]">
                      {formatLeadTime(product.leadTime, copy)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onToggleQuote(product.id)}
                  title={
                    inQuoteList
                      ? copy.common.removeFromQuote
                      : copy.common.addToQuote
                  }
                  className={`anim-btn inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-[10px] border-0 px-4 py-2.5 text-sm font-semibold text-white transition-colors ${
                    inQuoteList
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)]'
                  }`}
                >
                  {inQuoteList ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>{copy.common.addedToQuote}</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      <span>{copy.common.addToQuote}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleSave(product.id)}
                  aria-pressed={isSaved}
                  aria-label={isSaved ? copy.common.unsaveItem : copy.common.saveItem}
                  title={isSaved ? copy.common.unsaveItem : copy.common.saveItem}
                  className={`inline-grid place-items-center cursor-pointer overflow-hidden rounded-[10px] border px-4 py-2.5 text-sm font-medium motion-safe:transition-colors motion-safe:duration-300 ${
                    isSaved
                      ? 'border-rose-500/50 bg-rose-500/12 text-rose-500 hover:bg-rose-500/20'
                      : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-rose-400 hover:text-rose-500'
                  }`}
                >
                  <span
                    aria-hidden={isSaved}
                    className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-2 whitespace-nowrap motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isSaved
                        ? 'opacity-0 -translate-y-2 scale-95 pointer-events-none'
                        : 'opacity-100 translate-y-0 scale-100'
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:duration-300 ${
                        isSaved ? 'scale-50' : 'scale-100'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{copy.common.saveItem}</span>
                  </span>

                  <span
                    aria-hidden={!isSaved}
                    className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-2 whitespace-nowrap motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isSaved
                        ? 'opacity-100 translate-y-0 scale-100'
                        : 'opacity-0 translate-y-2 scale-95 pointer-events-none'
                    }`}
                  >
                    <Check
                      className={`h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:duration-300 ${
                        isSaved ? 'scale-100 rotate-0' : 'scale-50 -rotate-20'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{copy.common.savedItem}</span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}
