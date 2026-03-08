'use client'

import { ReactNode, useEffect, useRef } from 'react'
import { X } from 'lucide-react'

interface GlassOverlayProps {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

/**
 * Full-viewport liquid-glass overlay.
 *
 * Key differences from BottomSheet:
 * - No focus trap that steals input focus (fixes the "typing kicks focus to X" bug)
 * - Only ESC closes; no other keydown interception
 * - Uses a ref for onClose so effect deps stay stable (prevents re-run on every render)
 * - Scroll lock properly cleans up on close AND on unmount
 */
export default function GlassOverlay({ open, title, onClose, children }: GlassOverlayProps) {
  // Stable ref for onClose — avoids stale closures and dependency churn
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  // Scroll lock: depends only on `open`, not callback identity
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  // ESC handler: fires only on Escape, never interferes with typing
  useEffect(() => {
    if (!open) return
    function handler(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open])

  // Safety net: restore overflow if component unmounts while open
  useEffect(() => {
    return () => {
      if (document.body.style.overflow === 'hidden') {
        document.body.style.overflow = ''
      }
    }
  }, [])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[200] flex items-end md:items-center justify-center glass-overlay-enter"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Liquid-glass backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-xl backdrop-saturate-[1.15]"
        onClick={() => onCloseRef.current()}
        aria-hidden="true"
      />

      {/* Content card */}
      <div className="relative z-10 w-full max-h-[96vh] md:max-w-[680px] md:max-h-[88vh] bg-background/95 backdrop-blur-2xl border border-white/[0.08] rounded-t-3xl md:rounded-2xl shadow-[0_32px_80px_-20px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden glass-card-enter">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border shrink-0">
          <h2 className="text-base font-semibold text-foreground">{title}</h2>
          <button
            type="button"
            onClick={() => onCloseRef.current()}
            className="h-8 w-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {children}
        </div>
      </div>
    </div>
  )
}
