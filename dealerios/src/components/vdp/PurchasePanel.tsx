'use client'

import Link from 'next/link'
import { Calculator } from 'lucide-react'
import { formatEUR } from '@/lib/format'
import KeyFactsGrid from '@/components/vdp/KeyFactsGrid'
import InstantEnquiry from '@/components/vdp/InstantEnquiry'

interface FactItem {
  label: string
  value: string
}

interface PurchasePanelProps {
  vehicleId: string
  vehicleLabel: string
  registration?: string
  price: number
  monthlyEstimate: number
  phone: string
  whatsapp: string
  facts: FactItem[]
}

export default function PurchasePanel({
  vehicleId,
  vehicleLabel,
  registration,
  price,
  monthlyEstimate,
  phone,
  whatsapp,
  facts,
}: PurchasePanelProps) {
  return (
    <aside className="sticky top-24 space-y-4">
      <div className="rounded-2xl border border-border bg-card/80 p-5">
        <p className="text-3xl font-semibold tracking-tight text-foreground">{formatEUR(price)}</p>
        <Link
          href={`/finance-calculator?price=${price}`}
          className="inline-flex items-center gap-1.5 mt-1 text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          <Calculator className="w-4 h-4" />
          Est. {formatEUR(monthlyEstimate)}/month
        </Link>

        <div className="mt-4">
          <InstantEnquiry
            variant="desktop"
            vehicleId={vehicleId}
            vehicleLabel={vehicleLabel}
            registration={registration}
            phoneNumber={phone}
            whatsappNumber={whatsapp}
          />
        </div>

        <div className="mt-4">
          <KeyFactsGrid facts={facts} />
        </div>
      </div>
    </aside>
  )
}
