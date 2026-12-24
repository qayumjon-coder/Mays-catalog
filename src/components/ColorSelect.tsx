import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Check, ChevronDown } from 'lucide-react'

export interface ColorOption {
  value: string
  label: string
}

interface ColorSelectProps {
  id: string
  name: string
  value: string
  options: ColorOption[]
  onChange: (value: string) => void
}

export function ColorSelect({
  id,
  name,
  value,
  options,
  onChange,
}: ColorSelectProps) {
  const [open, setOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState<number>(() =>
    Math.max(
      0,
      options.findIndex((option) => option.value === value),
    ),
  )
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listboxId = useId()

  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  )
  const activeOption = options[activeIndex] ?? options[0]

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    function handleKeyDown(event: globalThis.KeyboardEvent) {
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

  function openMenu(startIndex = activeIndex) {
    setHighlightedIndex(startIndex)
    setOpen(true)
  }

  function selectOption(optionValue: string) {
    onChange(optionValue)
    setOpen(false)
    triggerRef.current?.focus()
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!open) {
        openMenu(activeIndex)
      } else {
        setHighlightedIndex((prev) => (prev + 1) % options.length)
      }
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        openMenu(activeIndex)
      } else {
        setHighlightedIndex((prev) => (prev - 1 + options.length) % options.length)
      }
      return
    }

    if (event.key === 'Home' && open) {
      event.preventDefault()
      setHighlightedIndex(0)
      return
    }

    if (event.key === 'End' && open) {
      event.preventDefault()
      setHighlightedIndex(options.length - 1)
      return
    }

    if ((event.key === 'Enter' || event.key === ' ') && open) {
      event.preventDefault()
      const chosen = options[highlightedIndex]
      if (chosen) {
        selectOption(chosen.value)
      }
    }
  }

  return (
    <div ref={rootRef} className={`relative ${open ? 'z-40' : 'z-10'}`}>
      <input type="hidden" name={name} value={value} />

      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={open && options[highlightedIndex] ? `${listboxId}-opt-${highlightedIndex}` : undefined}
        onClick={() => (open ? setOpen(false) : openMenu(activeIndex))}
        onKeyDown={handleTriggerKeyDown}
        className={`anim-btn box-border h-[46px] min-w-[200px] w-full flex items-center justify-between gap-3 bg-[var(--bg)] border rounded-[12px] px-3.5 text-left text-[var(--text)] font-[inherit] text-[15px] cursor-pointer transition-colors focus-visible:outline-none focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/25 ${
          open
            ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/20'
            : 'border-[var(--border-strong)] hover:border-[var(--accent)]'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {activeOption && (
            <span
              aria-hidden="true"
              style={{
                backgroundColor: activeOption.value,
                borderColor: 'var(--swatch-border)',
              }}
              className="w-[18px] h-[18px] rounded-full border shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.16)]"
            />
          )}
          <span className="truncate font-medium">
            {activeOption?.label ?? value}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`w-[18px] h-[18px] shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
            open ? 'rotate-180 text-[var(--accent-text)]' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          tabIndex={-1}
          data-lenis-prevent
          aria-labelledby={id}
          style={{ boxShadow: 'var(--menu-shadow)' }}
          className="color-select-menu absolute left-0 right-0 top-[calc(100%+6px)] z-50 m-0 p-1.5 list-none rounded-[16px] border border-[var(--border-strong)] bg-[var(--surface)] min-w-full max-h-[260px] overflow-y-auto box-border"
        >
          {options.map((option, idx) => {
            const isSelected = option.value === value
            const isHighlighted = idx === highlightedIndex
            return (
              <li
                key={option.value}
                id={`${listboxId}-opt-${idx}`}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onMouseDown={(e) => {
                  e.preventDefault()
                  selectOption(option.value)
                }}
                className={`cursor-pointer flex items-center justify-between gap-2.5 rounded-[10px] px-2.5 py-2.5 text-[14px] transition-colors ${
                  isSelected
                    ? 'bg-[var(--icon-chip-bg)] text-[var(--accent-text)] font-semibold'
                    : isHighlighted
                      ? 'bg-[var(--surface-subtle)] text-[var(--text)] font-medium'
                      : 'text-[var(--text)] font-normal'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    style={{
                      backgroundColor: option.value,
                      borderColor: 'var(--swatch-border)',
                    }}
                    className={`w-[18px] h-[18px] rounded-full border shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.16)] ${
                      isSelected
                        ? 'ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--icon-chip-bg)]'
                        : ''
                    }`}
                  />
                  <span className="truncate">{option.label}</span>
                </span>
                {isSelected && (
                  <Check
                    aria-hidden="true"
                    className="w-4 h-4 shrink-0 text-[var(--accent-text)]"
                    strokeWidth={2.4}
                  />
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
