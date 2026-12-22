import { useCallback, useId, useMemo, useState, type FormEvent } from 'react'
import {
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Mail,
  Minus,
  Plus,
  Send,
  ShieldCheck,
  Shirt,
  Trash2,
  X,
} from 'lucide-react'
import {
  CONTACT_INFO,
  formatPriceFrom,
  type CatalogProduct,
} from '../data/catalogData'
import { useLocale } from '../context/useLocale'
import { useModalDialog } from '../hooks/useModalDialog'

export interface QuoteListItem {
  product: CatalogProduct
  qty: number
}

interface QuoteListDialogProps {
  isOpen: boolean
  items: QuoteListItem[]
  onClose: () => void
  onUpdateQty: (productId: string, delta: number) => void
  onSetQty: (productId: string, qty: number) => void
  onRemoveItem: (productId: string) => void
  onClearItems: () => void
  onBrowseCatalog: () => void
}

interface SubmittedSnapshot {
  refCode: string
  company: string
  email: string
  phone: string
  options: string[]
  notes: string
  items: Array<{
    code: string
    title: string
    fabric: string
    gsm: string
    qty: number
    lineTotal: number
  }>
  totalPieces: number
  estimatedTotal: number
}

function parsePrice(priceFrom: string): number {
  const numeric = Number.parseFloat(priceFrom.replace(/[^0-9.]/g, ''))
  return Number.isFinite(numeric) ? numeric : 0
}

function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function formatCount(value: number): string {
  return value.toLocaleString('en-US')
}

function buildRefCode(): string {
  const now = new Date()
  const y = String(now.getFullYear()).slice(-2)
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const rand = String(Math.floor(100 + Math.random() * 900))
  return `MQ-${y}${m}${d}-${rand}`
}

