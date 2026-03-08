'use client'

import { Phone, Video, Mail, Calculator, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatEUR } from '@/lib/format'
import { dealerInfo } from '@/data/dealer'
import Link from 'next/link'

interface VDPStickyCTAProps {
  vehicleId: string
  vehicleTitle: string
  vehiclePrice: number
  onWalkaroundClick: () => void
  onEnquireClick: () => void
}

export default function VDPStickyCTA({
  vehicleId,
  vehicleTitle,
  vehiclePrice,
  onWalkaroundClick,
  onEnquireClick,
}: VDPStickyCTAProps) {
  const estimatedMonthly = Math.round((vehiclePrice * 0.9) / 48)

  return (
    <div className="sticky top-24 space-y-4">
      {/* Price Card */}
      <div className="bg-card border border-border rounded-xl p-5">
        <p className="text-3xl font-bold text-primary mb-1">
          {formatEUR(vehiclePrice)}
        </p>
        <Link 
          href={`/finance-calculator?price=${vehiclePrice}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          <Calculator className="w-4 h-4" />
          <span>Est. {formatEUR(estimatedMonthly)}/month</span>
        </Link>
      </div>

      {/* CTAs */}
      <div className="bg-card border border-border rounded-xl p-5 space-y-3">
        {/* Primary: Walkaround */}
        <Button 
          onClick={onWalkaroundClick}
          className="w-full bg-success hover:bg-success/90 text-success-foreground"
          size="lg"
        >
          <Video className="w-5 h-5 mr-2" />
          Request walkaround
        </Button>

        {/* Call */}
        <Button asChild variant="outline" className="w-full" size="lg">
          <a href={`tel:${dealerInfo.contact.phone}`}>
            <Phone className="w-5 h-5 mr-2" />
            Call now
          </a>
        </Button>

        {/* Enquire */}
        <Button 
          onClick={onEnquireClick}
          variant="secondary" 
          className="w-full"
          size="lg"
        >
          <Mail className="w-5 h-5 mr-2" />
          Send enquiry
        </Button>
      </div>

      {/* Quick links */}
      <div className="bg-card border border-border rounded-xl p-4">
        <div className="space-y-2">
          <Link 
            href={`/finance-calculator?price=${vehiclePrice}`}
            className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors press-feedback group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
                <Calculator className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Estimate finance</p>
                <p className="text-xs text-muted-foreground">See monthly options</p>
              </div>
            </div>
          </Link>

          <Link 
            href="/sell-your-car"
            className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors press-feedback group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Value your trade</p>
                <p className="text-xs text-muted-foreground">Get instant estimate</p>
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* Response time */}
      <p className="text-center text-xs text-muted-foreground">
        We typically respond within 2 hours
      </p>
    </div>
  )
}
