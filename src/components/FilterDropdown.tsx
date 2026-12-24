import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

export interface FilterOption {
  value: string
  label: string
  swatchHex?: string
}

interface FilterDropdownProps {
  label: string
  value: string | null
  allLabel: string
  options: FilterOption[]
  onChange: (value: string | null) => void
  align?: 'left' | 'right'
  prefix?: string
}

export function FilterDropdown({
  label,
  value,
  allLabel,
  options,
  onChange,
  align = 'left',
  prefix,
}: FilterDropdownProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listboxId = useId()

  const selected = options.find((opt) => opt.value === value) ?? null

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const triggerText = selected
    ? prefix
      ? `${prefix}: ${selected.label}`
      : `${label}: ${selected.label}`
    : prefix
      ? `${prefix}: ${allLabel}`
      : label

  return (
    <div ref={rootRef} className={`relative shrink-0 ${open ? 'z-50' : 'z-10'}`}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center gap-2 h-[42px] sm:h-[44px] px-3.5 sm:px-4 rounded-[12px] border font-[inherit] text-[14px] sm:text-[15px] whitespace-nowrap cursor-pointer transition-[background-color,border-color,color] duration-150 ${
          selected && !prefix
            ? 'border-[var(--accent)] bg-[var(--icon-chip-bg)] text-[var(--accent-text)] font-semibold'
            : open
              ? 'border-[var(--accent)] bg-transparent text-[var(--text)] font-medium'
              : 'border-[var(--border)] bg-transparent text-[var(--text)] font-medium hover:border-[var(--accent)]'
        }`}
      >
        {selected?.swatchHex && (
          <span
            aria-hidden="true"
            style={{
              backgroundColor: selected.swatchHex,
              borderColor: 'var(--swatch-border)',
            }}
            className="w-3.5 h-3.5 rounded-full border shrink-0"
          />
        )}
        <span>{triggerText}</span>
        <ChevronDown
          aria-hidden="true"
          className={`w-4 h-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
            open ? 'rotate-180 text-[var(--accent-text)]' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          data-lenis-prevent
          aria-label={label}
          style={{ boxShadow: 'var(--menu-shadow)' }}
          className={`color-select-menu absolute ${
            align === 'right' ? 'right-0' : 'left-0'
          } top-[calc(100%+8px)] z-50 m-0 p-1.5 list-none rounded-[16px] border border-[var(--border-strong)] bg-[var(--surface)] min-w-[210px] max-h-[280px] overflow-y-auto box-border`}
        >
          {!prefix && (
            <li
              role="option"
              aria-selected={value === null}
              onMouseDown={(e) => {
                e.preventDefault()
                onChange(null)
                setOpen(false)
                triggerRef.current?.focus()
              }}
              className={`cursor-pointer flex items-center justify-between gap-2.5 rounded-[10px] px-3 py-2 text-[14px] transition-colors ${
                value === null
                  ? 'bg-[var(--icon-chip-bg)] text-[var(--accent-text)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)] font-medium'
              }`}
            >
              <span>{allLabel}</span>
              {value === null && (
                <Check aria-hidden="true" className="w-4 h-4 shrink-0" strokeWidth={2.4} />
              )}
            </li>
          )}

          {options.map((opt) => {
            const isSelected = opt.value === value
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onMouseDown={(e) => {
                  e.preventDefault()
                  onChange(opt.value)
                  setOpen(false)
                  triggerRef.current?.focus()
                }}
                className={`cursor-pointer flex items-center justify-between gap-2.5 rounded-[10px] px-3 py-2 text-[14px] transition-colors ${
                  isSelected
                    ? 'bg-[var(--icon-chip-bg)] text-[var(--accent-text)] font-semibold'
                    : 'text-[var(--text)] hover:bg-[var(--surface-subtle)] font-normal'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  {opt.swatchHex && (
                    <span
                      aria-hidden="true"
                      style={{
                        backgroundColor: opt.swatchHex,
                        borderColor: 'var(--swatch-border)',
                      }}
                      className="w-4 h-4 rounded-full border shrink-0"
                    />
                  )}
                  <span className="truncate">{opt.label}</span>
                </span>
                {isSelected && (
                  <Check aria-hidden="true" className="w-4 h-4 shrink-0" strokeWidth={2.4} />
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