export function QuoteListDialog({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onSetQty,
  onRemoveItem,
  onClearItems,
  onBrowseCatalog,
}: QuoteListDialogProps) {
  const { locale, copy } = useLocale()
  const titleId = useId()
  const companyId = useId()
  const emailId = useId()
  const phoneId = useId()
  const notesId = useId()
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [selectedOptions, setSelectedOptions] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const [draftQty, setDraftQty] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState<SubmittedSnapshot | null>(null)
  const [copied, setCopied] = useState(false)

  const handleClose = useCallback(() => {
    setSubmitted(null)
    setCopied(false)
    onClose()
  }, [onClose])

  const { dialogRef, dialogExtraProps } = useModalDialog(isOpen, handleClose)

  const totals = useMemo(() => {
    let pieces = 0
    let amount = 0
    for (const { product, qty } of items) {
      pieces += qty
      amount += parsePrice(product.priceFrom) * qty
    }
    return { pieces, amount }
  }, [items])

  const toggleOption = (optionIndex: number) => {
    const key = String(optionIndex)
    setSelectedOptions((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    )
  }

  const commitDraftQty = (product: CatalogProduct) => {
    const raw = draftQty[product.id]
    if (raw === undefined) return
    const parsed = Number.parseInt(raw, 10)
    onSetQty(product.id, Number.isFinite(parsed) ? parsed : product.moq)
    setDraftQty((prev) => {
      const next = { ...prev }
      delete next[product.id]
      return next
    })
  }

  const summaryText = useMemo(() => {
    if (!submitted) return ''
    const lines = [
      `${copy.dialogs.quoteTitle} (${submitted.refCode})`,
      `${copy.dialogs.companyLabel}: ${submitted.company}`,
      `${copy.dialogs.emailLabel}: ${submitted.email}`,
      ...(submitted.phone ? [`${copy.dialogs.phoneLabel}: ${submitted.phone}`] : []),
      ...(submitted.options.length > 0
        ? [`${copy.dialogs.optionsLabel}: ${submitted.options.join(', ')}`]
        : []),
      '',
      ...submitted.items.map(
        (item) =>
          `- ${item.title} (${item.code}) | ${item.fabric}, ${item.gsm} | ${formatCount(item.qty)} ${copy.common.pcsSuffix} | ~${formatUsd(item.lineTotal)}`,
      ),
      ...(submitted.items.length > 0
        ? [
            '',
            `${copy.dialogs.totalPiecesLabel}: ${formatCount(submitted.totalPieces)} ${copy.common.pcsSuffix}`,
            `${copy.dialogs.estimatedTotalLabel}: ${formatUsd(submitted.estimatedTotal)}`,
          ]
        : []),
      ...(submitted.notes ? ['', `${copy.dialogs.notesLabel}: ${submitted.notes}`] : []),
    ]
    return lines.join('\n')
  }, [copy, submitted])

  const mailtoHref = useMemo(() => {
    if (!submitted) return ''
    const subject = encodeURIComponent(
      `Logo Tekstil Quote Request — ${submitted.company} (${submitted.refCode})`,
    )
    const body = encodeURIComponent(summaryText)
    return `mailto:${CONTACT_INFO.email}?subject=${subject}&body=${body}`
  }, [submitted, summaryText])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedCompany = company.trim()
    const trimmedEmail = email.trim()
    if (!trimmedCompany || !trimmedEmail) return

    const activeOptionLabels = selectedOptions
      .map((idx) => copy.dialogs.brandingOptions[Number(idx)])
      .filter((label): label is string => Boolean(label))

    const snapshotItems = items.map(({ product, qty }) => ({
      code: product.code,
      title: copy.subCategories[product.subCategory],
      fabric: copy.fabrics[product.fabricKey],
      gsm: product.gsm,
      qty,
      lineTotal: parsePrice(product.priceFrom) * qty,
    }))

    setSubmitted({
      refCode: buildRefCode(),
      company: trimmedCompany,
      email: trimmedEmail,
      phone: phone.trim(),
      options: activeOptionLabels,
      notes: notes.trim(),
      items: snapshotItems,
      totalPieces: totals.pieces,
      estimatedTotal: totals.amount,
    })

    setCompany('')
    setEmail('')
    setPhone('')
    setSelectedOptions([])
    setNotes('')
    setDraftQty({})
    setCopied(false)
    onClearItems()
  }

  const handleCopySummary = async () => {
    if (!summaryText) return
    try {
      await navigator.clipboard.writeText(summaryText)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      // Ignore clipboard permission errors silently
    }
  }

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-labelledby={titleId}
      {...dialogExtraProps}
      style={{ boxShadow: 'var(--menu-shadow)' }}
      className={`m-auto max-h-[90dvh] overflow-hidden rounded-[20px] sm:rounded-[22px] border border-[var(--border-strong)] bg-[var(--surface)] p-0 text-[var(--text)] ${
        submitted ? 'w-[calc(100vw-24px)] max-w-[600px]' : 'w-[calc(100vw-24px)] max-w-[920px]'
      }`}
    >
      <div className="flex max-h-[90dvh] flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] px-4 py-3.5 sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-center gap-3 sm:gap-3.5">
            <span
              style={{
                backgroundColor: 'var(--icon-chip-bg)',
                color: 'var(--accent-text)',
              }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] sm:h-11 sm:w-11"
            >
              <ClipboardList className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id={titleId}
                  className="m-0 font-heading text-lg font-extrabold tracking-[-0.015em] text-[var(--text)] sm:text-xl"
                >
                  {copy.dialogs.quoteTitle}
                </h2>
                {!submitted && (
                  <span className="inline-flex h-5 min-w-[22px] items-center justify-center rounded-full bg-[var(--icon-chip-bg)] px-1.5 text-[12px] font-bold text-[var(--accent-text)] tabular-nums">
                    {items.length}
                  </span>
                )}
              </div>
              <p className="m-0 mt-0.5 text-xs leading-snug text-[var(--text-muted)] sm:text-[13px]">
                {copy.dialogs.quoteSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={copy.common.close}
            className="anim-btn inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="overflow-y-auto p-5 sm:p-7">
            <div className="rounded-[18px] border border-[var(--accent)]/35 bg-[var(--surface-subtle)] p-6 text-center">
              <span
                style={{
                  backgroundColor: 'var(--icon-chip-bg)',
                  color: 'var(--accent-text)',
                }}
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-[16px]"
              >
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </span>

              <h3 className="m-0 mt-4 font-heading text-xl font-extrabold tracking-[-0.015em] text-[var(--text)]">
                {copy.dialogs.quoteSuccessTitle}
              </h3>
              <p className="m-0 mx-auto mt-1.5 max-w-[420px] text-sm text-[var(--text-secondary)]">
                {copy.dialogs.quoteSuccessText}{' '}
                <strong className="font-semibold text-[var(--text)]">
                  {submitted.email}
                </strong>
              </p>

              <div
                className={`mt-5 grid gap-3 rounded-[14px] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-left sm:text-center ${
                  submitted.items.length > 0 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 text-center'
                }`}
              >
                <div>
                  <p className="m-0 text-[11px] font-medium text-[var(--text-muted)]">
                    {copy.dialogs.referenceLabel}
                  </p>
                  <p className="m-0 mt-0.5 text-sm font-bold tabular-nums text-[var(--text)]">
                    {submitted.refCode}
                  </p>
                </div>
                {submitted.items.length > 0 && (
                  <>
                    <div className="border-t border-[var(--border)] pt-2.5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-3">
                      <p className="m-0 text-[11px] font-medium text-[var(--text-muted)]">
                        {copy.dialogs.totalPiecesLabel}
                      </p>
                      <p className="m-0 mt-0.5 text-sm font-bold tabular-nums text-[var(--text)]">
                        {formatCount(submitted.totalPieces)} {copy.common.pcsSuffix}
                      </p>
                    </div>
                    <div className="border-t border-[var(--border)] pt-2.5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-3">
                      <p className="m-0 text-[11px] font-medium text-[var(--text-muted)]">
                        {copy.dialogs.estimatedTotalLabel}
                      </p>
                      <p className="m-0 mt-0.5 text-sm font-bold tabular-nums text-[var(--accent-text)]">
                        {formatUsd(submitted.estimatedTotal)}
                      </p>
                    </div>
                  </>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                <a
                  href={mailtoHref}
                  className="anim-btn inline-flex items-center gap-2 rounded-[12px] bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>{copy.dialogs.openEmailLabel}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="anim-btn inline-flex cursor-pointer items-center gap-2 rounded-[12px] border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                      <span>{copy.dialogs.copiedLabel}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>{copy.dialogs.copySummaryLabel}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="cursor-pointer rounded-[12px] border border-[var(--border)] bg-transparent px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text)]"
                >
                  {copy.common.close}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
            <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
              {/* Left Column: Selected Models & Live Estimate */}
              <div className="flex flex-col gap-3.5 sm:gap-4 border-b border-[var(--border)] p-4 sm:p-6 lg:border-r lg:border-b-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="m-0 text-xs font-bold uppercase tracking-[0.07em] text-[var(--text-muted)]">
                    {copy.dialogs.selectedItemsTitle}
                  </h3>
                  {items.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearItems}
                      className="cursor-pointer border-0 bg-transparent p-0 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-red-500"
                    >
                      {copy.dialogs.clearAllLabel}
                    </button>
                  )}
                </div>

                {items.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center rounded-[16px] border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] px-5 py-10 text-center">
                    <span
                      style={{
                        backgroundColor: 'var(--icon-chip-bg)',
                        color: 'var(--accent-text)',
                      }}
                      className="flex h-12 w-12 items-center justify-center rounded-[14px]"
                    >
                      <Shirt className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="m-0 mt-3 font-heading text-[15px] font-bold text-[var(--text)]">
                      {copy.dialogs.quoteEmptyTitle}
                    </p>
                    <p className="m-0 mt-1 max-w-[300px] text-xs leading-relaxed text-[var(--text-secondary)]">
                      {copy.dialogs.quoteEmpty}
                    </p>
                    <button
                      type="button"
                      onClick={onBrowseCatalog}
                      className="anim-btn mt-4 cursor-pointer rounded-[10px] border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)]"
                    >
                      {copy.dialogs.browseCatalogBtn} →
                    </button>
                  </div>
                ) : (
                  <>
                    <ul className="m-0 list-none space-y-2.5 p-0 lg:max-h-[340px] lg:overflow-y-auto lg:pr-0.5">
                      {items.map(({ product, qty }) => {
                        const atMin = qty <= product.moq
                        const unitPrice = parsePrice(product.priceFrom)
                        const lineTotal = unitPrice * qty
                        const displayedQty = draftQty[product.id] ?? String(qty)

                        return (
                          <li
                            key={product.id}
                            className="rounded-[14px] border border-[var(--border)] bg-[var(--surface-subtle)] p-3 sm:p-3.5 transition-colors hover:border-[var(--border-strong)]"
                          >
                            <div className="flex items-start gap-2.5 sm:gap-3">
                              <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 flex-col items-center justify-center gap-1 rounded-[10px] border border-[var(--border)] bg-[var(--surface)]">
                                <Shirt
                                  className="h-4 w-4 text-[var(--text-muted)] opacity-70"
                                  strokeWidth={1.7}
                                  aria-hidden="true"
                                />
                                <div className="flex items-center gap-0.5" aria-hidden="true">
                                  {product.colorSwatches.slice(0, 3).map((hex) => (
                                    <span
                                      key={hex}
                                      style={{
                                        backgroundColor: hex,
                                        borderColor: 'var(--swatch-border)',
                                      }}
                                      className="h-1.5 w-1.5 rounded-full border"
                                    />
                                  ))}
                                </div>
                              </div>

                              <div className="flex min-w-0 flex-1 items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="m-0 text-sm font-bold leading-snug text-[var(--text)]">
                                    {copy.subCategories[product.subCategory]} · {product.code}
                                  </p>
                                  <p className="m-0 mt-0.5 text-xs leading-snug text-[var(--text-muted)]">
                                    {copy.fabrics[product.fabricKey]} · {product.gsm} ·{' '}
                                    {formatPriceFrom(locale, copy, product.priceFrom)}
                                  </p>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => onRemoveItem(product.id)}
                                  aria-label={`${copy.dialogs.removeLabel} ${product.code}`}
                                  title={copy.dialogs.removeLabel}
                                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-transparent bg-transparent text-[var(--text-muted)] transition-colors hover:border-red-400/50 hover:bg-red-500/10 hover:text-red-500"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>

                            {/* Full-width bottom row prevents wrapping on narrow mobile screens */}
                            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[var(--border)]/70 pt-2.5">
                              <div className="flex min-w-0 items-center gap-2">
                                <div className="inline-flex shrink-0 items-center rounded-[9px] border border-[var(--border)] bg-[var(--surface)] transition-all focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]/25">
                                  <button
                                    type="button"
                                    disabled={atMin}
                                    onClick={() => onUpdateQty(product.id, -50)}
                                    aria-label="-50"
                                    className={`inline-flex h-8 w-8 sm:h-7 sm:w-7 items-center justify-center rounded-l-[8px] border-0 bg-transparent transition-colors ${
                                      atMin
                                        ? 'cursor-not-allowed text-[var(--text-muted)] opacity-35'
                                        : 'cursor-pointer text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]'
                                    }`}
                                  >
                                    <Minus className="h-3.5 w-3.5 sm:h-3 sm:w-3" />
                                  </button>
                                  <input
                                    type="number"
                                    inputMode="numeric"
                                    min={product.moq}
                                    step={50}
                                    aria-label={`${copy.dialogs.quantityLabel} ${product.code}`}
                                    value={displayedQty}
                                    onChange={(e) =>
                                      setDraftQty((prev) => ({
                                        ...prev,
                                        [product.id]: e.target.value,
                                      }))
                                    }
                                    onBlur={() => commitDraftQty(product)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault()
                                        commitDraftQty(product)
                                        ;(e.currentTarget as HTMLInputElement).blur()
                                      }
                                    }}
                                    className="h-8 w-[50px] sm:h-7 sm:w-[58px] border-0 outline-none focus-visible:outline-none bg-transparent px-1 text-center text-xs font-bold tabular-nums text-[var(--text)] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQty(product.id, 50)}
                                    aria-label="+50"
                                    className="inline-flex h-8 w-8 sm:h-7 sm:w-7 cursor-pointer items-center justify-center rounded-r-[8px] border-0 bg-transparent text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
                                  >
                                    <Plus className="h-3.5 w-3.5 sm:h-3 sm:w-3" />
                                  </button>
                                </div>
                                <span className="whitespace-nowrap text-[11px] font-medium text-[var(--text-muted)]">
                                  {copy.dialogs.minMoqHint} {product.moq}
                                </span>
                              </div>

                              <span className="shrink-0 whitespace-nowrap font-heading text-sm font-extrabold tabular-nums text-[var(--text)]">
                                {formatUsd(lineTotal)}
                              </span>
                            </div>
                          </li>
                        )
                      })}
                    </ul>

                    {/* Live Summary Card */}
                    <div
                      style={{ backgroundColor: 'var(--icon-chip-bg)' }}
                      className="mt-auto grid grid-cols-3 gap-2 rounded-[14px] border border-[var(--accent)]/25 p-3.5"
                    >
                      <div>
                        <p className="m-0 text-[11px] font-medium text-[var(--text-secondary)]">
                          {copy.dialogs.totalModelsLabel}
                        </p>
                        <p className="m-0 mt-0.5 font-heading text-base font-extrabold tabular-nums text-[var(--text)]">
                          {items.length}
                        </p>
                      </div>
                      <div className="border-l border-[var(--accent)]/20 pl-3">
                        <p className="m-0 text-[11px] font-medium text-[var(--text-secondary)]">
                          {copy.dialogs.totalPiecesLabel}
                        </p>
                        <p className="m-0 mt-0.5 font-heading text-base font-extrabold tabular-nums text-[var(--text)]">
                          {formatCount(totals.pieces)}
                        </p>
                      </div>
                      <div className="border-l border-[var(--accent)]/20 pl-3 text-right">
                        <p className="m-0 text-[11px] font-medium text-[var(--text-secondary)]">
                          {copy.dialogs.estimatedTotalLabel}
                        </p>
                        <p className="m-0 mt-0.5 font-heading text-base font-extrabold tabular-nums text-[var(--accent-text)]">
                          {formatUsd(totals.amount)}
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Right Column: Contact & Branding Form */}
              <div className="flex flex-col gap-4 p-4 sm:p-6">
                <h3 className="m-0 text-xs font-bold uppercase tracking-[0.07em] text-[var(--text-muted)]">
                  {copy.dialogs.contactSectionTitle}
                </h3>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  <div>
                    <label
                      htmlFor={companyId}
                      className="block text-xs font-semibold text-[var(--text-secondary)]"
                    >
                      {copy.dialogs.companyLabel}{' '}
                      <span className="text-[var(--accent-text)]">*</span>
                    </label>
                    <input
                      id={companyId}
                      type="text"
                      required
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder={copy.dialogs.companyPlaceholder}
                      className="mt-1.5 box-border w-full rounded-[11px] border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] transition-all hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/25"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={emailId}
                      className="block text-xs font-semibold text-[var(--text-secondary)]"
                    >
                      {copy.dialogs.emailLabel}{' '}
                      <span className="text-[var(--accent-text)]">*</span>
                    </label>
                    <input
                      id={emailId}
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={copy.dialogs.emailPlaceholder}
                      className="mt-1.5 box-border w-full rounded-[11px] border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] transition-all hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/25"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={phoneId}
                    className="block text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    {copy.dialogs.phoneLabel}
                  </label>
                  <input
                    id={phoneId}
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={copy.dialogs.phonePlaceholder}
                    className="mt-1.5 box-border w-full rounded-[11px] border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[var(--text-secondary)]">
                    {copy.dialogs.optionsLabel}
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {copy.dialogs.brandingOptions.map((option, idx) => {
                      const active = selectedOptions.includes(String(idx))
                      return (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleOption(idx)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-[10px] border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--icon-chip-bg)] text-[var(--accent-text)] font-semibold'
                              : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text)]'
                          }`}
                        >
                          {active && <Check className="h-3 w-3" aria-hidden="true" />}
                          <span>{option}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="flex flex-1 flex-col">
                  <label
                    htmlFor={notesId}
                    className="block text-xs font-semibold text-[var(--text-secondary)]"
                  >
                    {copy.dialogs.notesLabel}
                  </label>
                  <textarea
                    id={notesId}
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={copy.dialogs.notesPlaceholder}
                    className="mt-1.5 box-border min-h-[84px] w-full flex-1 resize-none rounded-[11px] border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--text)] placeholder:text-[var(--text-muted)] transition-all hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/25"
                  />
                </div>
              </div>
            </div>

            {/* Footer Action Bar */}
            <div className="flex flex-col gap-2.5 border-t border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-6 sm:py-4">
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                <ShieldCheck
                  className="h-4 w-4 shrink-0 text-[var(--accent-text)]"
                  aria-hidden="true"
                />
                <span>{copy.dialogs.noPaymentNote}</span>
              </div>

              <div className="flex w-full items-center gap-2 sm:w-auto sm:gap-2.5">
                <button
                  type="button"
                  onClick={handleClose}
                  className="shrink-0 cursor-pointer whitespace-nowrap rounded-[12px] border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text)] sm:text-sm"
                >
                  {copy.common.close}
                </button>
                <button
                  type="submit"
                  className="anim-btn inline-flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[12px] border-0 bg-[var(--accent)] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[var(--accent-hover)] sm:flex-none sm:px-5 sm:text-sm"
                >
                  <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{copy.dialogs.submitQuote}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </dialog>
  )
}
