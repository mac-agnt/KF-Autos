'use client'

import { useEffect, useMemo, useState } from 'react'
import { Check, ChevronRight, Loader2, Sparkles, RefreshCw, Send, CalendarClock } from 'lucide-react'
import { fetchAdminVehicles, type AdminVehicleListItem } from '@/lib/admin/vehicles-store'
import type { Platform, SocialVariant } from '@/lib/social/types'
import { getProvider } from '@/lib/social/providers'
import CaptionsPanel from '@/components/admin/social/CaptionsPanel'
import SectionHeader from '@/components/admin/ui/SectionHeader'
import GlassBadge from '@/components/admin/ui/GlassBadge'

type GenerationResponse = {
  variants: SocialVariant[]
  captions: Record<Platform, string>
}

const PLATFORMS: Platform[] = ['x', 'facebook', 'linkedin', 'instagram']

function variantOverlayClass(variantId: string) {
  if (variantId === 'clean-tag') return 'after:absolute after:top-3 after:left-3 after:text-[10px] after:px-2 after:py-1 after:rounded-full after:bg-background/80 after:content-["PREMIER_MOTORS"]'
  if (variantId === 'dark-gradient') return 'before:absolute before:inset-0 before:bg-gradient-to-t before:from-black/60 before:to-transparent'
  if (variantId === 'chip-specs') return 'after:absolute after:bottom-3 after:left-3 after:text-[10px] after:px-2 after:py-1 after:rounded-md after:bg-background/75 after:content-["Auto_·_Hybrid"]'
  return 'after:absolute after:top-3 after:right-3 after:text-[10px] after:px-2 after:py-1 after:rounded-full after:bg-primary/80 after:text-primary-foreground after:content-["Approved_Used"]'
}

