import Link from 'next/link'
import { ArrowRight, Star } from 'lucide-react'
import { TRUST_REVIEW_SNAPSHOT } from '@/components/home/trustData'

// TODO: Replace with real customer quotes from approved source.
const quotes = [
  'Smooth process from first call to handover. Clear pricing and no pressure at all.',
  'Car matched the description perfectly and the team handled everything quickly.',
]

export default function ReviewsStrip() {
  return (
    <section className="py-12 md:py-16 border-b border-border">
      <div className="max-w-6xl mx-auto px-4">
        <div className="rounded-2xl border border-border bg-card/60 p-5 md:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-[280px,1fr] gap-5 md:gap-6 items-start">
            <div>
              <p className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">
                {TRUST_REVIEW_SNAPSHOT.rating} <span className="text-primary">★</span>
              </p>
              <p className="text-sm text-muted-foreground mt-1">{TRUST_REVIEW_SNAPSHOT.count} reviews</p>
              <p className="text-xs uppercase tracking-[0.1em] text-muted-foreground mt-2">{TRUST_REVIEW_SNAPSHOT.source}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {quotes.map((quote) => (
                <div key={quote} className="rounded-xl border border-border bg-background/40 p-4">
                  <div className="flex items-center gap-0.5 mb-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className="w-3.5 h-3.5 text-primary fill-primary" />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{quote}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <Link
              href="/contact"
              className="inline-flex items-center text-sm font-medium text-primary hover:text-primary/85 transition-colors group"
            >
              Read reviews
              <ArrowRight className="ml-1.5 w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
