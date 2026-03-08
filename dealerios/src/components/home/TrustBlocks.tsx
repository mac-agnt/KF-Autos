import Link from 'next/link'
import { CheckCircle, BadgeEuro, Clock, Calculator } from 'lucide-react'

const trustItems = [
  {
    icon: CheckCircle,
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
    icon: Calculator,
    title: 'Finance available',
    detail: 'Estimate payments in minutes.',
  },
]

export default function TrustBlocks() {
  return (
    <section className="py-12 md:py-16 border-b border-border">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">Why buy from us</h2>
          </div>
          <Link
            href="/finance-calculator"
            className="hidden sm:inline-flex items-center text-sm font-medium text-primary hover:text-primary/85 transition-colors"
          >
            Calculate payments
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {trustItems.map((item) => (
            <div key={item.title} className="rounded-xl border border-border bg-card/60 p-4">
              <item.icon className="w-4 h-4 text-primary mb-3" />
              <p className="text-sm font-semibold text-foreground mb-1">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
