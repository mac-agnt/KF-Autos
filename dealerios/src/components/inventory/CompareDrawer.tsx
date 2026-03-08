'use client'

import Link from 'next/link'
import { X } from 'lucide-react'
import type { Vehicle } from '@/data/inventory'

interface CompareDrawerProps {
  open: boolean
  vehicles: Vehicle[]
  monthlyById: Record<string, number>
  onClose: () => void
  onRemove: (id: string) => void
  onClear: () => void
}

function formatPrice(value: number) {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function CompareDrawer({
  open,
  vehicles,
  monthlyById,
  onClose,
  onRemove,
  onClear,
}: CompareDrawerProps) {
  if (!open || vehicles.length < 2) return null

  return (
    <div className="fixed z-40 inset-x-3 bottom-[84px] md:inset-x-auto md:right-6 md:bottom-6 md:w-[760px]">
      <div className="rounded-2xl border border-border bg-card/96 backdrop-blur-xl shadow-[0_22px_50px_-26px_hsl(0_0%_0%/0.9)]">
        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">Compare vehicles ({vehicles.length}/3)</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClear}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Clear all
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-md inline-flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
              aria-label="Close compare drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 overflow-x-auto no-scrollbar">
          <div
            className="grid gap-3"
            style={{ gridTemplateColumns: `repeat(${vehicles.length}, minmax(220px, 1fr))` }}
          >
            {vehicles.map((vehicle) => (
              <div key={vehicle.id} className="rounded-xl border border-border bg-background/55 p-3">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h3 className="text-sm font-semibold text-foreground leading-tight">
                    {vehicle.year} {vehicle.make} {vehicle.model}
                  </h3>
                  <button
                    type="button"
                    onClick={() => onRemove(vehicle.id)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                    aria-label="Remove vehicle from compare"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1 text-xs mb-4">
                  <p className="text-foreground font-semibold">{formatPrice(vehicle.price)}</p>
                  <p className="text-muted-foreground">From {formatPrice(monthlyById[vehicle.id] || 0)}/mo</p>
                  <p className="text-muted-foreground">{vehicle.mileage.toLocaleString('en-IE')} km</p>
                  <p className="text-muted-foreground">{vehicle.fuel} · {vehicle.transmission}</p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={`/vehicles/${vehicle.id}`}
                    className="inline-flex items-center justify-center rounded-lg h-9 text-xs font-medium bg-primary text-primary-foreground hover:opacity-95 transition-opacity"
                  >
                    View
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center rounded-lg h-9 text-xs font-medium border border-border text-foreground hover:bg-muted/60 transition-colors"
                  >
                    Enquire
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
