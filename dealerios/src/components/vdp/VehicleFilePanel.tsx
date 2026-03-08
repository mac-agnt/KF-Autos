'use client'

import Link from 'next/link'
import { CheckCircle2, Clock3, AlertCircle, MessageCircle, Send, Shield } from 'lucide-react'

type HistoryStatus = 'completed' | 'pending' | 'na'
type InspectionStatus = 'completed' | 'pending'
type WarrantyStatus = 'included' | 'optional' | 'none'
type ServiceStatus = 'full' | 'partial' | 'unknown'

type VehicleFileData = {
  historyCheck?: { status: HistoryStatus; notes?: string[] }
  inspection?: { status: InspectionStatus; checklist?: { label: string; ok: boolean }[] }
  warranty?: { status: WarrantyStatus; summary?: string; termsUrl?: string }
  serviceHistory?: { status: ServiceStatus; highlights?: string[] }
}

interface VehicleFilePanelProps {
  vehicleId: string
  vehicleLabel: string
  registration?: string
  whatsappNumber?: string
  warranty?: string
  fuel?: string
  description?: string
  vehicleFileData?: VehicleFileData
  showActionRow?: boolean
  sectionId?: string
}

function digitsOnly(value: string) {
  return value.replace(/\D/g, '')
}

function statusChipTone(value: string) {
  if (value === 'completed' || value === 'included' || value === 'full') return 'success'
  if (value === 'pending' || value === 'optional' || value === 'partial') return 'pending'
  return 'neutral'
}

function toneClasses(tone: ReturnType<typeof statusChipTone>) {
  if (tone === 'success') return 'border-success/40 bg-success/10 text-success'
  if (tone === 'pending') return 'border-primary/35 bg-primary/10 text-primary'
  return 'border-border bg-background/60 text-muted-foreground'
}

function inferServiceStatus(description?: string): { status: ServiceStatus; highlights: string[] } {
  const text = (description || '').toLowerCase()
  const highlights: string[] = []
  if (text.includes('full service history')) highlights.push('Full service history')
  if (text.includes('main dealer')) highlights.push('Main dealer stamps')
  if (text.includes('recent service') || text.includes('serviced')) highlights.push('Recently serviced')
  if (highlights.length >= 2) return { status: 'full', highlights }
  if (highlights.length === 1) return { status: 'partial', highlights }
  return { status: 'unknown', highlights: ['Not confirmed — ask for details'] }
}

