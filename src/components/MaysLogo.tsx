import './mays-loader.css'

type MaysLogoProps = {
  className?: string
  title?: string
  animated?: boolean
}

const STAR_MARK_PATH =
  'M24 11.5C24.7 19.2 28.8 23.3 36.5 24C28.8 24.7 24.7 28.8 24 36.5C23.3 28.8 19.2 24.7 11.5 24C19.2 23.3 23.3 19.2 24 11.5Z'

function LogoArtwork() {
  return (
    <>
      <rect x="2" y="2" width="44" height="44" rx="13" fill="#2F6BFF" />
      <rect
        x="7"
        y="7"
        width="34"
        height="34"
        rx="9"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.42"
        strokeWidth="1.6"
        strokeDasharray="3.5 3.5"
      />
      <path d={STAR_MARK_PATH} fill="#FFFFFF" />
      <text
        x="56"
        y="25.5"
        fill="currentColor"
        fontFamily="Manrope, Inter, ui-sans-serif, system-ui, sans-serif"
        fontWeight="800"
        fontSize="21.5"
        letterSpacing="0.06em"
      >
        LOGO
      </text>
      <text
        x="57"
        y="40"
        fill="currentColor"
        fillOpacity="0.68"
        fontFamily="Inter, ui-sans-serif, system-ui, sans-serif"
        fontWeight="600"
        fontSize="11"
        letterSpacing="0.22em"
      >
        TEKSTIL
      </text>
    </>
  )
}

export function MaysLogo({
  className = '',
  title = 'Logo Tekstil',
  animated = false,
}: MaysLogoProps) {
  if (!animated) {
    return (
      <svg
        viewBox="0 0 156 48"
        role="img"
        aria-label={title}
        className={className}
      >
        <LogoArtwork />
      </svg>
    )
  }

  return (
    <span className={`mays-logo-anim ${className}`} aria-hidden="true">
      <svg viewBox="0 0 156 48" className="mays-logo-anim__layer is-icon">
        <LogoArtwork />
      </svg>
      <svg viewBox="0 0 156 48" className="mays-logo-anim__layer is-word">
        <LogoArtwork />
      </svg>
    </span>
  )
}
