'use client'

import { useMemo, useState } from 'react'
import { Copy, Check } from 'lucide-react'
import type { Platform } from '@/lib/social/types'

type CaptionsPanelProps = {
  captions: Record<Platform, string>
  onCaptionChange: (platform: Platform, text: string) => void
  vehicleUrl: string
}

const tabs: Array<{ key: Platform; label: string }> = [
  { key: 'x', label: 'X' },
  { key: 'facebook', label: 'Facebook' },
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'instagram', label: 'Instagram' },
]

export default function CaptionsPanel({ captions, onCaptionChange, vehicleUrl }: CaptionsPanelProps) {
  const [activeTab, setActiveTab] = useState<Platform>('x')
  const [copied, setCopied] = useState(false)
  const currentText = captions[activeTab] || ''
  const xCount = useMemo(() => (captions.x || '').length, [captions.x])

  async function handleCopy() {
    await navigator.clipboard.writeText(currentText)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="glass-surface-raised p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-foreground">Captions</h3>
        <span className="text-[10px] rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-muted-foreground">
          Link included
        </span>
      </div>

      {/* Platform tabs */}
      <div className="flex flex-wrap gap-1.5">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`h-7 rounded-lg border px-3 text-[11px] font-medium transition-colors ${
              activeTab === tab.key
                ? 'border-primary/30 bg-primary/10 text-primary'
                : 'border-white/[0.08] text-muted-foreground hover:text-foreground hover:bg-white/[0.04]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Textarea */}
      <textarea
        value={currentText}
        onChange={(event) => onCaptionChange(activeTab, event.target.value)}
        className="w-full min-h-[160px] rounded-xl p-3 text-[13px] leading-relaxed text-foreground bg-white/[0.03] border border-white/[0.08] resize-none focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/15 transition-colors placeholder:text-muted-foreground"
      />

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="text-[11px] text-muted-foreground">
          {activeTab === 'x' ? (
            <span className={xCount > 280 ? 'text-red-400' : ''}>
              X: {xCount}/280
            </span>
          ) : (
            <span>{tabs.find((t) => t.key === activeTab)?.label} caption</span>
          )}
        </div>
        <button onClick={handleCopy} className="glass-btn h-7 text-[11px] px-2.5">
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              Copy
            </>
          )}
        </button>
      </div>

      <p className="text-[10px] text-muted-foreground truncate">
        Listing URL: {vehicleUrl}
      </p>
    </div>
  )
}
