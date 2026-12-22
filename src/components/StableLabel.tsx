interface StableLabelProps {
  values: readonly string[]
  current: string
  className?: string
}

/**
 * Reserves the box of the longest localized label via CSS grid stacking so
 * buttons, tabs, and pills keep identical dimensions across locale switches.
 */
export function StableLabel({
  values,
  current,
  className = '',
}: StableLabelProps) {
  return (
    <span className={`inline-grid place-items-center ${className}`}>
      {values.map((val, idx) => (
        <span
          key={`${idx}-${val}`}
          aria-hidden="true"
          className="col-start-1 row-start-1 invisible select-none pointer-events-none whitespace-nowrap"
        >
          {val}
        </span>
      ))}
      <span className="col-start-1 row-start-1 whitespace-nowrap">
        {current}
      </span>
    </span>
  )
}
