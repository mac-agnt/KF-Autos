import { TrendingUp } from 'lucide-react'
import { dealerInfo as dealer } from '@/data/dealer'
import TradeInFunnel from '@/components/tradein/TradeInFunnel'

export default function SellYourCarPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="border-b border-border section-py-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2.5 mb-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            <p className="eyebrow">Instant estimate</p>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            Sell your car
          </h1>
          <p className="text-muted-foreground">
            Get a conservative ballpark in seconds and we&apos;ll follow up quickly.
          </p>
        </div>
      </section>
      <TradeInFunnel />
    </div>
  )
}
