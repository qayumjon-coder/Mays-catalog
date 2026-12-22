import { useEffect, useRef } from 'react'

/**
 * Synchronizes a React open flag with a native modal `<dialog>`.
 * Uses progressive `closedby="any"` plus a pointerdown/pointerup outside fallback
 * when the browser does not implement `HTMLDialogElement.prototype.closedBy`.
 */
export function useModalDialog(isOpen: boolean, onClose: () => void) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen && !dialog.open) {
      dialog.showModal()
      dialog.focus({ preventScroll: true })
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleNativeClose = () => {
      dialog.returnValue = ''
      onClose()
    }

    dialog.addEventListener('close', handleNativeClose)
    return () => dialog.removeEventListener('close', handleNativeClose)
  }, [onClose])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return

    let pointerStartedOutside = false

    const isOutside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect()
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
    }

    const handlePointerDown = (event: PointerEvent) => {
      pointerStartedOutside = event.target === dialog && isOutside(event)
    }

    const handlePointerUp = (event: PointerEvent) => {
      if (pointerStartedOutside && event.target === dialog && isOutside(event)) {
        dialog.close()
      }
      pointerStartedOutside = false
    }

    dialog.addEventListener('pointerdown', handlePointerDown)
    dialog.addEventListener('pointerup', handlePointerUp)
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown)
      dialog.removeEventListener('pointerup', handlePointerUp)
    }
  }, [])

  return {
    dialogRef,
    dialogExtraProps: { closedby: 'any' } as Record<string, string>,
  }
}
