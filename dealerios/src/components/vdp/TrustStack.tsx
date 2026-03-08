import { CheckCircle2, ShieldCheck, FileCheck2, BadgeCheck } from 'lucide-react'

interface TrustStackProps {
  showWarranty: boolean
}

export default function TrustStack({ showWarranty }: TrustStackProps) {
  const items = [
    {
      icon: CheckCircle2,
      title: 'Full inspection',
      detail: 'Checked before it reaches the forecourt.',
    },
    {
      icon: FileCheck2,
      title: 'History check',
      detail: 'HPI and history checks completed.',
    },
    ...(showWarranty
      ? [
          {
            icon: ShieldCheck,
            title: 'Warranty options',
            detail: 'Coverage options based on this vehicle.',
          },
        ]
      : []),
    {
      icon: BadgeCheck,
      title: 'Straight pricing',
      detail: 'Clear pricing and straightforward guidance.',
    },
  ]

  return (
    <div className="rounded-2xl border border-border bg-card/70 p-5 md:p-6">
      <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-foreground mb-4">Why buyers choose us</h2>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.title} className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center mt-0.5">
              <item.icon className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
