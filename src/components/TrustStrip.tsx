import { useLocale } from '../context/useLocale'

export function TrustStrip() {
  const { copy } = useLocale()

  const icons = [
    <svg
      key="tag"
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
      <path d="M3 12V4h8l9 9-8 8-9-9z" />
      <circle cx="7.5" cy="8.5" r="1" />
    </svg>,
    <svg
      key="globe"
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
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
    </svg>,
    <svg
      key="shield"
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
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </svg>,
  ]

  return (
    <section
      id="trust-strip"
      className="w-full max-w-[1200px] mx-auto box-border px-4 sm:px-8 pt-2 pb-12 sm:pb-16"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {copy.trustItems.map((item, idx) => (
          <div
            key={item.title}
            className="flex flex-row md:flex-col lg:flex-row items-start lg:items-center gap-3.5 lg:gap-4 bg-[var(--surface)] border border-[var(--border)] rounded-[20px] p-5"
          >
            <span
              style={{
                backgroundColor: 'var(--icon-chip-bg)',
                color: 'var(--accent-text)',
              }}
              className="flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-[12px] flex-none"
            >
              {icons[idx]}
            </span>
            <div>
              <p className="m-0 font-semibold text-[var(--text)]">
                {item.title}
              </p>
              <p className="m-0 mt-0.5 text-[14px] text-[var(--text-muted)]">
                {item.subtitle}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
