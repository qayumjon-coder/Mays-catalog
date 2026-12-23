import { useId, useMemo, useState, type FormEvent } from 'react'
import {
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Download,
  Mail,
  Minus,
  Plus,
  Shirt,
  Trash2,
} from 'lucide-react'
import { useLocale } from '../context/useLocale'
import {
  CONTACT_INFO,
  formatProductCount,
  type CatalogProduct,
} from '../data/catalogData'
import { ColorSelect } from './ColorSelect'
import { ProductCard } from './ProductCard'

const STAR_PATH =
  'M12 0C12.6 7 17 11.4 24 12C17 12.6 12.6 17 12 24C11.4 17 7 12.6 0 12C7 11.4 11.4 7 12 0Z'

const SIZE_OPTIONS = ['S', 'M', 'L', 'XL', 'XXL'] as const

export interface QuoteEntry {
  id: string
  qty: number
  color: string
  sizes: string[]
  note: string
}

export interface QuotePageItem {
  product: CatalogProduct
  entry: QuoteEntry
}

interface QuoteListPageProps {
  items: QuotePageItem[]
  suggestedProducts: CatalogProduct[]
  popularProducts: CatalogProduct[]
  savedIds: Set<string>
  quoteIds: Set<string>
  onGoHome: () => void
  onBrowseCatalog: () => void
  onUpdateQty: (productId: string, delta: number) => void
  onSetQty: (productId: string, qty: number) => void
  onSetColor: (productId: string, color: string) => void
  onToggleSize: (productId: string, size: string) => void
  onSetNote: (productId: string, note: string) => void
  onRemoveItem: (productId: string) => void
  onClearItems: () => void
  onToggleSave: (productId: string) => void
  onToggleQuote: (productId: string) => void
  onOpenProduct: (product: CatalogProduct) => void
}

function parseUnitPrice(priceFrom: string): number {
  const num = parseFloat(priceFrom.replace(/[^0-9.]/g, ''))
  return Number.isFinite(num) ? num : 0
}

