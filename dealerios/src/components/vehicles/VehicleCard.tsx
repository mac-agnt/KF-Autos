'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Vehicle } from '@/data/inventory'
import { formatEUR, formatKm } from '@/lib/format'
import { Gauge, Fuel, Settings, Video, Calculator, Battery, Zap } from 'lucide-react'
import WalkaroundRequestModal from '@/components/leads/WalkaroundRequestModal'
import { dealerInfo } from '@/data/dealer'
import { Badge } from '@/components/ui/badge'
import { calculateMonthlyPayment, DEFAULT_FINANCE_PARAMS } from '@/lib/finance'
import { getPrimaryImage } from '@/lib/vehicle-images'

interface VehicleCardProps {
  vehicle: Vehicle
  showWalkaroundCTA?: boolean
}

export default function VehicleCard({ vehicle, showWalkaroundCTA = true }: VehicleCardProps) {
  const [isWalkaroundModalOpen, setIsWalkaroundModalOpen] = useState(false)
  const [priceMode, setPriceMode] = useState<'cash' | 'monthly'>('cash')
  const router = useRouter()
  const vehicleHref = `/vehicles/${vehicle.id}`
  
  const discountAmount = vehicle.originalPrice 
    ? vehicle.originalPrice - vehicle.price 
    : 0

  // Calculate accurate monthly payment
  const monthlyPayment = calculateMonthlyPayment({
    price: vehicle.price,
    deposit: DEFAULT_FINANCE_PARAMS.deposit,
    termMonths: DEFAULT_FINANCE_PARAMS.termMonths,
    apr: DEFAULT_FINANCE_PARAMS.apr,
  })
  
  const originalMonthlyPayment = vehicle.originalPrice 
    ? calculateMonthlyPayment({
        price: vehicle.originalPrice,
        deposit: DEFAULT_FINANCE_PARAMS.deposit,
        termMonths: DEFAULT_FINANCE_PARAMS.termMonths,
        apr: DEFAULT_FINANCE_PARAMS.apr,
      })
    : null

  const primaryImage = getPrimaryImage(vehicle)

  function shouldIgnoreCardClick(target: EventTarget | null) {
    if (!(target instanceof HTMLElement)) return false
    return Boolean(target.closest('a,button,input,select,textarea,label,[role="button"]'))
  }

  return (
    <>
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
        className="gallery-card group overflow-hidden cursor-pointer"
      >
        {/* Main card link */}
        <Link 
          href={vehicleHref}
          className="block"
        >
          {/* Image - Larger, gallery-style */}
          <div className="relative aspect-[4/3] bg-secondary overflow-hidden">
            <Image
              src={primaryImage}
              alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 50vw, 33vw"
            />
            
            {/* Badges - Calmer styling */}
            <div className="absolute top-2.5 left-2.5 md:top-4 md:left-4 flex flex-col gap-1.5 md:gap-2">
              {vehicle.condition === 'new' && (
                <Badge variant="new">New</Badge>
              )}
              {vehicle.isOnSale && discountAmount > 0 && (
                <Badge variant="sale">Save {formatEUR(discountAmount)}</Badge>
              )}
              {vehicle.isFeatured && (
                <Badge variant="featured">Featured</Badge>
              )}
            </div>
            
            {/* Gradient overlay - stronger for text legibility */}
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-card via-card/90 to-transparent" />
            
            {/* Price overlay on image with toggle */}
            <div className="absolute bottom-2.5 left-2.5 right-2.5 md:bottom-4 md:left-4 md:right-4">
              {/* Toggle Switch */}
              <div className="hidden md:flex items-center justify-center gap-2 mb-3">
                <span className={`text-[0.6875rem] uppercase tracking-wider transition-colors duration-200 ${priceMode === 'cash' ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                  Cash
                </span>
                
                <button
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setPriceMode(priceMode === 'cash' ? 'monthly' : 'cash')
                  }}
                  className="relative inline-flex h-6 w-12 items-center rounded-full bg-secondary/80 backdrop-blur-sm border border-border/50 transition-all duration-300 hover:border-primary/30 focus:outline-none focus:ring-2 focus:ring-primary/20"
                  role="switch"
                  aria-checked={priceMode === 'monthly'}
                  aria-label="Toggle between cash and monthly pricing"
                >
                  <span
                    className={`
                      inline-block h-4 w-4 transform rounded-full bg-primary shadow-lg transition-all duration-300 ease-out
                      ${priceMode === 'monthly' ? 'translate-x-7' : 'translate-x-1'}
                    `}
                  />
                </button>
                
                <span className={`text-[0.6875rem] uppercase tracking-wider transition-colors duration-200 ${priceMode === 'monthly' ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                  Monthly
                </span>
              </div>
              
              {/* Price Display */}
              <div className="flex items-baseline justify-between">
                {priceMode === 'cash' ? (
                  <>
                    <p className="text-lg md:text-2xl font-semibold text-foreground">
                      {formatEUR(vehicle.price)}
                    </p>
                    {vehicle.originalPrice && (
                      <p className="hidden md:block text-sm text-muted-foreground line-through">
                        {formatEUR(vehicle.originalPrice)}
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <div className="min-w-0">
                      <p className="text-lg md:text-2xl font-semibold text-foreground">
                        {formatEUR(monthlyPayment)}<span className="text-sm text-muted-foreground font-normal">/mo</span>
                      </p>
                    </div>
                    {originalMonthlyPayment && (
                      <p className="hidden md:block text-sm text-muted-foreground line-through">
                        {formatEUR(originalMonthlyPayment)}/mo
                      </p>
                    )}
                  </>
                )}
              </div>
              {/* Reserved meta row to prevent Cash/Monthly layout shift */}
              <div className="hidden md:block min-h-[16px] mt-0.5">
                <p
                  className={`text-[0.6875rem] text-muted-foreground leading-4 truncate ${
                    priceMode === 'monthly' ? 'opacity-100' : 'opacity-0 select-none'
                  }`}
                  aria-hidden={priceMode !== 'monthly'}
                >
                  {DEFAULT_FINANCE_PARAMS.apr}% APR · {DEFAULT_FINANCE_PARAMS.termMonths}mo
                </p>
              </div>
              <p className="md:hidden mt-1 text-[11px] text-muted-foreground">
                From {formatEUR(monthlyPayment)}/mo (Estimate only)
              </p>
            </div>
          </div>

          {/* Content - Calmer, editorial */}
          <div className="p-3 md:p-5">
            {/* Year & Registration - Eyebrow */}
            <p className="hidden md:block text-[0.6875rem] uppercase tracking-[0.1em] text-muted-foreground mb-2">
              {vehicle.year} · {vehicle.registration}
            </p>

            {/* Title */}
            <h3 className="text-sm md:text-lg font-medium text-foreground mb-1 md:mb-1 group-hover:text-primary transition-colors duration-200 line-clamp-2">
              {vehicle.year} {vehicle.make} {vehicle.model}
            </h3>
            {vehicle.variant && (
              <p className="hidden md:block text-sm text-muted-foreground line-clamp-1 mb-4">
                {vehicle.variant}
              </p>
            )}

            {/* Key Specs - Minimal or EV-specific */}
            {vehicle.fuel === 'Electric' ? (
              <div className="flex flex-wrap items-center gap-2 md:gap-3 text-[11px] md:text-xs text-muted-foreground">
                {vehicle.evRangeKm && (
                  <span className="flex items-center gap-1.5">
                    <Battery className="w-3.5 h-3.5 text-primary" />
                    <span className="font-medium text-foreground">{vehicle.evRangeKm}km</span>
                  </span>
                )}
                {vehicle.batteryKwh && (
                  <span className="flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    {vehicle.batteryKwh}kWh
                  </span>
                )}
                <span className="md:hidden">·</span>
                <span className="md:hidden">{vehicle.fuel}</span>
                {vehicle.fastCharge10to80Min && (
                  <span className="flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    {vehicle.fastCharge10to80Min}min fast
                  </span>
                )}
                {!vehicle.evRangeKm && !vehicle.batteryKwh && (
                  <span className="flex items-center gap-1.5">
                    <Battery className="w-3.5 h-3.5" />
                    Electric
                  </span>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 md:gap-4 text-[11px] md:text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5" />
                  {formatKm(vehicle.mileage)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Fuel className="w-3.5 h-3.5" />
                  {vehicle.fuel}
                </span>
                <span className="hidden md:flex items-center gap-1.5">
                  <Settings className="w-3.5 h-3.5" />
                  {vehicle.transmission}
                </span>
              </div>
            )}
          </div>
        </Link>
        
        {/* Action Row - Quiet secondary actions */}
        <div className="px-3 pb-3 pt-0 md:px-5 md:pb-5 flex items-center gap-2 md:gap-3 border-t border-border/50 mt-0">
          <Link
            href={vehicleHref}
            className="md:hidden flex-1 inline-flex items-center justify-center rounded-lg h-9 text-xs font-semibold bg-primary text-primary-foreground"
          >
            View
          </Link>
          <Link
            href={`/finance-calculator?price=${vehicle.price}`}
            className="flex-1 flex items-center justify-center gap-1.5 h-9 md:h-auto py-0 md:py-2.5 text-xs text-muted-foreground hover:text-primary transition-colors press-feedback border md:border-0 border-border rounded-lg md:rounded-none"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span className="md:hidden">Finance</span>
            <span className="hidden md:inline">Calculate</span>
          </Link>
          
          <div className="hidden md:block h-4 w-px bg-border" />
          
          {showWalkaroundCTA && (
            <button
              onClick={(e) => {
                e.preventDefault()
                setIsWalkaroundModalOpen(true)
              }}
              className="hidden md:flex flex-1 items-center justify-center gap-1.5 py-2.5 text-xs text-primary hover:text-primary/80 font-medium transition-colors press-feedback"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Walkaround</span>
            </button>
          )}
        </div>
      </article>

      {/* Modal */}
      {showWalkaroundCTA && (
        <WalkaroundRequestModal
          isOpen={isWalkaroundModalOpen}
          onClose={() => setIsWalkaroundModalOpen(false)}
          carId={vehicle.id}
          carTitle={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
          dealerWhatsApp={dealerInfo.contact.whatsapp}
          dealerPhone={dealerInfo.contact.phone}
        />
      )}
    </>
  )
}
