'use client'

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { ChevronDown, MessageCircle, Phone, Send } from 'lucide-react'
import FinanceMiniCalc from '@/components/vdp/FinanceMiniCalc'
import TrustStack from '@/components/vdp/TrustStack'
import VehicleFilePanel from '@/components/vdp/VehicleFilePanel'
import { formatEUR } from '@/lib/format'

/* ── Types ── */

interface SpecsRow {
  label: string
  value: string
}

interface GetAccessGateProps {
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
  monthlyEstimate: number
  whatsappNumber?: string
  phoneNumber?: string
  showTradeIn: boolean
}

/* ── Helpers ── */

function phoneLooksValid(phone: string) {
  return phone.replace(/\D/g, '').length >= 7
}

/* ── Component ── */

export default function GetAccessGate({
  vehicle,
  specsRows,
  monthlyEstimate,
  whatsappNumber,
  phoneNumber,
  showTradeIn,
}: GetAccessGateProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const nameInputRef = useRef<HTMLInputElement>(null)
  const sectionRef = useRef<HTMLDivElement>(null)

  const waDigits = useMemo(() => (whatsappNumber || '').replace(/\D/g, ''), [whatsappNumber])
  const whatsappHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(`Hi, can you share more details for ${vehicle.title}${vehicle.reg ? ` (${vehicle.reg})` : ''}?`)}`
    : null

  /* Focus the first field when form is shown */
  useEffect(() => {
    if (isExpanded && !isUnlocked && showForm) {
      const timer = setTimeout(() => nameInputRef.current?.focus(), 170)
      return () => clearTimeout(timer)
    }
  }, [isExpanded, isUnlocked, showForm])

  /* ── Primary flow trigger ── */
  const openDetailsFlow = useCallback(() => {
    setIsExpanded(true)
    if (!isUnlocked) {
      setError(null)
      setShowForm(true)
    }
  }, [])

  /* ── Lead submission ── */
  async function submitLead(payload: { name?: string; phone: string }) {
    const res = await fetch('/api/vdp-leads', {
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
        source: 'vdp_get_access',
      }),
    })
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { error?: string } | null
      throw new Error(body?.error || 'Unable to continue')
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    const trimmedPhone = phone.trim()
    if (!trimmedPhone) {
      setError('Phone number is required.')
      return
    }
    if (!phoneLooksValid(trimmedPhone)) {
      setError('Enter a valid mobile number.')
      return
    }
    setLoading(true)
    try {
      await submitLead({ name: name.trim() || undefined, phone: trimmedPhone })
      setIsUnlocked(true)
      setShowForm(false)
      sectionRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to continue')
    } finally {
      setLoading(false)
    }
  }

  /* ── Render ── */

  return (
    <section ref={sectionRef} className="border-t border-border">
      <div className="container mx-auto px-4 py-6 md:py-8">
        <div className="max-w-[980px]">
          {/* ── Header row: title + CTA ── */}
          <div className="flex items-center justify-between gap-4 mb-0">
            <div>
              <h2 className="text-lg md:text-xl font-semibold tracking-tight text-foreground">
                Full vehicle details
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Finance, features, specifications, and vehicle file.
              </p>
            </div>
            <button
              type="button"
              onClick={openDetailsFlow}
              className="shrink-0 h-10 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground inline-flex items-center gap-2 hover:bg-muted/40 transition-colors"
            >
              More details
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          {/* ── Expandable panel ── */}
          <div
            className={`transition-all duration-200 ease-out overflow-hidden ${
              isExpanded ? 'max-h-[6000px] opacity-100 mt-5' : 'max-h-0 opacity-0 mt-0'
            }`}
          >
            {/* Relative container for the information wall overlay */}
            <div className="relative rounded-2xl border border-border bg-card/50">
              <div className="p-4 md:p-6 space-y-5">
                {/* 1. Finance estimate */}
                <div className="space-y-2.5">
                  <div>
                    <h3 className="text-base md:text-lg font-semibold tracking-tight text-foreground">Finance estimate</h3>
                    <p className="text-sm text-muted-foreground">From {formatEUR(monthlyEstimate)}/mo estimate only.</p>
                  </div>
                  <div
                    className={`transition-all duration-200 ${
                      isUnlocked ? '' : 'blur-[6px] md:blur-[7px] opacity-60 pointer-events-none select-none'
                    }`}
                  >
                    <FinanceMiniCalc price={vehicle.price} />
                  </div>
                </div>

                <hr className="border-border" />

                {/* 2. Trade-in estimate */}
                <div className="space-y-2.5">
                  <div>
                    <h3 className="text-base md:text-lg font-semibold tracking-tight text-foreground">Trade-in estimate</h3>
                    <p className="text-sm text-muted-foreground">Get a valuation in under a minute.</p>
                  </div>
                  <div
                    className={`rounded-xl border border-border bg-card/65 p-4 md:p-5 transition-all duration-200 ${
                      isUnlocked ? '' : 'blur-[6px] md:blur-[7px] opacity-60 pointer-events-none select-none'
                    }`}
                  >
                    <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">Value your trade</p>
                    <p className="text-base font-semibold text-foreground mt-1">Get your estimate in seconds</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Share your registration and mileage. We follow up with a tighter valuation.
                    </p>
                    {showTradeIn ? (
                      <Link href="/sell-your-car" className="mt-3 inline-flex text-sm text-primary hover:text-primary/85 font-medium">
                        Start valuation →
                      </Link>
                    ) : (
                      <p className="mt-3 text-sm text-muted-foreground">Not available right now.</p>
                    )}
                  </div>
                </div>

                <hr className="border-border" />

                {/* 3. Why buyers choose us */}
                <div className="space-y-2.5">
                  <div>
                    <h3 className="text-base md:text-lg font-semibold tracking-tight text-foreground">Why buyers choose us</h3>
                    <p className="text-sm text-muted-foreground">History check, warranty, inspection, returns policy.</p>
                  </div>
                  <div
                    className={`transition-all duration-200 ${
                      isUnlocked ? '' : 'blur-[6px] md:blur-[7px] opacity-60 pointer-events-none select-none'
                    }`}
                  >
                    <TrustStack showWarranty={Boolean(vehicle.warranty)} />
                  </div>
                </div>

                <hr className="border-border" />

                {/* 4. Features */}
                <div className="space-y-2.5">
                  <div>
                    <h3 className="text-base md:text-lg font-semibold tracking-tight text-foreground">Features</h3>
                    <p className="text-sm text-muted-foreground">Key equipment and cabin technology.</p>
                  </div>
                  <div
                    className={`rounded-xl border border-border bg-card/65 p-4 md:p-5 transition-all duration-200 ${
                      isUnlocked ? '' : 'blur-[6px] md:blur-[7px] opacity-60 pointer-events-none select-none'
                    }`}
                  >
                    {vehicle.features.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {vehicle.features.map((f) => (
                          <div key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                            <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                            <span>{f}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Not provided.</p>
                    )}
                  </div>
                </div>

                <hr className="border-border" />

                {/* 5. Specifications */}
                <div className="space-y-2.5">
                  <div>
                    <h3 className="text-base md:text-lg font-semibold tracking-tight text-foreground">Specifications</h3>
                    <p className="text-sm text-muted-foreground">Technical and registration details.</p>
                  </div>
                  <div
                    className={`rounded-xl border border-border bg-card/65 overflow-hidden transition-all duration-200 ${
                      isUnlocked ? '' : 'blur-[6px] md:blur-[7px] opacity-60 pointer-events-none select-none'
                    }`}
                  >
                    {specsRows.length > 0 ? (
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
                    ) : (
                      <div className="px-4 py-3">
                        <p className="text-sm text-muted-foreground">Not provided.</p>
                      </div>
                    )}
                  </div>
                </div>

                <hr className="border-border" />

                {/* 6. Vehicle file */}
                <div className="space-y-2.5">
                  <div>
                    <h3 className="text-base md:text-lg font-semibold tracking-tight text-foreground">Vehicle file</h3>
                    <p className="text-sm text-muted-foreground">History, inspection, warranty, and service highlights.</p>
                  </div>
                  <div
                    className={`transition-all duration-200 ${
                      isUnlocked ? '' : 'blur-[6px] md:blur-[7px] opacity-60 pointer-events-none select-none'
                    }`}
                  >
                    <VehicleFilePanel
                      vehicleId={vehicle.id}
                      vehicleLabel={vehicle.title}
                      registration={vehicle.reg}
                      whatsappNumber={whatsappNumber}
                      warranty={vehicle.warranty}
                      fuel={vehicle.fuel}
                      description={vehicle.description}
                      vehicleFileData={vehicle.proofPack}
                      showActionRow={isUnlocked}
                      sectionId="vf-gated"
                    />
                  </div>
                </div>
              </div>

              {/* ── Information wall overlay (shown when locked) ── */}
              {!isUnlocked && (
                <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-background/45 md:bg-background/50 backdrop-blur-[2px] md:backdrop-blur-sm transition-opacity duration-200 ease-out p-4">
                  <div className="w-full max-w-[420px]">
                    {showForm ? (
                      <div className="rounded-xl border border-border bg-card/95 p-4 md:p-5">
                        <form onSubmit={onSubmit} className="space-y-3">
                          <div>
                            <label htmlFor="ga-name" className="sr-only">
                              Name
                            </label>
                            <input
                              ref={nameInputRef}
                              id="ga-name"
                              type="text"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="Name (optional)"
                              autoComplete="name"
                              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-2 focus:ring-ring/60"
                            />
                          </div>
                          <div>
                            <label htmlFor="ga-phone" className="sr-only">
                              Phone
                            </label>
                            <input
                              id="ga-phone"
                              type="tel"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              placeholder="Phone number *"
                              required
                              autoComplete="tel"
                              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-2 focus:ring-ring/60"
                            />
                          </div>
                          <button
                            type="submit"
                            disabled={loading || !phone.trim()}
                            className="w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-60 transition-opacity"
                          >
                            {loading ? 'Unlocking...' : 'View full details'}
                          </button>
                          {error ? <p className="text-xs text-destructive">{error}</p> : null}
                        </form>
                      </div>
                    ) : null}
                  </div>
                </div>
              )}
            </div>

            {/* ── Action row (visible only when unlocked) ── */}
            {isUnlocked && (
              <div className="mt-4 grid grid-cols-3 gap-2">
                <a
                  href={`tel:${phoneNumber || ''}`}
                  className="h-10 rounded-xl border border-border text-xs font-medium text-foreground inline-flex items-center justify-center gap-1.5 hover:bg-muted/30 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call
                </a>
                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="h-10 rounded-xl border border-border text-xs font-medium text-foreground inline-flex items-center justify-center gap-1.5 hover:bg-muted/30 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                ) : (
                  <span className="h-10 rounded-xl border border-border text-xs text-muted-foreground inline-flex items-center justify-center">
                    WhatsApp
                  </span>
                )}
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent('instant-enquiry-open', { detail: { vehicleId: vehicle.id } })
                    )
                  }
                  className="h-10 rounded-xl bg-primary text-primary-foreground text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Enquiry
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
