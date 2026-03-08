'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Heart, Scale, Check, Calculator } from 'lucide-react'
import type { Vehicle } from '@/data/inventory'
import { Button } from '@/components/ui/button'
import { getPrimaryImage } from '@/lib/vehicle-images'

interface VehicleCardProps {
  vehicle: Vehicle
  monthlyEstimate: number
  isSaved: boolean
  isCompared: boolean
  compareDisabled: boolean
  onToggleSave: (id: string) => void
  onToggleCompare: (id: string) => void
}

function formatPrice(value: number) {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function VehicleCard({
  vehicle,
  monthlyEstimate,
  isSaved,
  isCompared,
  compareDisabled,
  onToggleSave,
  onToggleCompare,
}: VehicleCardProps) {
  const router = useRouter()
  const primaryImage = getPrimaryImage(vehicle)
  const vehicleHref = `/vehicles/${vehicle.id}`

  function shouldIgnoreCardClick(target: EventTarget | null) {
    if (!(target instanceof HTMLElement)) return false
    return Boolean(target.closest('a,button,input,select,textarea,label,[role="button"]'))
  }

  return (
    <article
      role="link"
      tabIndex={0}
      aria-label={`View ${vehicle.year} ${vehicle.make} ${vehicle.model}`}
      onClick={(event) => {
        if (shouldIgnoreCardClick(event.target)) return
        router.push(vehicleHref)
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        if (shouldIgnoreCardClick(event.target)) return
        event.preventDefault()
        router.push(vehicleHref)
      }}
      className="group cursor-pointer rounded-2xl border border-border bg-card/70 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/20"
    >
      <div className="relative">
        <Link href={vehicleHref} className="block relative aspect-[4/3] overflow-hidden">
          <Image
            src={primaryImage}
            alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </Link>
        <button
          type="button"
          onClick={() => onToggleSave(vehicle.id)}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full border backdrop-blur-sm inline-flex items-center justify-center transition-colors ${
            isSaved
              ? 'bg-primary text-primary-foreground border-primary'
              : 'bg-background/75 text-foreground border-border hover:border-foreground/25'
          }`}
          aria-label={isSaved ? 'Remove from saved cars' : 'Save car'}
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-4">
        <p className="text-2xl font-semibold tracking-tight text-foreground">{formatPrice(vehicle.price)}</p>
        <p className="text-sm text-muted-foreground mt-0.5">
          From {formatPrice(monthlyEstimate)}/mo <span className="text-[11px]">(Estimate only)</span>
        </p>

        <Link href={vehicleHref} className="block mt-3">
          <h3 className="text-sm font-semibold text-foreground leading-tight">
            {vehicle.year} {vehicle.make} {vehicle.model}
          </h3>
        </Link>

        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <span>{vehicle.mileage.toLocaleString('en-IE')} km</span>
          <span className="w-1 h-1 rounded-full bg-border" />
          <span>{vehicle.fuel}</span>
          <span className="w-1 h-1 rounded-full bg-border" />
          <span>{vehicle.transmission}</span>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleCompare(vehicle.id)}
            disabled={compareDisabled}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 h-9 text-xs font-medium transition-colors ${
              isCompared
                ? 'border-primary text-primary bg-primary/10'
                : compareDisabled
                ? 'border-border/60 text-muted-foreground/60 cursor-not-allowed'
                : 'border-border text-muted-foreground hover:text-foreground hover:border-foreground/20'
            }`}
            aria-label={isCompared ? 'Remove from comparison' : 'Add to comparison'}
          >
            {isCompared ? <Check className="w-3.5 h-3.5" /> : <Scale className="w-3.5 h-3.5" />}
            Compare
          </button>

          <Button asChild size="sm" variant="outline" className="h-9 px-3 text-xs">
            <Link href={`/finance-calculator?price=${vehicle.price}`}>
              <Calculator className="mr-1.5 w-3.5 h-3.5" />
              Finance
            </Link>
          </Button>

          <Button asChild size="sm" className="h-9 px-3 ml-auto text-xs">
            <Link href={vehicleHref}>View</Link>
          </Button>
        </div>
      </div>
    </article>
  )
}
