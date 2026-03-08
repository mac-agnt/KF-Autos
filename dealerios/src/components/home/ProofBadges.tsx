import { ShieldCheck, BadgeCheck, FileCheck } from 'lucide-react'

const proofBadges = [
  'Every vehicle inspected',
  'HPI history checked',
  'Warranty options available',
]

const badgeIcons = [ShieldCheck, FileCheck, BadgeCheck]

export default function ProofBadges() {
  if (proofBadges.length === 0) return null

  return (
    <section className="py-12 md:py-16 border-b border-border">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex flex-wrap items-center gap-2.5">
          {proofBadges.map((badge, index) => {
            const Icon = badgeIcons[index] || BadgeCheck
            return (
              <div
                key={badge}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-border bg-card/55 text-xs text-muted-foreground"
              >
                <Icon className="w-3.5 h-3.5 text-primary" />
                <span>{badge}</span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
