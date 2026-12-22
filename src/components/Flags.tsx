import { useId } from 'react'
import type { Locale } from '../data/catalogData'

export function FlagIcon({
  locale,
  className = '',
}: {
  locale: Locale
  className?: string
}) {
  const clipId = useId()

  if (locale === 'en') {
    return (
      <svg
        width="24"
        height="16"
        viewBox="0 0 24 16"
        aria-hidden="true"
        className={className}
      >
        <defs>
          <clipPath id={clipId}>
            <rect width="24" height="16" rx="3" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect width="24" height="16" fill="#012169" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#fff" strokeWidth="3.2" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.1" />
          <path d="M12 0V16M0 8H24" stroke="#fff" strokeWidth="5.4" />
          <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3.2" />
        </g>
        <rect
          x=".25"
          y=".25"
          width="23.5"
          height="15.5"
          rx="2.75"
          fill="none"
          stroke="#000"
          strokeOpacity=".2"
          strokeWidth=".5"
        />
      </svg>
    )
  }

  if (locale === 'ru') {
    return (
      <svg
        width="24"
        height="16"
        viewBox="0 0 24 16"
        aria-hidden="true"
        className={className}
      >
        <defs>
          <clipPath id={clipId}>
            <rect width="24" height="16" rx="3" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect width="24" height="5.4" fill="#fff" />
          <rect y="5.3" width="24" height="5.4" fill="#0039A6" />
          <rect y="10.6" width="24" height="5.4" fill="#D52B1E" />
        </g>
        <rect
          x=".25"
          y=".25"
          width="23.5"
          height="15.5"
          rx="2.75"
          fill="none"
          stroke="#000"
          strokeOpacity=".2"
          strokeWidth=".5"
        />
      </svg>
    )
  }

  return (
    <svg
      width="24"
      height="16"
      viewBox="0 0 24 16"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <clipPath id={clipId}>
          <rect width="24" height="16" rx="3" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect width="24" height="5.3" fill="#0099B5" />
        <rect y="5.3" width="24" height=".6" fill="#CE1126" />
        <rect y="5.9" width="24" height="4.2" fill="#fff" />
        <rect y="10.1" width="24" height=".6" fill="#CE1126" />
        <rect y="10.7" width="24" height="5.3" fill="#1EB53A" />
        <circle cx="4.2" cy="2.7" r="1.7" fill="#fff" />
        <circle cx="4.9" cy="2.7" r="1.4" fill="#0099B5" />
        <circle cx="7.4" cy="1.6" r=".38" fill="#fff" />
        <circle cx="8.5" cy="2.8" r=".38" fill="#fff" />
        <circle cx="7.4" cy="4" r=".38" fill="#fff" />
      </g>
      <rect
        x=".25"
        y=".25"
        width="23.5"
        height="15.5"
        rx="2.75"
        fill="none"
        stroke="#000"
        strokeOpacity=".2"
        strokeWidth=".5"
      />
    </svg>
  )
}
