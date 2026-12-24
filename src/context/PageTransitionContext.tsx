import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { MaysLogo } from '../components/MaysLogo'
import {
  PageTransitionContext,
  type CardExpandRect,
} from './usePageTransition'

interface PortalState {
  rect: CardExpandRect
  vw: number
  vh: number
  phase: 'expanding' | 'loading' | 'fading'
}

const WIND_DURATION_MS = 680
const EXPAND_DURATION_MS = 760
const LOADER_DURATION_MS = 1350
const FADE_DURATION_MS = 380
const CORNER_RADIUS = 28

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v))
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

interface WaveFrame {
  pathD: string
  bgX: number
  bgY: number
  bgW: number
  bgH: number
}

/**
 * Single seamless SVG clipPath morph sweeping RIGHT-TO-LEFT:
 * 1) Opens UP and DOWN on the right side while left side & 28px corners stay intact.
 * 2) Sweeps concavely right-to-left across top & bottom until full viewport.
 */
function computeWaveFrame(
  rect: CardExpandRect,
  vw: number,
  vh: number,
  rawProgress: number,
): WaveFrame {
  const L0 = rect.left
  const R0 = vw - rect.right
  const T0 = rect.top
  const B0 = vh - rect.bottom
  const cardW = Math.max(120, R0 - L0)
  const cardH = Math.max(80, B0 - T0)
  const bleed = 48

  if (rawProgress <= 0.002) {
    const r = Math.min(CORNER_RADIUS, cardW * 0.45, cardH * 0.45)
    const d = [
      `M ${L0.toFixed(2)} ${(T0 + r).toFixed(2)}`,
      `A ${r} ${r} 0 0 1 ${(L0 + r).toFixed(2)} ${T0.toFixed(2)}`,
      `L ${(R0 - r).toFixed(2)} ${T0.toFixed(2)}`,
      `A ${r} ${r} 0 0 1 ${R0.toFixed(2)} ${(T0 + r).toFixed(2)}`,
      `L ${R0.toFixed(2)} ${(B0 - r).toFixed(2)}`,
      `A ${r} ${r} 0 0 1 ${(R0 - r).toFixed(2)} ${B0.toFixed(2)}`,
      `L ${(L0 + r).toFixed(2)} ${B0.toFixed(2)}`,
      `A ${r} ${r} 0 0 1 ${L0.toFixed(2)} ${(B0 - r).toFixed(2)}`,
      'Z',
    ].join(' ')
    return { pathD: d, bgX: L0, bgY: T0, bgW: cardW, bgH: cardH }
  }

  const rightOpen = easeInOutCubic(clamp01(rawProgress / 0.3))
  const rightWallExpand = easeInOutCubic(clamp01((rawProgress - 0.06) / 0.38))
  const waveRTL = easeInOutCubic(clamp01((rawProgress - 0.12) / 0.56))
  const rejoinRTL = easeInOutCubic(clamp01((rawProgress - 0.08) / 0.36))
  const leftFlare = easeInOutCubic(clamp01((rawProgress - 0.22) / 0.44))
  const leftSweepOut = easeInOutCubic(clamp01((rawProgress - 0.28) / 0.58))

  const yTop = lerp(T0, -bleed, rightOpen)
  const yBot = lerp(B0, vh + bleed, rightOpen)
  const xRight = lerp(R0, vw + bleed, rightWallExpand)

  const xLeft = lerp(L0, -bleed, leftSweepOut)
  const yLeftTop = lerp(T0, yTop, leftFlare)
  const yLeftBot = lerp(B0, yBot, leftFlare)
  const rLeft = Math.min(CORNER_RADIUS, cardW * 0.4, (yLeftBot - yLeftTop) * 0.42)

  const topStartExit = Math.min(R0 - CORNER_RADIUS, Math.max(L0 + cardW * 0.65, vw * 0.72))
  const botStartExit = Math.min(R0 - CORNER_RADIUS, Math.max(L0 + cardW * 0.65, vw * 0.78))
  const minExitX = xLeft + rLeft
  const xTopExit = Math.max(minExitX, lerp(topStartExit, -bleed, waveRTL))
  const xBotExit = Math.max(minExitX, lerp(botStartExit, -bleed, waveRTL))

  const xRejoinStart = L0 + cardW * 0.5
  const xRejoinTop = Math.min(xTopExit, Math.max(minExitX, lerp(xRejoinStart, minExitX, rejoinRTL)))
  const xRejoinBot = Math.min(xBotExit, Math.max(minExitX, lerp(xRejoinStart, minExitX, rejoinRTL)))

  const ctrlTopX = lerp(xRejoinTop, xTopExit, 0.56)
  const ctrlTopY = yLeftTop
  const ctrlBotX = lerp(xRejoinBot, xBotExit, 0.56)
  const ctrlBotY = yLeftBot

  const rRight = Math.min(CORNER_RADIUS, (yBot - yTop) * 0.42, (xRight - xTopExit) * 0.45 + 4)
  const rightTopJoinX = Math.max(xTopExit, xRight - rRight)
  const rightBotJoinX = Math.max(xBotExit, xRight - rRight)

  const d = [
    `M ${xLeft.toFixed(2)} ${(yLeftBot - rLeft).toFixed(2)}`,
    `L ${xLeft.toFixed(2)} ${(yLeftTop + rLeft).toFixed(2)}`,
    `A ${rLeft.toFixed(2)} ${rLeft.toFixed(2)} 0 0 1 ${(xLeft + rLeft).toFixed(2)} ${yLeftTop.toFixed(2)}`,
    `L ${xRejoinTop.toFixed(2)} ${yLeftTop.toFixed(2)}`,
    `Q ${ctrlTopX.toFixed(2)} ${ctrlTopY.toFixed(2)} ${xTopExit.toFixed(2)} ${yTop.toFixed(2)}`,
    `L ${rightTopJoinX.toFixed(2)} ${yTop.toFixed(2)}`,
    `A ${rRight.toFixed(2)} ${rRight.toFixed(2)} 0 0 1 ${xRight.toFixed(2)} ${(yTop + rRight).toFixed(2)}`,
    `L ${xRight.toFixed(2)} ${(yBot - rRight).toFixed(2)}`,
    `A ${rRight.toFixed(2)} ${rRight.toFixed(2)} 0 0 1 ${rightBotJoinX.toFixed(2)} ${yBot.toFixed(2)}`,
    `L ${xBotExit.toFixed(2)} ${yBot.toFixed(2)}`,
    `Q ${ctrlBotX.toFixed(2)} ${ctrlBotY.toFixed(2)} ${xRejoinBot.toFixed(2)} ${yLeftBot.toFixed(2)}`,
    `L ${(xLeft + rLeft).toFixed(2)} ${yLeftBot.toFixed(2)}`,
    `A ${rLeft.toFixed(2)} ${rLeft.toFixed(2)} 0 0 1 ${xLeft.toFixed(2)} ${(yLeftBot - rLeft).toFixed(2)}`,
    'Z',
  ].join(' ')

  const minX = Math.min(xLeft, L0)
  const maxX = Math.max(xRight, R0)
  const minY = Math.min(yTop, T0)
  const maxY = Math.max(yBot, B0)

  return {
    pathD: d,
    bgX: minX,
    bgY: minY,
    bgW: Math.max(cardW, maxX - minX),
    bgH: Math.max(cardH, maxY - minY),
  }
}

