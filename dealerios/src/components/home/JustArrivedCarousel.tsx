import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getUsedVehicles } from '@/data/inventory'
import { getPrimaryImage } from '@/lib/vehicle-images'

function formatPrice(value: number) {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function JustArrivedCarousel() {
  // No date-in-stock field exists; using latest-by-year as newest-first fallback.
  const latestVehicles = getUsedVehicles().slice(0, 8)

  return (
    <section className="py-12 md:py-16 border-b border-border">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">Latest stock</h2>
            <p className="text-sm md:text-base text-muted-foreground">Fresh arrivals and recently listed vehicles.</p>
          </div>
          <Link
            href="/used-cars"
            className="hidden sm:inline-flex items-center text-sm text-primary hover:text-primary/85 font-medium transition-colors group"
          >
            View all stock
            <ArrowRight className="ml-1.5 w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="relative">
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-background to-transparent z-10" />
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-background to-transparent z-10" />

          <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {latestVehicles.map((vehicle) => (
              <Link
                key={vehicle.id}
                href={`/vehicles/${vehicle.id}`}
                className="snap-start shrink-0 w-[86%] sm:w-[320px] md:w-[360px] rounded-2xl border border-border bg-card/70 hover:bg-card transition-colors"
              >
                <div className="relative h-44 overflow-hidden rounded-t-2xl">
                  <Image
                    src={getPrimaryImage(vehicle)}
                    alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                    fill
                    sizes="(max-width: 640px) 86vw, (max-width: 768px) 320px, 360px"
                    className="object-cover"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] uppercase tracking-[0.1em] font-semibold bg-primary text-primary-foreground">
                    New
                  </span>
                </div>

                <div className="p-4">
                  <p className="text-sm text-muted-foreground mb-1">
                    {vehicle.year} {vehicle.make}
                  </p>
                  <h3 className="text-base font-semibold text-foreground leading-tight mb-2">{vehicle.model}</h3>
                  <p className="text-lg font-semibold text-foreground mb-3">{formatPrice(vehicle.price)}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{vehicle.mileage.toLocaleString('en-IE')} km</span>
                    <span className="w-1 h-1 rounded-full bg-border" />
                    <span>{vehicle.fuel}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-5 sm:hidden">
          <Link
            href="/used-cars"
            className="inline-flex items-center text-sm text-primary hover:text-primary/85 font-medium transition-colors group"
          >
            View all stock
            <ArrowRight className="ml-1.5 w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  )
}
