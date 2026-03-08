'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { getUsedVehicles } from '@/data/inventory'
import { getPrimaryImage } from '@/lib/vehicle-images'
import { calculateMonthlyPayment } from '@/lib/finance'

type FilterKey = 'all' | 'electric' | 'hybrid' | 'under25k' | 'automatic'

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'electric', label: 'Electric' },
  { key: 'hybrid', label: 'Hybrid' },
  { key: 'under25k', label: 'Under EUR 25k' },
  { key: 'automatic', label: 'Automatic' },
]

function formatPrice(value: number) {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function JustArrivedRail() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all')
  const router = useRouter()
  // No date-in-stock field exists; latest list order is used as "just arrived".
  const latestVehicles = useMemo(() => getUsedVehicles().slice(0, 10), [])

  const filteredVehicles = useMemo(() => {
    switch (activeFilter) {
      case 'electric':
        return latestVehicles.filter((vehicle) => vehicle.fuel === 'Electric')
      case 'hybrid':
        return latestVehicles.filter((vehicle) => vehicle.fuel === 'Hybrid' || vehicle.fuel === 'Plug-in Hybrid')
      case 'under25k':
        return latestVehicles.filter((vehicle) => vehicle.price < 25000)
      case 'automatic':
        return latestVehicles.filter((vehicle) => vehicle.transmission === 'Automatic')
      default:
        return latestVehicles
    }
  }, [activeFilter, latestVehicles])

  function shouldIgnoreCardClick(target: EventTarget | null) {
    if (!(target instanceof HTMLElement)) return false
    return Boolean(target.closest('a,button,input,select,textarea,label,[role="button"]'))
  }

  return (
    <section className="py-10 md:py-12 border-b border-border">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex flex-col gap-4 md:gap-5 mb-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">Just Arrived</h2>
              <p className="text-sm md:text-base text-muted-foreground">Fresh stock added to our latest listings.</p>
            </div>

            <Link
              href="/used-cars"
              className="inline-flex items-center text-sm text-primary hover:text-primary/85 font-medium transition-colors group"
            >
              View all stock
              <ArrowRight className="ml-1.5 w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {FILTERS.map((filter) => {
              const isActive = activeFilter === filter.key
              return (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => setActiveFilter(filter.key)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                    isActive
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-card/50 text-muted-foreground border-border hover:text-foreground hover:border-foreground/20'
                  }`}
                  aria-pressed={isActive}
                >
                  {filter.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="relative">
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-background to-transparent z-10 hidden md:block" />
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-background to-transparent z-10 hidden md:block" />

          <div className="grid grid-cols-2 gap-3 md:flex md:gap-4 md:overflow-x-auto no-scrollbar md:snap-x md:snap-mandatory pb-2 md:cursor-grab md:active:cursor-grabbing">
            {filteredVehicles.map((vehicle) => (
              <article
                key={vehicle.id}
                role="link"
                tabIndex={0}
                aria-label={`View ${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                onClick={(event) => {
                  if (shouldIgnoreCardClick(event.target)) return
                  router.push(`/vehicles/${vehicle.id}`)
                }}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return
                  if (shouldIgnoreCardClick(event.target)) return
                  event.preventDefault()
                  router.push(`/vehicles/${vehicle.id}`)
                }}
                className="arrived-card md:snap-start md:shrink-0 w-full md:w-[360px] rounded-2xl border border-border bg-card/70 overflow-hidden cursor-pointer"
              >
                <Link href={`/vehicles/${vehicle.id}`} className="block relative h-[120px] md:h-[200px]">
                  <Image
                    src={getPrimaryImage(vehicle)}
                    alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                    fill
                    sizes="(max-width: 768px) 50vw, 360px"
                    className="object-cover"
                  />
                  <span className="absolute top-2 left-2 md:top-3 md:left-3 px-2 py-0.5 md:px-2.5 md:py-1 rounded-full text-[9px] md:text-[10px] uppercase tracking-[0.1em] font-semibold bg-primary text-primary-foreground">
                    New
                  </span>
                </Link>

                <div className="p-3 md:p-4">
                  <h3 className="text-sm md:text-base font-semibold text-foreground leading-tight line-clamp-2 mb-1">
                    {vehicle.year} {vehicle.make} {vehicle.model}
                  </h3>
                  <p className="text-base md:text-lg font-semibold text-foreground">{formatPrice(vehicle.price)}</p>
                  <p className="text-[11px] text-muted-foreground mb-2">
                    From{' '}
                    {formatPrice(
                      calculateMonthlyPayment({
                        price: vehicle.price,
                        deposit: Math.max(Math.round(vehicle.price * 0.1), 500),
                        termMonths: 60,
                        apr: 5.9,
                      })
                    )}
                    /mo (Estimate only)
                  </p>
                  <div className="flex items-center gap-2 text-[11px] md:text-xs text-muted-foreground mb-3 md:mb-4">
                    <span>{vehicle.mileage.toLocaleString('en-IE')} km</span>
                    <span className="w-1 h-1 rounded-full bg-border" />
                    <span>{vehicle.fuel}</span>
                    <span className="hidden md:inline-flex w-1 h-1 rounded-full bg-border" />
                    <span className="hidden md:inline">{vehicle.transmission}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href={`/vehicles/${vehicle.id}`}
                      className="inline-flex items-center justify-center rounded-lg h-9 md:h-10 text-xs md:text-sm font-medium bg-primary text-primary-foreground hover:opacity-95 transition-opacity"
                    >
                      View
                    </Link>
                    <Link
                      href={`/finance-calculator?price=${vehicle.price}`}
                      className="inline-flex items-center justify-center rounded-lg h-9 md:h-10 text-xs md:text-sm font-medium border border-border text-foreground hover:bg-muted/60 transition-colors"
                    >
                      Finance
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
