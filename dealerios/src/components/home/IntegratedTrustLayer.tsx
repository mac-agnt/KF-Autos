import Link from 'next/link'
import { BadgeEuro, CheckCircle2, ShieldCheck, SlidersHorizontal, Star } from 'lucide-react'
import { TRUST_REVIEW_SNAPSHOT } from '@/components/home/trustData'

const trustPillars = [
  {
    icon: CheckCircle2,
    title: 'Fully Inspected',
    detail: 'Checked before it reaches the forecourt.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified History',
    detail: 'HPI and background checks completed.',
  },
  {
    icon: BadgeEuro,
    title: 'Transparent Pricing',
    detail: 'Clear pricing. No surprises.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Flexible Finance',
    detail: 'Competitive options tailored to you.',
  },
]

const reviews = [
  {
    id: 'featured',
    quote:
      'Smooth process from first call to handover. Clear pricing, no pressure, and the car was exactly as described.',
    author: 'Sarah O’Brien',
    source: 'Google Review',
    featured: true,
  },
  {
    id: 'support-1',
    quote: 'Team was professional and straight-talking. Finance options were explained clearly.',
    author: 'Michael K.',
    source: 'Google Review',
  },
  {
    id: 'support-2',
    quote: 'Quick, transparent and easy to deal with from start to finish.',
    author: 'Aoife D.',
    source: 'Google Review',
  },
]

export default function IntegratedTrustLayer() {
  const featuredReview = reviews.find((review) => review.featured) || reviews[0]
  const supportingReviews = reviews.filter((review) => !review.featured).slice(0, 2)
  const mobileReviews = [featuredReview, ...supportingReviews]

  return (
    <section className="py-14 md:py-20 border-b border-border">
      <div className="max-w-6xl mx-auto px-4 space-y-10 md:space-y-12">
        {/* Trust grid */}
        <div>
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">Why buy from us</h2>
          <p className="mt-1 text-sm md:text-base text-muted-foreground">Confidence built in - before you enquire.</p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
            {trustPillars.map((pillar, idx) => (
              <article
                key={pillar.title}
                className={`rounded-2xl border border-border bg-card/60 p-4 md:p-5 ${
                  idx > 0 ? 'sm:border-t sm:border-border' : ''
                }`}
              >
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                  <pillar.icon className="w-4 h-4 text-primary" />
                </div>
                <h3 className="text-sm md:text-base font-semibold text-foreground">{pillar.title}</h3>
                <p className="mt-1 text-xs md:text-sm text-muted-foreground max-w-[32ch]">{pillar.detail}</p>
              </article>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
            <span>{TRUST_REVIEW_SNAPSHOT.rating}★</span>
            <span className="text-border">·</span>
            <span>{TRUST_REVIEW_SNAPSHOT.count} Verified Reviews</span>
            <span className="text-border">·</span>
            <span>Family-Run Since 1995</span>
          </div>
        </div>

        {/* Proof wall */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card/65 p-5 md:p-6">
            <div className="flex items-center gap-1 mb-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className="w-4 h-4 text-primary fill-primary" />
              ))}
            </div>
            <p className="text-base md:text-lg leading-relaxed text-foreground max-w-[62ch]">
              “{featuredReview.quote}”
            </p>
            <p className="mt-3 text-xs md:text-sm text-muted-foreground">
              - {featuredReview.author} · {featuredReview.source}
            </p>
          </div>

          <div className="hidden md:grid md:grid-cols-2 gap-4">
            {supportingReviews.map((review) => (
              <article key={review.id} className="rounded-2xl border border-border bg-card/55 p-4">
                <p className="text-sm text-foreground/90 leading-relaxed line-clamp-2">“{review.quote}”</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  - {review.author} · {review.source}
                </p>
              </article>
            ))}
          </div>

          <div className="md:hidden overflow-x-auto no-scrollbar snap-x snap-mandatory">
            <div className="flex gap-3 pb-1">
              {mobileReviews.map((review) => (
                <article
                  key={review.id}
                  className="w-[86vw] max-w-[420px] snap-start shrink-0 rounded-2xl border border-border bg-card/55 p-4"
                >
                  <p className="text-sm text-foreground/90 leading-relaxed">
                    “{review.quote.length > 140 ? `${review.quote.slice(0, 140)}...` : review.quote}”
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    - {review.author} · {review.source}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* Conversion CTA row */}
        <div className="rounded-2xl border border-border bg-card/55 p-5 md:p-6 text-center">
          <p className="text-sm md:text-base text-foreground font-medium">Ready to view?</p>
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-lg h-11 px-5 text-sm font-medium bg-primary text-primary-foreground hover:opacity-95 transition-opacity"
            >
              Book a Viewing
            </Link>
            <Link
              href="/used-cars"
              className="inline-flex items-center justify-center rounded-lg h-11 px-5 text-sm font-medium border border-border text-foreground hover:bg-muted/50 transition-colors"
            >
              Browse Stock
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