export default function VehicleFilePanel({
  vehicleId,
  vehicleLabel,
  registration,
  whatsappNumber,
  warranty,
  fuel,
  description,
  vehicleFileData,
  showActionRow = true,
  sectionId = 'vehicle-file',
}: VehicleFilePanelProps) {
  const inferredService = inferServiceStatus(description)
  const defaultChecklist = [
    'Tyres',
    'Brakes',
    'Lights',
    'Fluids',
    'Suspension',
    'Diagnostics scan',
    'Road test',
    'Interior',
    'Exterior',
    ...(fuel === 'Electric' || fuel === 'Plug-in Hybrid' ? ['Battery health check'] : []),
  ]

  const history = vehicleFileData?.historyCheck || {
    status: 'pending' as HistoryStatus,
    notes: ['Finance marker check', 'Theft marker check', 'Write-off marker check'],
  }

  const inspection = vehicleFileData?.inspection || {
    status: 'pending' as InspectionStatus,
    checklist: defaultChecklist.map((label) => ({ label, ok: true })),
  }

  const warrantyResolved = vehicleFileData?.warranty || {
    status: warranty ? ('included' as WarrantyStatus) : ('optional' as WarrantyStatus),
    summary: warranty || 'Warranty options available',
    termsUrl: '/warranty-terms',
  }

  const service = vehicleFileData?.serviceHistory || {
    status: inferredService.status,
    highlights: inferredService.highlights,
  }

  const waNumber = digitsOnly(whatsappNumber || '')
  const whatsappHref = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(`Hi, can you confirm Vehicle File details for ${vehicleLabel}${registration ? ` (${registration})` : ''}?`)}`
    : null

  return (
    <section id={sectionId} className="rounded-2xl border border-border bg-card/75 shadow-[inset_0_1px_0_hsl(var(--foreground)/0.06),0_16px_38px_-30px_hsl(0_0%_0%/0.9)] overflow-hidden">
      <div className="p-4 md:p-5">
        <p className="text-base md:text-lg font-semibold tracking-tight text-foreground">Vehicle File</p>
        <p className="text-xs md:text-sm text-muted-foreground mt-0.5">History, inspection, warranty, and service highlights.</p>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <span className={`inline-flex items-center rounded-lg border px-2.5 py-1.5 text-[11px] ${toneClasses(statusChipTone(history.status))}`}>History check: {history.status === 'completed' ? 'Completed' : history.status === 'pending' ? 'Pending' : 'Not available'}</span>
          <span className={`inline-flex items-center rounded-lg border px-2.5 py-1.5 text-[11px] ${toneClasses(statusChipTone(inspection.status))}`}>Inspection: {inspection.status === 'completed' ? 'Completed' : 'Pending'}</span>
          <span className={`inline-flex items-center rounded-lg border px-2.5 py-1.5 text-[11px] ${toneClasses(statusChipTone(warrantyResolved.status))}`}>Warranty: {warrantyResolved.status === 'included' ? 'Included' : warrantyResolved.status === 'optional' ? 'Options available' : 'Not included'}</span>
          <span className={`inline-flex items-center rounded-lg border px-2.5 py-1.5 text-[11px] ${toneClasses(statusChipTone(service.status))}`}>Service history: {service.status === 'full' ? 'Full' : service.status === 'partial' ? 'Partial' : 'Not confirmed'}</span>
        </div>
      </div>

      <div className="px-4 md:px-5 pb-4 md:pb-5 space-y-3.5">
        <div className="rounded-xl border border-border bg-background/45 p-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-foreground">History check</p>
            <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] ${toneClasses(statusChipTone(history.status))}`}>
              {history.status === 'completed' ? <CheckCircle2 className="w-3 h-3" /> : history.status === 'pending' ? <Clock3 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
              {history.status === 'completed' ? 'Completed' : history.status === 'pending' ? 'Pending' : 'Not available'}
            </span>
          </div>
          <ul className="space-y-1">
            {(history.notes || []).slice(0, 3).map((note) => (
              <li key={note} className="text-xs text-muted-foreground flex items-center gap-2">
                <CheckCircle2 className="w-3 h-3 text-primary" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-border bg-background/45 p-3">
          <p className="text-sm font-semibold text-foreground mb-2">Inspection checklist</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {(inspection.checklist || []).slice(0, 12).map((item) => (
              <p key={item.label} className="text-xs text-muted-foreground inline-flex items-center gap-2">
                <CheckCircle2 className={`w-3 h-3 ${item.ok ? 'text-primary' : 'text-muted-foreground'}`} />
                {item.label}
              </p>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-background/45 p-3">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-foreground mb-1">
            <Shield className="w-4 h-4 text-primary" />
            Warranty
          </div>
          <p className="text-xs text-muted-foreground">{warrantyResolved.summary || 'Warranty options available'}</p>
          <p className="text-[11px] text-muted-foreground mt-1">Wear and tear excluded</p>
          <Link href={warrantyResolved.termsUrl || '/warranty-terms'} className="mt-2 inline-flex text-xs text-primary hover:text-primary/85">
            View warranty terms
          </Link>
        </div>

        <div className="rounded-xl border border-border bg-background/45 p-3">
          <p className="text-sm font-semibold text-foreground mb-2">Service history</p>
          <ul className="space-y-1">
            {(service.highlights || []).slice(0, 3).map((highlight) => (
              <li key={highlight} className="text-xs text-muted-foreground inline-flex items-center gap-2">
                <CheckCircle2 className="w-3 h-3 text-primary" />
                {highlight}
              </li>
            ))}
          </ul>
        </div>

        {showActionRow ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="h-10 rounded-lg border border-border inline-flex items-center justify-center gap-2 text-xs font-medium text-foreground hover:bg-muted/40"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp about this car
              </a>
            ) : null}
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('instant-enquiry-open', { detail: { vehicleId } }))}
              className="h-10 rounded-lg bg-primary text-primary-foreground inline-flex items-center justify-center gap-2 text-xs font-semibold"
            >
              <Send className="w-3.5 h-3.5" />
              15-sec enquiry
            </button>
          </div>
        ) : null}
      </div>
    </section>
  )
}