export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const clipId = useId()
  const [portal, setPortal] = useState<PortalState | null>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const wavePathRef = useRef<SVGPathElement>(null)
  const timersRef = useRef<number[]>([])
  const rafRef = useRef<number | null>(null)
  const activeRef = useRef(false)

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id))
      timersRef.current = []
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!portal || portal.phase !== 'expanding') {
      if (overlayRef.current) {
        overlayRef.current.style.backgroundRepeat = ''
        overlayRef.current.style.backgroundPosition = ''
        overlayRef.current.style.backgroundSize = ''
      }
      return
    }

    const { rect, vw, vh } = portal
    const startTime = performance.now()

    const applyFrame = (progress: number) => {
      const frame = computeWaveFrame(rect, vw, vh, progress)
      wavePathRef.current?.setAttribute('d', frame.pathD)
      if (overlayRef.current) {
        overlayRef.current.style.backgroundRepeat = 'no-repeat'
        overlayRef.current.style.backgroundPosition = `${frame.bgX.toFixed(1)}px ${frame.bgY.toFixed(1)}px`
        overlayRef.current.style.backgroundSize = `${frame.bgW.toFixed(1)}px ${frame.bgH.toFixed(1)}px`
      }
    }

    applyFrame(0)

    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(1, Math.max(0, elapsed / EXPAND_DURATION_MS))
      applyFrame(progress)

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(tick)
      } else {
        rafRef.current = null
      }
    }

    rafRef.current = window.requestAnimationFrame(tick)

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [portal])

  function clearTimers() {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }

  function triggerCardExpand(
    rect: CardExpandRect,
    onReady: () => void,
  ): boolean {
    if (activeRef.current) return false

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion) {
      onReady()
      return false
    }

    activeRef.current = true
    clearTimers()

    const vw = window.innerWidth
    const vh = window.innerHeight

    const startExpandTimer = window.setTimeout(() => {
      setPortal({ rect, vw, vh, phase: 'expanding' })
    }, WIND_DURATION_MS)

    const startLoaderTimer = window.setTimeout(() => {
      onReady()
      setPortal((prev) => (prev ? { ...prev, phase: 'loading' } : null))
    }, WIND_DURATION_MS + EXPAND_DURATION_MS)

    const fadeTimer = window.setTimeout(() => {
      setPortal((prev) => (prev ? { ...prev, phase: 'fading' } : null))
    }, WIND_DURATION_MS + EXPAND_DURATION_MS + LOADER_DURATION_MS)

    const doneTimer = window.setTimeout(() => {
      setPortal(null)
      activeRef.current = false
    }, WIND_DURATION_MS + EXPAND_DURATION_MS + LOADER_DURATION_MS + FADE_DURATION_MS + 20)

    timersRef.current = [
      startExpandTimer,
      startLoaderTimer,
      fadeTimer,
      doneTimer,
    ]
    return true
  }

  const initialFrame = portal
    ? computeWaveFrame(
        portal.rect,
        portal.vw,
        portal.vh,
        portal.phase === 'expanding' ? 0 : 1,
      )
    : null

  return (
    <PageTransitionContext.Provider value={{ triggerCardExpand }}>
      {children}

      {portal && initialFrame && (
        <>
          <svg
            aria-hidden="true"
            width="0"
            height="0"
            className="pointer-events-none fixed left-0 top-0"
          >
            <defs>
              <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
                <path ref={wavePathRef} d={initialFrame.pathD} />
              </clipPath>
            </defs>
          </svg>

          <div
            ref={overlayRef}
            aria-hidden="true"
            data-cta-flood={portal.phase}
            style={{
              background:
                'linear-gradient(115deg, #2F6BFF 0%, #1F4FD8 45%, #0B1220 100%)',
              color: '#FFFFFF',
              clipPath:
                portal.phase === 'expanding' ? `url(#${clipId})` : undefined,
            }}
            className={`pointer-events-none fixed inset-0 z-[120] flex items-center justify-center ${
              portal.phase === 'fading' ? 'cta-flood-fadeout' : ''
            }`}
          >
            {(portal.phase === 'loading' || portal.phase === 'fading') && (
              <MaysLogo animated className="mays-loader__logo" />
            )}
          </div>
        </>
      )}
    </PageTransitionContext.Provider>
  )
}
