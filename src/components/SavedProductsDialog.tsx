import { useId } from 'react'
import { Check, Heart, Plus, Trash2, X } from 'lucide-react'
import { formatPriceFrom, type CatalogProduct } from '../data/catalogData'
import { useLocale } from '../context/useLocale'
import { useModalDialog } from '../hooks/useModalDialog'

interface SavedProductsDialogProps {
  isOpen: boolean
  products: CatalogProduct[]
  quoteIds: Set<string>
  onClose: () => void
  onRemoveSaved: (productId: string) => void
  onToggleQuote: (productId: string) => void
  onOpenProduct: (product: CatalogProduct) => void
}

export function SavedProductsDialog({
  isOpen,
  products,
  quoteIds,
  onClose,
  onRemoveSaved,
  onToggleQuote,
  onOpenProduct,
}: SavedProductsDialogProps) {
  const { locale, copy } = useLocale()
  const titleId = useId()
  const { dialogRef, dialogExtraProps } = useModalDialog(isOpen, onClose)

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-labelledby={titleId}
      {...dialogExtraProps}
      className="m-auto w-[min(92vw,600px)] max-h-[85dvh] overflow-y-auto rounded-[18px] border border-[var(--border-strong)] bg-[var(--surface)] p-0 text-[var(--text)] shadow-2xl"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
          <div className="flex items-center gap-2.5">
            <Heart className="h-5 w-5 text-[var(--accent-text)]" />
            <h2
              id={titleId}
              className="font-heading text-lg font-bold text-[var(--text)] sm:text-xl"
            >
              {copy.dialogs.savedTitle} ({products.length})
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.common.close}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4">
          {products.length === 0 ? (
            <p className="rounded-[12px] border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-8 text-center text-sm text-[var(--text-secondary)]">
              {copy.dialogs.savedEmpty}
            </p>
          ) : (
            <ul className="space-y-3">
              {products.map((product) => {
                const inQuote = quoteIds.has(product.id)
                return (
                  <li
                    key={product.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose()
                        onOpenProduct(product)
                      }}
                      className="cursor-pointer bg-transparent border-0 p-0 text-left hover:text-[var(--accent-text)] transition-colors"
                    >
                      <div className="text-sm font-semibold text-[var(--text)]">
                        {copy.subCategories[product.subCategory]} · {product.code}
                      </div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {copy.fabrics[product.fabricKey]} · {product.gsm} ·{' '}
                        {formatPriceFrom(locale, copy, product.priceFrom)}
                      </div>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleQuote(product.id)}
                        title={
                          inQuote
                            ? copy.common.removeFromQuote
                            : copy.common.addToQuote
                        }
                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-0 px-3 py-1.5 text-xs font-semibold text-white transition-colors ${
                          inQuote
                            ? 'bg-emerald-600 hover:bg-emerald-700'
                            : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)]'
                        }`}
                      >
                        {inQuote ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                        <span>{inQuote ? copy.common.addedToQuote : copy.common.addToQuote}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveSaved(product.id)}
                        aria-label={copy.dialogs.removeLabel}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] bg-transparent text-[var(--text-muted)] transition-colors hover:border-red-400 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </dialog>
  )
}
