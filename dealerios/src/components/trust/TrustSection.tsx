import { Star, Clock, Shield, CheckCircle, MapPin } from 'lucide-react'
import { dealerInfo } from '@/data/dealer'

interface TrustSectionProps {
  variant?: 'full' | 'compact' | 'strip'
}

export default function TrustSection({ variant = 'full' }: TrustSectionProps) {
  // TODO: Replace with actual reviews data from API when available
  const reviewsData = {
    rating: 4.8,
    count: 127,
    source: 'Google',
  }

  const trustPoints = [
    'Full inspection',
    'History check',
    'Warranty options',
    'Finance arranged',
  ]

  if (variant === 'strip') {
    return (
      <div className="trust-strip">
        <div className="trust-strip-item">
          <Star className="icon fill-primary" />
          <span>{reviewsData.rating} · {reviewsData.count} reviews</span>
        </div>
        <div className="hidden sm:block h-4 w-px bg-border" />
        <div className="trust-strip-item hidden sm:flex">
          <Clock className="icon" />
          <span>2hr response</span>
        </div>
        <div className="hidden md:block h-4 w-px bg-border" />
        <div className="trust-strip-item hidden md:flex">
          <MapPin className="icon" />
          <span>{dealerInfo.address.area}</span>
        </div>
      </div>
    )
  }

  if (variant === 'compact') {
    return (
      <div className="panel-edgelit p-5">
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 text-primary fill-primary" />
            <span className="font-medium text-foreground">{reviewsData.rating}</span>
            <span className="text-xs text-muted-foreground">({reviewsData.count})</span>
          </div>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="w-3.5 h-3.5 text-primary" />
            <span>2hr response</span>
          </div>
        </div>
        
        <div className="space-y-2">
          {trustPoints.slice(0, 3).map((point, idx) => (
            <div key={idx} className="flex items-center gap-2 text-xs text-muted-foreground">
              <CheckCircle className="w-3 h-3 text-primary flex-shrink-0" />
              <span>{point}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <section className="border-t border-b border-border bg-card/30">
      <div className="container mx-auto px-4 section-py-sm">
        <div className="max-w-editorial mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Reviews */}
            <div className="text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-0.5 mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star} 
                    className={`w-4 h-4 ${star <= Math.floor(reviewsData.rating) ? 'text-primary fill-primary' : 'text-muted-foreground/20'}`} 
                  />
                ))}
              </div>
              <p className="text-lg font-semibold text-foreground mb-0.5">{reviewsData.rating}/5</p>
              <p className="text-xs text-muted-foreground">{reviewsData.count} reviews</p>
            </div>

            {/* Response Time */}
            <div className="text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                <Clock className="w-4 h-4 text-primary" />
              </div>
              <p className="text-lg font-semibold text-foreground mb-0.5">2 hours</p>
              <p className="text-xs text-muted-foreground">Typical response</p>
            </div>

            {/* Location */}
            <div className="text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                <MapPin className="w-4 h-4 text-primary" />
              </div>
              <p className="text-lg font-semibold text-foreground mb-0.5">{dealerInfo.address.area}</p>
              <p className="text-xs text-muted-foreground">{dealerInfo.address.city}</p>
            </div>

            {/* Included */}
            <div className="text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                <Shield className="w-4 h-4 text-primary" />
              </div>
              <p className="text-lg font-semibold text-foreground mb-0.5">Every car</p>
              <p className="text-xs text-muted-foreground">Inspected & checked</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
