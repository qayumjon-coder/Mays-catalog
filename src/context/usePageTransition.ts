import { createContext, useContext } from 'react'

export interface CardExpandRect {
  top: number
  right: number
  bottom: number
  left: number
}

export interface PageTransitionContextValue {
  triggerCardExpand: (rect: CardExpandRect, onReady: () => void) => boolean
}

export const PageTransitionContext = createContext<PageTransitionContextValue>({
  triggerCardExpand: (_rect, onReady) => {
    onReady()
    return false
  },
})

export function usePageTransition() {
  return useContext(PageTransitionContext)
}
