'use client'

import { FormEvent, useMemo, useRef, useState } from 'react'
import { MessageCircle, Phone, Send } from 'lucide-react'
import BottomSheet from '@/components/ui/BottomSheet'
import FinanceMiniCalc from '@/components/vdp/FinanceMiniCalc'
import TrustStack from '@/components/vdp/TrustStack'
import VehicleFilePanel from '@/components/vdp/VehicleFilePanel'

interface SpecsRow {
  label: string
  value: string
}

interface MoreInfoPreviewProps {
  vehicle: {
    id: string
    reg?: string
    title: string
    year: number
    make: string
    model: string
    price: number
    fuel?: string
    warranty?: string
    description?: string
    features: string[]
    proofPack?: {
      historyCheck?: { status: 'completed' | 'pending' | 'na'; notes?: string[] }
      inspection?: { status: 'completed' | 'pending'; checklist?: { label: string; ok: boolean }[] }
      warranty?: { status: 'included' | 'optional' | 'none'; summary?: string; termsUrl?: string }
      serviceHistory?: { status: 'full' | 'partial' | 'unknown'; highlights?: string[] }
    }
  }
  specsRows: SpecsRow[]
  whatsappNumber?: string
  phoneNumber?: string
  showTradeIn: boolean
}

type TabKey = 'finance' | 'features' | 'specs' | 'vehicle_file'

function digitsOnly(value: string) {
  return value.replace(/\D/g, '')
}

function phoneLooksValid(phone: string) {
  return phone.replace(/\D/g, '').length >= 7
}

