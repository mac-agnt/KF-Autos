'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { Vehicle } from '@/data/inventory'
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

const DESKTOP_TICKER_DURATION_SEC = 80
const MOBILE_AUTOPLAY_MS = 3000
const MOBILE_RESUME_DELAY_MS = 5000

function formatPrice(value: number) {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value)
}

function ensureTickerItems<T>(items: T[], minCount = 6) {
  if (items.length === 0) return []
  const output = [...items]
  let idx = 0
  while (output.length < minCount) {
    output.push(items[idx % items.length])
    idx += 1
  }
  return output
}

export default function JustArrivedRoboRail() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all')
  const [reducedMotion, setReducedMotion] = useState(false)
  const [isDesktop, setIsDesktop] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const mobileRailRef = useRef<HTMLDivElement | null>(null)
  const isUserInteractingRef = useRef(false)
  const resumeTimeoutRef = useRef<number | null>(null)
  const mobileItemRefs = useRef<Array<HTMLAnchorElement | null>>([])

  useEffect(() => {
    const reducedMotionMedia = window.matchMedia('(prefers-reduced-motion: reduce)')
    const desktopMedia = window.matchMedia('(min-width: 768px)')

    const updateReducedMotion = () => setReducedMotion(reducedMotionMedia.matches)
    const updateDesktop = () => setIsDesktop(desktopMedia.matches)

    updateReducedMotion()
    updateDesktop()

    reducedMotionMedia.addEventListener('change', updateReducedMotion)
    desktopMedia.addEventListener('change', updateDesktop)

    return () => {
      reducedMotionMedia.removeEventListener('change', updateReducedMotion)
      desktopMedia.removeEventListener('change', updateDesktop)
    }
  }, [])

  const [latestVehicles, setLatestVehicles] = useState<Vehicle[]>([])

  useEffect(() => {
    fetch('/api/vehicles')
      .then((res) => res.json())
      .then((vehicles: Vehicle[]) => {
        setLatestVehicles(
          vehicles.filter((v) => v.condition === 'used').sort((a, b) => b.year - a.year).slice(0, 12)
        )
      })
      .catch((err) => console.error('Failed to load vehicles:', err))
  }, [])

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

  const desktopTickerItems = useMemo(
    () => ensureTickerItems(filteredVehicles.slice(0, 14)),
    [filteredVehicles]
  )
  const desktopTickerEnabled = !reducedMotion && filteredVehicles.length >= 6

  useEffect(() => {
    setActiveIndex(0)
    isUserInteractingRef.current = false
    if (resumeTimeoutRef.current) {
      window.clearTimeout(resumeTimeoutRef.current)
      resumeTimeoutRef.current = null
    }
    const first = mobileItemRefs.current[0]
    if (first) first.scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'center' })
  }, [activeFilter, filteredVehicles.length, isDesktop, reducedMotion])

  useEffect(() => {
    if (isDesktop || reducedMotion || filteredVehicles.length <= 1) return

    const timer = window.setInterval(() => {
      if (isUserInteractingRef.current) return
      const nextIndex = (activeIndex + 1) % filteredVehicles.length
      const nextEl = mobileItemRefs.current[nextIndex]
      if (!nextEl) return
      nextEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
    }, MOBILE_AUTOPLAY_MS)

    return () => window.clearInterval(timer)
  }, [activeIndex, filteredVehicles.length, isDesktop, reducedMotion])

  useEffect(() => {
    if (isDesktop || filteredVehicles.length <= 1) return
    const rail = mobileRailRef.current
    if (!rail) return

    const observer = new IntersectionObserver(
      (entries) => {
        let bestIndex = -1
        let bestRatio = 0
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const idx = Number((entry.target as HTMLElement).dataset.index)
          if (entry.intersectionRatio > bestRatio) {
            bestRatio = entry.intersectionRatio
            bestIndex = idx
          }
        }
        if (bestIndex >= 0) {
          setActiveIndex((prev) => (prev === bestIndex ? prev : bestIndex))
        }
      },
      {
        root: rail,
        threshold: [0.7],
      }
    )

    mobileItemRefs.current.forEach((el) => {
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [filteredVehicles.length, isDesktop])

  useEffect(() => {
    return () => {
      if (resumeTimeoutRef.current) window.clearTimeout(resumeTimeoutRef.current)
    }
  }, [])

  function markUserInteracting() {
    isUserInteractingRef.current = true
    if (resumeTimeoutRef.current) {
      window.clearTimeout(resumeTimeoutRef.current)
    }
    resumeTimeoutRef.current = window.setTimeout(() => {
      isUserInteractingRef.current = false
    }, MOBILE_RESUME_DELAY_MS)
  }

  const renderCard = (
    vehicle: (typeof filteredVehicles)[number],
    key: string,
    className?: string
  ) => {
    const monthly = formatPrice(
      calculateMonthlyPayment({
        price: vehicle.price,
        deposit: Math.max(Math.round(vehicle.price * 0.1), 500),
        termMonths: 60,
        apr: 5.9,
      })
    )

    return (
      <Link
        key={key}
        href={`/vehicles/${vehicle.id}`}
        className={`group block w-[344px] shrink-0 rounded-2xl border border-border/80 bg-card/60 overflow-hidden transition-all duration-300 hover:scale-[1.015] hover:border-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 ${className ?? ''}`}
        aria-label={`View ${vehicle.year} ${vehicle.make} ${vehicle.model}`}
      >
        <div className="relative h-[212px] overflow-hidden">
          <Image
            src={getPrimaryImage(vehicle)}
            alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
            fill
            sizes="(max-width: 768px) 86vw, 344px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
          <span className="absolute top-3 left-3 rounded-full border border-white/25 bg-black/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
            Just In
          </span>
        </div>

        <div className="space-y-2.5 p-4">
          <p className="text-[1.42rem] leading-none font-semibold text-foreground">From {monthly}/mo</p>
          <p className="text-xs text-muted-foreground">Cash {formatPrice(vehicle.price)}</p>
          <p className="text-[10px] text-muted-foreground/80">Estimate only</p>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full border border-border/80 bg-background/45 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              {vehicle.mileage.toLocaleString('en-IE')} km
            </span>
            <span className="rounded-full border border-border/80 bg-background/45 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              {vehicle.fuel}
            </span>
            <span className="rounded-full border border-border/80 bg-background/45 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
              {vehicle.transmission}
            </span>
          </div>

          <p className="truncate text-sm font-medium text-foreground">
            {vehicle.year} {vehicle.make} {vehicle.model}
          </p>
        </div>
      </Link>
    )
  }

  return (
    <section className="py-10 md:py-12 border-b border-border">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-5 flex flex-col gap-4 md:gap-5">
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

          <div className="overflow-x-auto no-scrollbar">
            <div className="inline-flex min-w-full items-center gap-2 rounded-full border border-border/80 bg-card/35 p-1.5">
              {FILTERS.map((filter) => {
                const isActive = activeFilter === filter.key
                return (
                  <button
                    key={filter.key}
                    type="button"
                    onClick={() => setActiveFilter(filter.key)}
                    aria-pressed={isActive}
                    className={`relative h-9 shrink-0 rounded-full px-4 text-xs font-medium tracking-[0.01em] transition-colors ${
                      isActive
                        ? 'bg-primary/12 text-foreground border border-primary/35'
                        : 'text-muted-foreground border border-transparent hover:text-foreground hover:bg-background/35'
                    }`}
                  >
                    {filter.label}
                    {isActive ? <span className="absolute left-4 right-4 bottom-1 h-[1px] rounded-full bg-primary/65" /> : null}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {filteredVehicles.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card/55 p-7 text-center text-sm text-muted-foreground">
            No vehicles in this filter.
          </div>
        ) : (
          <>
            <div className="hidden md:block">
              {desktopTickerEnabled ? (
                <div className="relative overflow-hidden rounded-2xl">
                  <div
                    className="flex w-max gap-4 py-1 just-arrived-marquee-left hover:[animation-play-state:paused]"
                    style={{ animationDuration: `${DESKTOP_TICKER_DURATION_SEC}s` }}
                  >
                    {[...desktopTickerItems, ...desktopTickerItems].map((vehicle, idx) =>
                      renderCard(vehicle, `${vehicle.id}-desktop-${idx}`)
                    )}
                  </div>
                  <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-background via-background/80 to-transparent" />
                  <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-background via-background/80 to-transparent" />
                </div>
              ) : (
                <div className="overflow-x-auto no-scrollbar">
                  <div className="flex gap-4 pb-1">
                    {filteredVehicles.map((vehicle) => renderCard(vehicle, `${vehicle.id}-desktop-manual`))}
                  </div>
                </div>
              )}
            </div>

            <div className="md:hidden">
              <div
                ref={mobileRailRef}
                onTouchStart={markUserInteracting}
                onPointerDown={markUserInteracting}
                onScroll={markUserInteracting}
                className="overflow-x-auto no-scrollbar snap-x snap-mandatory"
              >
                <div className="flex gap-3 px-[7vw] pb-1">
                  {filteredVehicles.map((vehicle, idx) => (
                    <Link
                      key={`${vehicle.id}-mobile`}
                      href={`/vehicles/${vehicle.id}`}
                      ref={(el) => {
                        mobileItemRefs.current[idx] = el
                      }}
                      data-index={idx}
                      className="group block w-[86vw] max-w-[420px] snap-center shrink-0 rounded-2xl border border-border/80 bg-card/60 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                      aria-label={`View ${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                    >
                      <div className="relative h-[226px] overflow-hidden">
                        <Image
                          src={getPrimaryImage(vehicle)}
                          alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                          fill
                          sizes="86vw"
                          className="object-cover"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
                        <span className="absolute top-3 left-3 rounded-full border border-white/25 bg-black/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                          Just In
                        </span>
                      </div>

                      <div className="space-y-2.5 p-4">
                        <p className="text-[1.42rem] leading-none font-semibold text-foreground">
                          From{' '}
                          {formatPrice(
                            calculateMonthlyPayment({
                              price: vehicle.price,
                              deposit: Math.max(Math.round(vehicle.price * 0.1), 500),
                              termMonths: 60,
                              apr: 5.9,
                            })
                          )}
                          /mo
                        </p>
                        <p className="text-xs text-muted-foreground">Cash {formatPrice(vehicle.price)}</p>
                        <p className="text-[10px] text-muted-foreground/80">Estimate only</p>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full border border-border/80 bg-background/45 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                            {vehicle.mileage.toLocaleString('en-IE')} km
                          </span>
                          <span className="rounded-full border border-border/80 bg-background/45 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                            {vehicle.fuel}
                          </span>
                          <span className="rounded-full border border-border/80 bg-background/45 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                            {vehicle.transmission}
                          </span>
                        </div>

                        <p className="truncate text-sm font-medium text-foreground">
                          {vehicle.year} {vehicle.make} {vehicle.model}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {filteredVehicles.length > 1 ? (
                <div className="mt-2 flex items-center justify-center gap-1.5">
                  {filteredVehicles.map((vehicle, idx) => (
                    <span
                      key={`${vehicle.id}-dot`}
                      className={`h-1.5 rounded-full transition-all duration-200 ${
                        idx === activeIndex ? 'w-4 bg-primary/75' : 'w-1.5 bg-border/80'
                      }`}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
