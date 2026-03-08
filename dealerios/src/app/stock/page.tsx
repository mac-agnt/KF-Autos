import { Car } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { dealerInfo } from '@/data/dealer'

export const metadata = {
  title: `Stock | ${dealerInfo.name}`,
  description: 'Browse our full inventory of quality vehicles.'
}

export default function StockPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="border-b border-border section-py-sm">
        <div className="container mx-auto px-4">
          <p className="eyebrow mb-2">Full inventory</p>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">Stock</h1>
          <p className="text-muted-foreground">Browse our complete range.</p>
        </div>
      </section>

      <section className="section-py-sm">
        <div className="container mx-auto px-4">
          <div className="text-center py-16">
            <div className="w-14 h-14 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
              <Car className="w-7 h-7 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground mb-6">Inventory displayed here.</p>
            <Button asChild>
              <Link href="/used-cars">Browse used cars</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
