import { useRef, type ReactNode } from 'react'
import { useSparkleParallaxFallback } from '../hooks/useSparkleParallaxFallback'

export type SparklePlacement =
  | 'top-left-filled'
  | 'bottom-right-outline'
  | 'top-right-filled'
  | 'bottom-left-outline'

interface SparkleSectionProps {
  placement: SparklePlacement
  children: ReactNode
}

const STAR_PATH =
  'M12 0C12.6 7 17 11.4 24 12C17 12.6 12.6 17 12 24C11.4 17 7 12.6 0 12C7 11.4 11.4 7 12 0Z'

const PLACEMENT_CLASSES: Record<SparklePlacement, string> = {
  'top-left-filled':
    'top-0 left-0 [transform:translate(-50%,-15%)_rotate(-18deg)] sparkle-parallax-left',
  'bottom-right-outline':
    'bottom-0 right-0 [transform:translate(50%,15%)_rotate(14deg)] sparkle-parallax-right',
  'top-right-filled':
    'top-0 right-0 [transform:translate(50%,-15%)_rotate(20deg)] sparkle-parallax-right',
  'bottom-left-outline':
    'bottom-0 left-0 [transform:translate(-50%,15%)_rotate(-12deg)] sparkle-parallax-left',
}

export function SparkleSection({ placement, children }: SparkleSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  useSparkleParallaxFallback(containerRef)

  const isFilled =
    placement === 'top-left-filled' || placement === 'top-right-filled'

  return (
    <div ref={containerRef} className="relative z-0 overflow-x-clip">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={`pointer-events-none absolute -z-10 h-auto aspect-square w-[clamp(160px,22vw,300px)] ${PLACEMENT_CLASSES[placement]}`}
      >
        {isFilled ? (
          <path
            fill="#2F6BFF"
            style={{ fillOpacity: 'var(--star-fill-opacity)' }}
            d={STAR_PATH}
          />
        ) : (
          <path
            fill="none"
            stroke="var(--star-stroke-color)"
            style={{ strokeOpacity: 'var(--star-stroke-opacity)' }}
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
            d={STAR_PATH}
          />
        )}
      </svg>
      {children}
    </div>
  )
}
