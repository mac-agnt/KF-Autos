'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getUsedVehicles } from '@/data/inventory'
import { getPrimaryImage } from '@/lib/vehicle-images'
import { calculateMonthlyPayment } from '@/lib/finance'
import JustArrivedRailCard from '@/components/home/JustArrivedRailCard'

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

function buildRailItems<T>(items: T[], minCount = 6) {
  if (items.length === 0) return []
  const output = [...items]
  let idx = 0
  while (output.length < minCount) {
    output.push(items[idx % items.length])
    idx += 1
  }
  return output
}

export default function JustArrivedTicker() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all')
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  const latestVehicles = useMemo(() => getUsedVehicles().slice(0, 12), [])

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

  const railA = useMemo(() => buildRailItems(filteredVehicles), [filteredVehicles])
  const railB = useMemo(() => buildRailItems([...filteredVehicles].reverse()), [filteredVehicles])

  const renderCard = (vehicle: (typeof filteredVehicles)[number], key: string, mobile = false) => {
    const monthly = calculateMonthlyPayment({
      price: vehicle.price,
      deposit: Math.max(Math.round(vehicle.price * 0.1), 500),
      termMonths: 60,
      apr: 5.9,
    })

    return (
      <JustArrivedRailCard
        key={key}
        href={`/vehicles/${vehicle.id}`}
        image={getPrimaryImage(vehicle)}
        title={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
        monthly={`From ${formatPrice(monthly)}/mo`}
        cash={formatPrice(vehicle.price)}
        chips={[
          `${vehicle.mileage.toLocaleString('en-IE')} km`,
          vehicle.fuel,
          vehicle.transmission,
        ]}
        className={mobile ? 'w-[84vw] max-w-[352px] snap-start' : undefined}
      />
    )
  }

  return (
    <section className="py-10 md:py-12 border-b border-border">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-5 flex flex-col gap-4 md:gap-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">Just Arrived</h2>
              <p className="text-sm md:text-base text-muted-foreground">
                Fresh stock added to our latest listings.
              </p>
              <p className="mt-1 text-xs text-muted-foreground/90">
                New stock automatically promoted across your site.
              </p>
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

        {filteredVehicles.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card/55 p-7 text-center text-sm text-muted-foreground">
            No vehicles in this filter.
          </div>
        ) : (
          <>
            {/* Mobile + reduced motion fallback */}
            <div className={`${reducedMotion ? '' : 'md:hidden'}`}>
              <div className="overflow-x-auto no-scrollbar snap-x snap-mandatory">
                <div className="flex gap-3 pb-1">
                  {filteredVehicles.map((vehicle) => renderCard(vehicle, `${vehicle.id}-mobile`, true))}
                </div>
              </div>
            </div>

            {/* Desktop/tablet ticker rails */}
            {!reducedMotion ? (
              <div className="hidden md:block space-y-4">
                <div className="relative overflow-hidden rounded-2xl">
                  <div className="flex w-max gap-4 py-1 just-arrived-marquee-left hover:[animation-play-state:paused]">
                    {[...railA, ...railA].map((vehicle, idx) =>
                      renderCard(vehicle, `${vehicle.id}-a-${idx}`)
                    )}
                  </div>
                  <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-background via-background/80 to-transparent" />
                  <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-background via-background/80 to-transparent" />
                </div>

                <div className="relative overflow-hidden rounded-2xl">
                  <div className="flex w-max gap-4 py-1 just-arrived-marquee-right hover:[animation-play-state:paused]">
                    {[...railB, ...railB].map((vehicle, idx) =>
                      renderCard(vehicle, `${vehicle.id}-b-${idx}`)
                    )}
                  </div>
                  <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-background via-background/80 to-transparent" />
                  <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-background via-background/80 to-transparent" />
                </div>
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  )
}