export default function SocialStudioWizard() {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [vehicles, setVehicles] = useState<AdminVehicleListItem[]>([])
  const [loadingVehicles, setLoadingVehicles] = useState(true)
  const [vehicleQuery, setVehicleQuery] = useState('')
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('')
  const [originalImageUrl, setOriginalImageUrl] = useState<string>('')
  const [variants, setVariants] = useState<SocialVariant[]>([])
  const [selectedVariantId, setSelectedVariantId] = useState<string>('')
  const [captions, setCaptions] = useState<Record<Platform, string>>({
    x: '',
    facebook: '',
    linkedin: '',
    instagram: '',
  })
  const [generating, setGenerating] = useState(false)
  const [generationError, setGenerationError] = useState<string | null>(null)
  const [publishMode, setPublishMode] = useState<'idle' | 'publishing' | 'scheduling' | 'done'>('idle')
  const [publishStatus, setPublishStatus] = useState<Record<Platform, 'idle' | 'sending' | 'success' | 'error'>>({
    x: 'idle',
    facebook: 'idle',
    linkedin: 'idle',
    instagram: 'idle',
  })
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [scheduleAt, setScheduleAt] = useState('')

  useEffect(() => {
    ;(async () => {
      setLoadingVehicles(true)
      const data = await fetchAdminVehicles()
      setVehicles(data)
      setLoadingVehicles(false)
    })()
  }, [])

  const filteredVehicles = useMemo(() => {
    const q = vehicleQuery.trim().toLowerCase()
    if (!q) return vehicles
    return vehicles.filter((v) => `${v.year} ${v.make} ${v.model}`.toLowerCase().includes(q))
  }, [vehicleQuery, vehicles])

  const selectedVehicle = useMemo(
    () => vehicles.find((vehicle) => vehicle.id === selectedVehicleId) || null,
    [vehicles, selectedVehicleId]
  )

  const vehicleUrl = useMemo(() => {
    if (!selectedVehicle) return ''
    if (typeof window === 'undefined') return `/vehicles/${selectedVehicle.id}`
    return `${window.location.origin}/vehicles/${selectedVehicle.id}`
  }, [selectedVehicle])

  const selectedVariant = useMemo(
    () => variants.find((variant) => variant.id === selectedVariantId) || null,
    [variants, selectedVariantId]
  )

  const canGenerate = Boolean(selectedVehicle && originalImageUrl)

  async function generateAssets() {
    if (!selectedVehicle || !originalImageUrl) return
    setGenerating(true)
    setGenerationError(null)
    setStep(2)
    try {
      const response = await fetch('/api/social/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicleId: selectedVehicle.id,
          vehicleUrl,
          imageUrl: originalImageUrl,
          vehicleTitle: `${selectedVehicle.year} ${selectedVehicle.make} ${selectedVehicle.model}`,
          price: selectedVehicle.price,
          reg: selectedVehicle.registration,
        }),
      })
      if (!response.ok) {
        const parsed = (await response.json().catch(() => null)) as { error?: string } | null
        throw new Error(parsed?.error || 'Generation failed')
      }
      const data = (await response.json()) as GenerationResponse
      setVariants(data.variants.slice(0, 4))
      setSelectedVariantId(data.variants[0]?.id || '')
      setCaptions({
        x: data.captions.x || '',
        facebook: data.captions.facebook || '',
        linkedin: data.captions.linkedin || '',
        instagram: data.captions.instagram || '',
      })
    } catch (error) {
      setGenerationError(error instanceof Error ? error.message : 'Generation failed')
    } finally {
      setGenerating(false)
    }
  }

  async function regenerateCaptions() {
    if (!selectedVehicle || !originalImageUrl) return
    setGenerating(true)
    setGenerationError(null)
    try {
      const response = await fetch('/api/social/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicleId: selectedVehicle.id,
          vehicleUrl,
          imageUrl: originalImageUrl,
          vehicleTitle: `${selectedVehicle.year} ${selectedVehicle.make} ${selectedVehicle.model}`,
          price: selectedVehicle.price,
          reg: selectedVehicle.registration,
        }),
      })
      const data = (await response.json()) as GenerationResponse
      setCaptions({
        x: data.captions.x || captions.x,
        facebook: data.captions.facebook || captions.facebook,
        linkedin: data.captions.linkedin || captions.linkedin,
        instagram: data.captions.instagram || captions.instagram,
      })
    } catch {
      setGenerationError('Unable to regenerate captions')
    } finally {
      setGenerating(false)
    }
  }

  async function runPublish(mode: 'publish' | 'schedule') {
    if (!selectedVariant || !selectedVehicle) return
    if (mode === 'schedule' && !scheduleAt) return
    setPublishMode(mode === 'publish' ? 'publishing' : 'scheduling')
    setPublishStatus({ x: 'idle', facebook: 'idle', linkedin: 'idle', instagram: 'idle' })

    await Promise.all(
      PLATFORMS.map(async (platform) => {
        setPublishStatus((prev) => ({ ...prev, [platform]: 'sending' }))
        try {
          const provider = getProvider(platform)
          if (mode === 'publish') {
            await provider.publishPost({
              platform,
              caption: captions[platform],
              imageUrl: selectedVariant.imageUrl,
              vehicleUrl,
            })
          } else {
            await provider.schedulePost({
              platform,
              caption: captions[platform],
              imageUrl: selectedVariant.imageUrl,
              vehicleUrl,
              scheduledFor: scheduleAt,
            })
          }
          setPublishStatus((prev) => ({ ...prev, [platform]: 'success' }))
        } catch {
          setPublishStatus((prev) => ({ ...prev, [platform]: 'error' }))
        }
      })
    )
    setPublishMode('done')
  }

  const steps = [
    { n: 1, label: 'Vehicle + image' },
    { n: 2, label: 'Image variants' },
    { n: 3, label: 'Captions + publish' },
  ]

  return (
    <div className="mx-auto max-w-[1160px] min-h-[680px]">
      <SectionHeader
        title="Social Studio"
        subtitle="Generate branded social posts from your vehicle listings."
        className="mb-5"
      />

      <div className="glass-surface !p-4 md:!p-5">
        {/* Stepper */}
        <div className="grid grid-cols-3 gap-2 mb-5">
          {steps.map((item) => {
            const active = step === item.n
            const complete = step > item.n
            return (
              <div
                key={item.n}
                className={`rounded-xl px-3 py-2.5 text-[13px] transition-colors ${
                  active
                    ? 'bg-primary/10 border border-primary/30 text-primary'
                    : complete
                    ? 'glass-surface-raised text-foreground'
                    : 'glass-surface-raised text-muted-foreground'
                }`}
              >
                <div className="inline-flex items-center gap-2">
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-medium ${
                      complete
                        ? 'bg-primary text-primary-foreground'
                        : active
                        ? 'border border-primary text-primary'
                        : 'border border-white/[0.12] text-muted-foreground'
                    }`}
                  >
                    {complete ? <Check className="w-3 h-3" /> : item.n}
                  </span>
                  <span className="truncate">{item.label}</span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Step 1: Vehicle + Image */}
        {step === 1 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="glass-surface-raised p-4 space-y-3">
              <h2 className="text-sm font-semibold text-foreground">1) Select vehicle</h2>
              <input
                value={vehicleQuery}
                onChange={(event) => setVehicleQuery(event.target.value)}
                placeholder="Search by year, make, model..."
                className="glass-input"
              />
              <div className="max-h-[320px] overflow-y-auto rounded-lg border border-white/[0.06]">
                {loadingVehicles ? (
                  <div className="p-3 text-xs text-muted-foreground">Loading vehicles...</div>
                ) : (
                  filteredVehicles.map((vehicle) => (
                    <button
                      key={vehicle.id}
                      type="button"
                      onClick={() => setSelectedVehicleId(vehicle.id)}
                      className={`w-full text-left px-3 py-2.5 border-b border-white/[0.04] last:border-b-0 transition-colors duration-100 ${
                        selectedVehicleId === vehicle.id ? 'bg-primary/8' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <p className="text-[13px] font-medium text-foreground">
                        {vehicle.year} {vehicle.make} {vehicle.model}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        €{vehicle.price.toLocaleString('en-IE')}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="glass-surface-raised p-4 space-y-3">
              <h2 className="text-sm font-semibold text-foreground">2) Upload base image</h2>
              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (!file) return
                  setOriginalImageUrl(URL.createObjectURL(file))
                }}
                className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-lg file:border file:border-white/[0.08] file:bg-white/[0.04] file:px-3 file:py-2 file:text-xs file:text-foreground file:cursor-pointer"
              />
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2 min-h-[220px] flex items-center justify-center overflow-hidden">
                {originalImageUrl ? (
                  <img
                    src={originalImageUrl}
                    alt="Uploaded preview"
                    className="max-h-[260px] w-auto object-contain rounded-lg"
                  />
                ) : (
                  <p className="text-xs text-muted-foreground">Select an image to continue</p>
                )}
              </div>
              <button
                disabled={!canGenerate || generating}
                onClick={generateAssets}
                className="w-full glass-btn glass-btn-primary h-10 text-[13px] disabled:opacity-40"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating assets...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate variants + captions
                  </>
                )}
              </button>
              {generationError ? (
                <p className="text-xs text-red-400">{generationError}</p>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Step 2: Variants */}
        {step === 2 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">Pick a variant</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={generateAssets}
                  disabled={generating}
                  className="glass-btn h-8 text-xs disabled:opacity-40"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Regenerate
                </button>
                <button
                  onClick={() => setStep(3)}
                  disabled={!selectedVariantId || generating}
                  className="glass-btn glass-btn-primary h-8 text-xs disabled:opacity-40"
                >
                  Continue
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(generating ? [1, 2, 3, 4] : variants).map((variant, index) => {
                if (typeof variant === 'number') {
                  return (
                    <div
                      key={variant}
                      className="h-[220px] rounded-xl border border-white/[0.06] bg-white/[0.03] animate-pulse"
                    />
                  )
                }
                const selected = selectedVariantId === variant.id
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`relative rounded-xl border overflow-hidden text-left transition-all duration-150 ${
                      selected
                        ? 'border-primary ring-2 ring-primary/20'
                        : 'border-white/[0.08] hover:border-white/[0.16]'
                    }`}
                  >
                    <div className={`relative h-[220px] ${variantOverlayClass(variant.id)}`}>
                      <img
                        src={variant.imageUrl}
                        alt={variant.label}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-3 bg-white/[0.02]">
                      <p className="text-[13px] font-medium text-foreground">{variant.label}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        ) : null}

        {/* Step 3: Captions + Publish */}
        {step === 3 ? (
          <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-3">
            {/* Selected variant preview */}
            <div className="space-y-3">
              <div className="glass-surface-raised p-3">
                <p className="text-xs font-semibold text-foreground mb-2">Selected variant</p>
                {selectedVariant ? (
                  <div
                    className={`relative rounded-xl overflow-hidden ${variantOverlayClass(
                      selectedVariant.id
                    )}`}
                  >
                    <img
                      src={selectedVariant.imageUrl}
                      alt={selectedVariant.label}
                      className="w-full h-[250px] object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-[250px] rounded-xl bg-white/[0.03]" />
                )}
                <p className="text-[11px] text-muted-foreground mt-2">
                  {selectedVariant?.label || 'No variant selected'}
                </p>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {variants.map((variant) => {
                  const selected = selectedVariantId === variant.id
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`rounded-lg border overflow-hidden transition-all duration-150 ${
                        selected
                          ? 'border-primary ring-1 ring-primary/30'
                          : 'border-white/[0.08]'
                      }`}
                    >
                      <img
                        src={variant.imageUrl}
                        alt={variant.label}
                        className="h-14 w-full object-cover"
                      />
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Captions + actions */}
            <div className="space-y-3">
              <CaptionsPanel
                captions={captions}
                onCaptionChange={(platform, text) =>
                  setCaptions((prev) => ({ ...prev, [platform]: text }))
                }
                vehicleUrl={vehicleUrl}
              />

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={regenerateCaptions}
                  disabled={generating}
                  className="glass-btn h-8 text-xs disabled:opacity-40"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Regenerate captions
                </button>
                <button
                  onClick={() => runPublish('publish')}
                  disabled={publishMode === 'publishing' || !selectedVariant}
                  className="glass-btn glass-btn-primary h-8 text-xs disabled:opacity-40"
                >
                  <Send className="w-3.5 h-3.5" />
                  Publish now
                </button>
                <button
                  onClick={() => setScheduleOpen((v) => !v)}
                  className="glass-btn h-8 text-xs"
                >
                  <CalendarClock className="w-3.5 h-3.5" />
                  Schedule
                </button>
              </div>

              {scheduleOpen ? (
                <div className="glass-surface-raised p-3">
                  <label className="text-xs text-foreground block mb-2">Schedule time</label>
                  <input
                    type="datetime-local"
                    value={scheduleAt}
                    onChange={(event) => setScheduleAt(event.target.value)}
                    className="glass-input h-9 text-xs"
                  />
                  <div className="mt-3">
                    <button
                      onClick={() => runPublish('schedule')}
                      disabled={!scheduleAt || publishMode === 'scheduling' || !selectedVariant}
                      className="glass-btn glass-btn-primary h-8 text-xs disabled:opacity-40"
                    >
                      Confirm schedule
                    </button>
                  </div>
                </div>
              ) : null}

              {publishMode !== 'idle' ? (
                <div className="glass-surface-raised p-3">
                  <p className="text-xs font-medium text-foreground mb-2">
                    {publishMode === 'done'
                      ? 'Completed'
                      : publishMode === 'publishing'
                      ? 'Publishing...'
                      : 'Scheduling...'}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {PLATFORMS.map((platform) => (
                      <div
                        key={platform}
                        className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-1.5"
                      >
                        <span className="uppercase text-[10px] font-medium text-muted-foreground">
                          {platform}
                        </span>
                        <GlassBadge
                          variant={
                            publishStatus[platform] === 'success'
                              ? 'success'
                              : publishStatus[platform] === 'error'
                              ? 'danger'
                              : publishStatus[platform] === 'sending'
                              ? 'accent'
                              : 'neutral'
                          }
                        >
                          {publishStatus[platform]}
                        </GlassBadge>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