export default function MoreInfoPreview({
  vehicle,
  specsRows,
  whatsappNumber,
  phoneNumber,
  showTradeIn,
}: MoreInfoPreviewProps) {
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [step, setStep] = useState<'form' | 'details'>('form')
  const [activeTab, setActiveTab] = useState<TabKey>('finance')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const phoneRef = useRef<HTMLInputElement>(null)

  const waNumber = useMemo(() => digitsOnly(whatsappNumber || ''), [whatsappNumber])
  const whatsappHref = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(`Hi, can you share more details for ${vehicle.title}${vehicle.reg ? ` (${vehicle.reg})` : ''}?`)}`
    : null

  async function submitLead(payload: { name?: string; phone: string }) {
    const response = await fetch('/api/vdp-leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        vehicleSlug: vehicle.id,
        reg: vehicle.reg,
        vehicleTitle: vehicle.title,
        year: vehicle.year,
        make: vehicle.make,
        model: vehicle.model,
        pageUrl: typeof window !== 'undefined' ? window.location.href : '',
        timestamp: new Date().toISOString(),
        source: 'vdp_more_info_popup',
      }),
    })
    if (!response.ok) {
      const parsed = (await response.json().catch(() => null)) as { error?: string } | null
      throw new Error(parsed?.error || 'Unable to continue')
    }
  }

  function openPopup() {
    setError(null)
    setStep('form')
    setIsSheetOpen(true)
    window.setTimeout(() => phoneRef.current?.focus(), 90)
  }

  async function onContinue(event: FormEvent) {
    event.preventDefault()
    setError(null)
    if (!phone.trim()) {
      setError('Phone is required.')
      return
    }
    if (!phoneLooksValid(phone)) {
      setError('Enter a valid mobile number.')
      return
    }

    setLoading(true)
    try {
      await submitLead({ name: name.trim() || undefined, phone: phone.trim() })
      setStep('details')
      setActiveTab('finance')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to continue')
    } finally {
      setLoading(false)
    }
  }

  function renderDetailsTab() {
    if (activeTab === 'finance') {
      return (
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-card/65 p-4">
            <h3 className="text-base font-semibold text-foreground mb-2">Finance estimate</h3>
            <FinanceMiniCalc price={vehicle.price} />
          </div>
          {showTradeIn ? (
            <div className="rounded-xl border border-border bg-card/65 p-4">
              <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">Value your trade</p>
              <p className="text-base font-semibold text-foreground mt-1">Get your estimate in seconds</p>
              <p className="text-sm text-muted-foreground mt-1">
                Share your registration and mileage, we follow up with a tighter valuation.
              </p>
            </div>
          ) : null}
          <div className="rounded-xl border border-border bg-card/65 p-4">
            <h3 className="text-base font-semibold text-foreground mb-2">Why buyers choose us</h3>
            <TrustStack showWarranty={Boolean(vehicle.warranty)} />
          </div>
        </div>
      )
    }

    if (activeTab === 'features') {
      return (
        <div className="rounded-xl border border-border bg-card/65 p-4">
          <h3 className="text-base font-semibold text-foreground mb-2">Features</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {vehicle.features.map((feature) => (
              <div key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>
      )
    }

    if (activeTab === 'specs') {
      return (
        <div className="rounded-xl border border-border bg-card/65 overflow-hidden">
          <div className="px-4 py-3 border-b border-border">
            <h3 className="text-base font-semibold text-foreground">Specifications</h3>
          </div>
          <table className="w-full">
            <tbody className="divide-y divide-border">
              {specsRows.map((row) => (
                <tr key={row.label}>
                  <td className="px-4 py-2.5 text-sm text-muted-foreground">{row.label}</td>
                  <td className="px-4 py-2.5 text-sm font-medium text-foreground text-right">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    }

    return (
      <VehicleFilePanel
        vehicleId={vehicle.id}
        vehicleLabel={vehicle.title}
        registration={vehicle.reg}
        whatsappNumber={whatsappNumber}
        warranty={vehicle.warranty}
        fuel={vehicle.fuel}
        description={vehicle.description}
        vehicleFileData={vehicle.proofPack}
        showActionRow={false}
        sectionId="vehicle-file-popup"
      />
    )
  }

  return (
    <section className="py-8 md:py-10 border-t border-border">
      <div className="container mx-auto px-4">
        <div className="max-w-[980px]">
          <div className="relative rounded-2xl border border-border bg-card/60 overflow-hidden">
            <div className="pointer-events-none p-5 space-y-4 blur-[4px] opacity-50 select-none">
              <div className="rounded-xl border border-border bg-background/50 p-4 h-24" />
              <div className="rounded-xl border border-border bg-background/50 p-4 h-24" />
              <div className="rounded-xl border border-border bg-background/50 p-4 h-24" />
            </div>
            <div className="absolute inset-x-0 bottom-0 h-[200px] bg-gradient-to-t from-background via-background/90 to-transparent backdrop-blur-md" />
            <div className="absolute inset-x-0 bottom-5 flex justify-center">
              <button
                type="button"
                onClick={openPopup}
                className="h-10 rounded-full border border-border bg-card/85 px-4 text-xs font-semibold text-foreground hover:border-foreground/25"
              >
                See more info
              </button>
            </div>
          </div>
        </div>
      </div>

      <BottomSheet
        open={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        title={step === 'form' ? 'See more info' : 'Vehicle details'}
        footer={
          step === 'form' ? (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIsSheetOpen(false)}
                className="h-11 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted/35"
              >
                Not now
              </button>
              <button
                type="submit"
                form={`more-info-form-${vehicle.id}`}
                className="h-11 rounded-xl bg-primary text-primary-foreground text-sm font-semibold tracking-[0.08em] uppercase disabled:opacity-60"
                disabled={loading || !phone.trim()}
              >
                {loading ? 'Saving...' : 'Continue'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              <a
                href={`tel:${phoneNumber || ''}`}
                className="h-11 rounded-xl border border-border text-xs font-medium text-foreground inline-flex items-center justify-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" />
                Call
              </a>
              {whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="h-11 rounded-xl border border-border text-xs font-medium text-foreground inline-flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
              ) : (
                <span className="h-11 rounded-xl border border-border text-xs font-medium text-muted-foreground inline-flex items-center justify-center">
                  WhatsApp
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  setIsSheetOpen(false)
                  window.dispatchEvent(new CustomEvent('instant-enquiry-open', { detail: { vehicleId: vehicle.id } }))
                }}
                className="h-11 rounded-xl bg-primary text-primary-foreground text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                Enquiry
              </button>
            </div>
          )
        }
      >
        {step === 'form' ? (
          <form id={`more-info-form-${vehicle.id}`} onSubmit={onContinue} className="space-y-3">
            <div>
              <label htmlFor={`more-info-name-${vehicle.id}`} className="text-sm font-medium text-foreground">
                Name
              </label>
              <input
                id={`more-info-name-${vehicle.id}`}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name (optional)"
                className="mt-1 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring/60"
              />
            </div>
            <div>
              <label htmlFor={`more-info-phone-${vehicle.id}`} className="text-sm font-medium text-foreground">
                Phone
              </label>
              <input
                ref={phoneRef}
                id={`more-info-phone-${vehicle.id}`}
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+353..."
                required
                className="mt-1 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring/60"
              />
            </div>
            {error ? <p className="text-xs text-destructive">{error}</p> : null}
            <p className="text-xs text-muted-foreground">
              By continuing, you agree we may contact you about this vehicle.
            </p>
          </form>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'finance', label: 'Finance' },
                { key: 'features', label: 'Features' },
                { key: 'specs', label: 'Specifications' },
                { key: 'vehicle_file', label: 'Vehicle file' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key as TabKey)}
                  className={`h-9 rounded-full border px-3 text-xs font-medium ${
                    activeTab === tab.key
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border text-foreground hover:border-foreground/25'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {renderDetailsTab()}
          </div>
        )}
      </BottomSheet>
    </section>
  )
}