export function QuoteListPage({
  items,
  suggestedProducts,
  popularProducts,
  savedIds,
  quoteIds,
  onGoHome,
  onBrowseCatalog,
  onUpdateQty,
  onSetQty,
  onSetColor,
  onToggleSize,
  onSetNote,
  onRemoveItem,
  onClearItems,
  onToggleSave,
  onToggleQuote,
  onOpenProduct,
}: QuoteListPageProps) {
  const { copy } = useLocale()
  const qp = copy.quotePage

  const nameId = useId()
  const companyId = useId()
  const emailId = useId()
  const phoneId = useId()
  const dateId = useId()
  const messageId = useId()

  const [showGeneralForm, setShowGeneralForm] = useState(false)
  const [openNotes, setOpenNotes] = useState<Record<string, boolean>>({})

  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [deliveryDate, setDeliveryDate] = useState('')
  const [message, setMessage] = useState('')
  const [consent, setConsent] = useState(true)

  const [submittedRef, setSubmittedRef] = useState<string | null>(null)
  const [submittedEmail, setSubmittedEmail] = useState('')
  const [submittedSummary, setSubmittedSummary] = useState('')
  const [copiedSummary, setCopiedSummary] = useState(false)

  const totalPieces = useMemo(
    () => items.reduce((sum, item) => sum + item.entry.qty, 0),
    [items],
  )

  const estimatedTotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.entry.qty * parseUnitPrice(item.product.priceFrom),
        0,
      ),
    [items],
  )

  const showFilledLayout = items.length > 0 || showGeneralForm || Boolean(submittedRef)

  function buildSummaryText(refCode: string) {
    const lines: string[] = [
      `Logo Tekstil — Quote Request (${refCode})`,
      `Name: ${name.trim()}`,
      `Company: ${company.trim()}`,
      `Email: ${email.trim()}`,
    ]
    if (phone.trim()) lines.push(`Phone: ${phone.trim()}`)
    if (deliveryDate) lines.push(`Target delivery: ${deliveryDate}`)
    if (items.length > 0) {
      lines.push('', 'Items:')
      for (const { product, entry } of items) {
        const colorName = copy.colorNames[entry.color] ?? entry.color
        lines.push(
          `- ${copy.subCategories[product.subCategory]} (${product.code}): ${entry.qty} pcs | ${colorName} | Sizes: ${entry.sizes.join(', ') || '-'}${entry.note.trim() ? ` | Note: ${entry.note.trim()}` : ''}`,
        )
      }
      lines.push(
        '',
        `Total pieces: ${totalPieces.toLocaleString()}`,
        `Est. total from: $${estimatedTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      )
    }
    if (message.trim()) lines.push('', `Message: ${message.trim()}`)
    return lines.join('\n')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || !company.trim() || !email.trim() || !consent) return
    const refCode = `LT-${Math.floor(100000 + Math.random() * 900000)}`
    setSubmittedSummary(buildSummaryText(refCode))
    setSubmittedEmail(email.trim())
    setSubmittedRef(refCode)
    onClearItems()
  }

  function handleCopySummary() {
    navigator.clipboard?.writeText(submittedSummary).catch(() => {})
    setCopiedSummary(true)
    window.setTimeout(() => setCopiedSummary(false), 2200)
  }

  function handleDownloadPdf() {
    window.print()
  }

  return (
    <div className="flex-1">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pt-7 pb-3 text-[14px] text-[var(--text-muted)]"
      >
        <button
          type="button"
          onClick={onGoHome}
          className="bg-transparent border-0 p-0 cursor-pointer text-[14px] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
        >
          {copy.common.catalog}
        </button>{' '}
        <span aria-hidden="true">/</span>{' '}
        <span className="text-[var(--text)]">{copy.common.quoteList}</span>
      </nav>

      {!showFilledLayout ? (
        <>
          {/* Empty State Hero */}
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

            <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 py-14 sm:pt-14 sm:pb-[72px] text-center">
              <span
                style={{
                  backgroundColor: 'var(--icon-chip-bg)',
                  color: 'var(--accent-text)',
                }}
                className="inline-flex items-center justify-center w-[72px] h-[72px] rounded-[20px] mb-6"
              >
                <ClipboardList className="w-8 h-8" strokeWidth={2} aria-hidden="true" />
              </span>

              <h1 className="m-0 mb-3 font-heading font-extrabold text-[clamp(32px,4vw,48px)] leading-[1.1] tracking-[-0.02em] text-[var(--text)]">
                {qp.emptyTitle}
              </h1>
              <p className="m-0 mx-auto mb-7 text-[17px] sm:text-[18px] text-[var(--text-muted)] max-w-[480px]">
                {qp.emptySubtitle}
              </p>

              <div className="flex flex-wrap gap-3 justify-center">
                <button
                  type="button"
                  onClick={onBrowseCatalog}
                  className="anim-btn inline-flex items-center justify-center gap-2 border-0 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-medium text-[15px] px-[22px] py-[13px] rounded-[12px] cursor-pointer whitespace-nowrap"
                >
                  {qp.browseCatalog}
                </button>
                <button
                  type="button"
                  onClick={() => setShowGeneralForm(true)}
                  className="anim-btn inline-flex items-center justify-center gap-2 bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] text-[var(--text)] font-medium text-[15px] px-5 py-3 rounded-[12px] cursor-pointer whitespace-nowrap"
                >
                  {qp.requestWithoutProducts}
                </button>
              </div>
            </section>
          </div>

          {/* Popular right now */}
          <div className="relative z-0 overflow-x-clip">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="pointer-events-none absolute bottom-0 right-0 -z-10 w-[clamp(160px,22vw,300px)] h-auto aspect-square translate-x-1/2 translate-y-[15%] rotate-[14deg]"
            >
              <path
                fill="none"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                style={{
                  stroke: 'var(--star-stroke-color)',
                  strokeOpacity: 'var(--star-stroke-opacity)',
                }}
                d={STAR_PATH}
              />
            </svg>

            <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-20 sm:pb-24">
              <div className="mb-7">
                <h2 className="m-0 font-heading font-extrabold text-[clamp(28px,3.4vw,40px)] tracking-[-0.02em] text-[var(--text)]">
                  {qp.popularTitle}
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {popularProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isSaved={savedIds.has(product.id)}
                    inQuoteList={quoteIds.has(product.id)}
                    onToggleSave={onToggleSave}
                    onToggleQuote={onToggleQuote}
                    onOpenProduct={onOpenProduct}
                  />
                ))}
              </div>
            </section>
          </div>
        </>
      ) : (
        <>
          {/* Filled Header */}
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

            <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pt-2 pb-8">
              <h1 className="m-0 mb-2 font-heading font-extrabold text-[clamp(34px,4.5vw,52px)] leading-[1.1] tracking-[-0.02em] text-[var(--text)]">
                {copy.common.quoteList}
              </h1>
              <p className="m-0 text-[17px] sm:text-[18px] text-[var(--text-muted)] max-w-[620px]">
                {items.length > 0
                  ? `${formatProductCount(items.length, copy)}. ${qp.subtitleSuffix}`
                  : qp.generalSubtitle}
              </p>
            </section>
          </div>

          {submittedRef ? (
            <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-20 sm:pb-24">
              <div className="max-w-[640px] rounded-[24px] border border-[var(--accent)]/40 bg-[var(--surface)] p-7 sm:p-9">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-9 h-9 text-emerald-500 shrink-0" aria-hidden="true" />
                  <div>
                    <h2 className="m-0 font-heading font-extrabold text-[24px] text-[var(--text)]">
                      {qp.sentTitle}
                    </h2>
                    <p className="m-0 mt-0.5 text-[14px] font-semibold text-[var(--accent-text)]">
                      {qp.referenceLabel}: {submittedRef}
                    </p>
                  </div>
                </div>

                <p className="m-0 mt-4 text-[15px] text-[var(--text-secondary)]">
                  {qp.sentText}{' '}
                  <strong className="text-[var(--text)]">{submittedEmail}</strong>.
                </p>

                <pre className="mt-4 rounded-[14px] border border-[var(--border)] bg-[var(--surface-subtle)] p-4 text-[13px] text-[var(--text)] whitespace-pre-wrap font-sans leading-relaxed overflow-x-auto">
                  {submittedSummary}
                </pre>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="anim-btn inline-flex items-center gap-2 rounded-[12px] border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--accent)] px-4 py-2.5 text-[14px] font-medium text-[var(--text)] cursor-pointer"
                  >
                    {copiedSummary ? (
                      <Check className="w-4 h-4 text-emerald-500" aria-hidden="true" />
                    ) : (
                      <Copy className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>{copiedSummary ? qp.copiedSummary : qp.copySummary}</span>
                  </button>

                  <a
                    href={`mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(
                      `Quote Request ${submittedRef}`,
                    )}&body=${encodeURIComponent(submittedSummary)}`}
                    className="anim-btn inline-flex items-center gap-2 rounded-[12px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-5 py-2.5 text-[14px] font-semibold text-white"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>{qp.openEmail}</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRef(null)
                      setShowGeneralForm(false)
                      onBrowseCatalog()
                    }}
                    className="anim-btn inline-flex items-center gap-2 rounded-[12px] border border-[var(--border)] bg-transparent hover:border-[var(--accent)] px-4 py-2.5 text-[14px] font-medium text-[var(--text)] cursor-pointer"
                  >
                    {qp.browseCatalog}
                  </button>
                </div>
              </div>
            </section>
          ) : (
            /* Main Two-Column Quote Layout */
            <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-16 sm:pb-[88px]">
              <div className="flex flex-wrap gap-6 items-start">
                {/* Left Column: Selected Item Cards */}
                <div className="flex-[2_1_600px] min-w-0 flex flex-col gap-4">
                  {items.length === 0 ? (
                    <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-7 text-center">
                      <p className="m-0 text-[15px] text-[var(--text-secondary)]">
                        {qp.emptySubtitle}
                      </p>
                      <button
                        type="button"
                        onClick={onBrowseCatalog}
                        className="anim-btn mt-4 cursor-pointer rounded-[12px] border border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--accent)] px-5 py-2.5 text-[14px] font-semibold text-[var(--text)]"
                      >
                        {qp.browseCatalog}
                      </button>
                    </div>
                  ) : (
                    items.map(({ product, entry }) => {
                      const title = copy.subCategories[product.subCategory]
                      const fabricName = copy.fabrics[product.fabricKey]
                      const isNoteOpen = Boolean(openNotes[product.id] || entry.note)

                      return (
                        <article
                          key={product.id}
                          className="bg-[var(--surface)] border border-[var(--border)] rounded-[20px] p-4 flex flex-wrap items-start gap-5"
                        >
                          {/* Square photo thumbnail */}
                          <button
                            type="button"
                            onClick={() => onOpenProduct(product)}
                            aria-label={`${title} · ${product.code}`}
                            className="self-start shrink-0 w-[108px] sm:w-[120px] h-[108px] sm:h-[120px] bg-[var(--surface-subtle)] border border-[var(--border)] rounded-[12px] flex flex-col items-center justify-center gap-1.5 text-[var(--text-muted)] cursor-pointer p-2 hover:border-[var(--accent)] transition-colors"
                          >
                            <Shirt className="w-8 h-8 opacity-40" strokeWidth={1.5} aria-hidden="true" />
                            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                              {product.code}
                            </span>
                            <span
                              aria-hidden="true"
                              style={{
                                backgroundColor: entry.color,
                                borderColor: 'var(--swatch-border)',
                              }}
                              className="w-3.5 h-3.5 rounded-full border"
                            />
                          </button>

                          {/* Controls */}
                          <div className="flex-[1_1_280px] min-w-0 flex flex-col gap-3.5">
                            <div className="flex justify-between items-start gap-3">
                              <div>
                                <button
                                  type="button"
                                  onClick={() => onOpenProduct(product)}
                                  className="m-0 bg-transparent border-0 p-0 text-left font-heading font-semibold text-[19px] sm:text-[20px] text-[var(--text)] hover:text-[var(--accent-text)] cursor-pointer transition-colors"
                                >
                                  {title} · {product.code}
                                </button>
                                <p className="m-0 mt-0.5 text-[14px] text-[var(--text-muted)]">
                                  {fabricName} · {product.gsm} · {copy.common.moqPrefix}{' '}
                                  {product.moq} {copy.common.pcsSuffix}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => onRemoveItem(product.id)}
                                aria-label={`${copy.dialogs.removeLabel} ${title}`}
                                className="anim-btn flex items-center justify-center w-11 h-11 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] hover:border-rose-400 text-[var(--text)] hover:text-rose-500 cursor-pointer p-0 flex-none"
                              >
                                <Trash2 className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />
                              </button>
                            </div>

                            {/* Quantity + Color */}
                            <div className="flex flex-wrap gap-4 items-end">
                              <div>
                                <span className="block mb-1.5 text-[14px] text-[var(--text-muted)]">
                                  {copy.dialogs.quantityLabel}
                                </span>
                                <div className="flex items-center border border-[var(--border-strong)] rounded-[12px]">
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQty(product.id, -50)}
                                    aria-label={qp.decreaseQty}
                                    className="flex items-center justify-center w-11 h-11 border-0 bg-transparent text-[var(--text)] cursor-pointer hover:text-[var(--accent-text)]"
                                  >
                                    <Minus className="w-[18px] h-[18px]" aria-hidden="true" />
                                  </button>
                                  <input
                                    type="number"
                                    min={product.moq}
                                    step={50}
                                    value={entry.qty}
                                    onChange={(e) => {
                                      const val = parseInt(e.target.value, 10)
                                      if (!Number.isNaN(val)) {
                                        onSetQty(product.id, val)
                                      }
                                    }}
                                    aria-label={`${qp.qtyForPrefix} ${title}`}
                                    className="w-[74px] h-11 box-border border-0 bg-transparent text-[var(--text)] text-center font-semibold text-[15px] tabular-nums focus:outline-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQty(product.id, 50)}
                                    aria-label={qp.increaseQty}
                                    className="flex items-center justify-center w-11 h-11 border-0 bg-transparent text-[var(--text)] cursor-pointer hover:text-[var(--accent-text)]"
                                  >
                                    <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
                                  </button>
                                </div>
                              </div>

                              <div className="min-w-[200px]">
                                <label
                                  htmlFor={`col-${product.id}`}
                                  className="block mb-1.5 text-[14px] text-[var(--text-muted)]"
                                >
                                  {qp.colorLabel}
                                </label>
                                <ColorSelect
                                  id={`col-${product.id}`}
                                  name={`color-${product.id}`}
                                  value={entry.color}
                                  options={product.colorSwatches.map((hex) => ({
                                    value: hex,
                                    label: copy.colorNames[hex] ?? hex,
                                  }))}
                                  onChange={(color) => onSetColor(product.id, color)}
                                />
                              </div>
                            </div>

                            {/* Sizes */}
                            <div>
                              <span className="block mb-1.5 text-[14px] text-[var(--text-muted)]">
                                {qp.sizesLabel}
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {SIZE_OPTIONS.map((size) => {
                                  const active = entry.sizes.includes(size)
                                  return (
                                    <button
                                      key={size}
                                      type="button"
                                      aria-pressed={active}
                                      onClick={() => onToggleSize(product.id, size)}
                                      className={`cursor-pointer rounded-[12px] px-3 py-1.5 text-[14px] transition-colors ${
                                        active
                                          ? 'border border-[var(--accent)] bg-[var(--icon-chip-bg)] text-[var(--accent-text)] font-semibold'
                                          : 'border border-[var(--border-strong)] bg-transparent text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--accent)]'
                                      }`}
                                    >
                                      {size}
                                    </button>
                                  )
                                })}
                              </div>
                            </div>

                            {/* Item Note */}
                            <div>
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenNotes((prev) => ({
                                    ...prev,
                                    [product.id]: !isNoteOpen,
                                  }))
                                }
                                className="bg-transparent border-0 p-0 cursor-pointer text-[14px] font-medium text-[var(--accent-text)] hover:underline"
                              >
                                {isNoteOpen ? qp.hideItemNote : qp.addItemNote}
                              </button>

                              {isNoteOpen && (
                                <input
                                  type="text"
                                  value={entry.note}
                                  onChange={(e) => onSetNote(product.id, e.target.value)}
                                  placeholder={qp.itemNotePlaceholder}
                                  className="mt-2 w-full box-border bg-[var(--bg)] border border-[var(--border-strong)] rounded-[12px] px-3.5 py-2.5 text-[14px] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                                />
                              )}
                            </div>
                          </div>
                        </article>
                      )
                    })
                  )}

                  {/* Continue browsing / Clear list */}
                  <div className="flex flex-wrap gap-3 justify-between items-center pt-1">
                    <button
                      type="button"
                      onClick={onBrowseCatalog}
                      className="bg-transparent border-0 p-0 cursor-pointer font-medium text-[15px] text-[var(--accent-text)] hover:underline"
                    >
                      {qp.continueBrowsing}
                    </button>

                    {items.length > 0 && (
                      <button
                        type="button"
                        onClick={onClearItems}
                        className="bg-transparent border-0 p-0 cursor-pointer text-[14px] text-[var(--text-muted)] hover:text-rose-500 transition-colors"
                      >
                        {qp.clearList}
                      </button>
                    )}
                  </div>
                </div>

                {/* Right Sticky Summary Column */}
                <form
                  onSubmit={handleSubmit}
                  className="flex-[1_1_340px] min-w-0 lg:sticky lg:top-[136px] bg-[var(--surface)] border border-[var(--border)] rounded-[20px] p-6 flex flex-col gap-4 box-border"
                >
                  <h2 className="m-0 font-heading font-bold text-[20px] text-[var(--text)]">
                    {qp.summaryTitle}
                  </h2>

                  <div className="flex justify-between text-[15px]">
                    <span className="text-[var(--text-muted)]">{qp.productsLabel}</span>
                    <span className="font-semibold text-[var(--text)] tabular-nums">
                      {items.length}
                    </span>
                  </div>

                  <div className="flex justify-between text-[15px]">
                    <span className="text-[var(--text-muted)]">{qp.totalPiecesLabel}</span>
                    <span className="font-semibold text-[var(--text)] tabular-nums">
                      {totalPieces.toLocaleString()}
                    </span>
                  </div>

                  {items.length > 0 && (
                    <div className="flex justify-between text-[15px]">
                      <span className="text-[var(--text-muted)]">
                        {qp.estimatedTotalLabel}
                      </span>
                      <span className="font-heading font-extrabold text-[var(--text)] tabular-nums">
                        ${estimatedTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                  )}

                  <div className="h-px bg-[var(--border)]" />

                  <div>
                    <label
                      htmlFor={nameId}
                      className="block mb-1.5 text-[14px] text-[var(--text-muted)]"
                    >
                      {qp.nameLabel} *
                    </label>
                    <input
                      id={nameId}
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full box-border bg-[var(--bg)] border border-[var(--border-strong)] rounded-[12px] px-3.5 py-3 text-[var(--text)] text-[15px] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={companyId}
                      className="block mb-1.5 text-[14px] text-[var(--text-muted)]"
                    >
                      {qp.companyLabel} *
                    </label>
                    <input
                      id={companyId}
                      type="text"
                      required
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="w-full box-border bg-[var(--bg)] border border-[var(--border-strong)] rounded-[12px] px-3.5 py-3 text-[var(--text)] text-[15px] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={emailId}
                      className="block mb-1.5 text-[14px] text-[var(--text-muted)]"
                    >
                      {qp.emailLabel} *
                    </label>
                    <input
                      id={emailId}
                      type="email"
                      required
                      placeholder={qp.emailPlaceholder}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full box-border bg-[var(--bg)] border border-[var(--border-strong)] rounded-[12px] px-3.5 py-3 text-[var(--text)] placeholder:text-[var(--text-muted)] text-[15px] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={phoneId}
                      className="block mb-1.5 text-[14px] text-[var(--text-muted)]"
                    >
                      {qp.phoneLabel}
                    </label>
                    <input
                      id={phoneId}
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full box-border bg-[var(--bg)] border border-[var(--border-strong)] rounded-[12px] px-3.5 py-3 text-[var(--text)] text-[15px] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={dateId}
                      className="block mb-1.5 text-[14px] text-[var(--text-muted)]"
                    >
                      {qp.deliveryDateLabel}
                    </label>
                    <input
                      id={dateId}
                      type="date"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="w-full box-border bg-[var(--bg)] border border-[var(--border-strong)] rounded-[12px] px-3.5 py-3 text-[var(--text)] text-[15px] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={messageId}
                      className="block mb-1.5 text-[14px] text-[var(--text-muted)]"
                    >
                      {qp.messageLabel}
                    </label>
                    <textarea
                      id={messageId}
                      rows={3}
                      placeholder={qp.messagePlaceholder}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full box-border bg-[var(--bg)] border border-[var(--border-strong)] rounded-[12px] px-3.5 py-3 text-[var(--text)] placeholder:text-[var(--text-muted)] text-[15px] resize-y focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <label className="flex gap-2.5 items-start text-[14px] text-[var(--text-muted)] cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-1 accent-[#2F6BFF]"
                    />
                    <span>{qp.consentLabel}</span>
                  </label>

                  <button
                    type="submit"
                    className="anim-btn inline-flex items-center justify-center gap-2 border-0 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold text-[15px] py-[13px] px-[22px] rounded-[12px] w-full cursor-pointer whitespace-nowrap"
                  >
                    {qp.sendRequest}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="anim-btn inline-flex items-center justify-center gap-2 bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] text-[var(--text)] font-medium text-[15px] py-3 px-5 rounded-[12px] w-full cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-[18px] h-[18px]" aria-hidden="true" />
                    <span>{qp.downloadPdf}</span>
                  </button>

                  <p className="m-0 text-[13px] text-[var(--text-muted)]">
                    {qp.replyFootnote}
                  </p>
                </form>
              </div>
            </section>
          )}

          {/* You may also add */}
          {suggestedProducts.length > 0 && (
            <div className="relative z-0 overflow-x-clip">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="pointer-events-none absolute bottom-0 right-0 -z-10 w-[clamp(160px,22vw,300px)] h-auto aspect-square translate-x-1/2 translate-y-[15%] rotate-[14deg]"
              >
                <path
                  fill="none"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                  style={{
                    stroke: 'var(--star-stroke-color)',
                    strokeOpacity: 'var(--star-stroke-opacity)',
                  }}
                  d={STAR_PATH}
                />
              </svg>

              <section className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pb-20 sm:pb-24">
                <div className="mb-7">
                  <h2 className="m-0 font-heading font-extrabold text-[clamp(28px,3.4vw,40px)] tracking-[-0.02em] text-[var(--text)]">
                    {qp.youMayAlsoAdd}
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                  {suggestedProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isSaved={savedIds.has(product.id)}
                      inQuoteList={quoteIds.has(product.id)}
                      onToggleSave={onToggleSave}
                      onToggleQuote={onToggleQuote}
                      onOpenProduct={onOpenProduct}
                    />
                  ))}
                </div>
              </section>
            </div>
          )}
        </>
      )}
    </div>
  )
}
