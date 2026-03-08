import Link from 'next/link'
import { BadgeEuro, CheckCircle, Clock, ShieldCheck, Star } from 'lucide-react'
import { TRUST_PROOF_BADGES, TRUST_REVIEW_SNAPSHOT } from '@/components/home/trustData'

const trustPillars = [
  {
    icon: ShieldCheck,
    title: 'Every car inspected',
    detail: 'Checked before it hits the forecourt.',
  },
  {
    icon: BadgeEuro,
    title: 'Transparent pricing',
    detail: 'Clear pricing. No surprises.',
  },
  {
    icon: Clock,
    title: 'Fast follow-up',
    detail: 'Typical response within 2 hours.',
  },
  {
    icon: CheckCircle,
    title: 'Finance available',
    detail: 'Estimate payments in minutes.',
  },
]

export default function WhyBuyTrustDashboard() {
  return (
    <section className="py-12 md:py-16 border-b border-border">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-6 md:mb-8">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">Why buy from us</h2>
          <p className="text-sm md:text-base text-muted-foreground mt-1">Confidence built in - before you enquire.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-4 md:gap-6 items-stretch">
          <div className="order-2 lg:order-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {trustPillars.map((pillar) => (
              <div key={pillar.title} className="trust-pillar rounded-xl border border-border bg-card/60 p-4">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                  <pillar.icon className="w-4 h-4 text-primary" />
                </div>
                <p className="text-sm font-semibold text-foreground mb-1">{pillar.title}</p>
                <p className="text-xs text-muted-foreground">{pillar.detail}</p>
              </div>
            ))}
          </div>

          <div className="order-1 lg:order-2 rounded-2xl border border-border bg-card/70 p-5 md:p-6 relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-foreground/[0.03] via-transparent to-transparent" />
            <div className="relative">
              <div className="flex items-end gap-2 mb-1">
                <p className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">
                  {TRUST_REVIEW_SNAPSHOT.rating} <span className="text-primary">★</span>
                </p>
                <p className="text-sm text-muted-foreground mb-1">{TRUST_REVIEW_SNAPSHOT.count} reviews</p>
              </div>
              <p className="text-xs uppercase tracking-[0.1em] text-muted-foreground mb-4">{TRUST_REVIEW_SNAPSHOT.source}</p>

              <div className="flex flex-wrap gap-2 mb-5">
                {TRUST_PROOF_BADGES.map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-background/45 text-xs text-muted-foreground"
                  >
                    <CheckCircle className="w-3.5 h-3.5 text-primary" />
                    {badge}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-lg h-10 text-sm font-medium bg-primary text-primary-foreground hover:opacity-95 transition-opacity"
                >
                  Book a viewing
                </Link>
                <Link
                  href="/finance-calculator"
                  className="inline-flex items-center justify-center rounded-lg h-10 text-sm font-medium border border-border text-foreground hover:bg-muted/60 transition-colors"
                >
                  Calculate finance
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
