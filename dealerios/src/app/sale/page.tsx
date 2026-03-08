import { getSaleVehicles } from '@/lib/vehicles'
import VehicleGrid from '@/components/vehicles/VehicleGrid'
import { dealerInfo } from '@/data/dealer'
import { Tag } from 'lucide-react'

export const metadata = {
  title: `Offers | ${dealerInfo.name}`,
  description: 'Current offers and reduced vehicles.'
}

export default async function SalePage() {
  const saleVehicles = await getSaleVehicles()

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="border-b border-border section-py-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2.5 mb-2">
            <Tag className="w-5 h-5 text-destructive" />
            <p className="eyebrow text-destructive">Limited time</p>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            Offers
          </h1>
          <p className="text-muted-foreground">
            Reduced prices on selected stock.
          </p>
        </div>
      </section>

      {/* Vehicles */}
      <section className="section-py-sm">
        <div className="container mx-auto px-4">
          <div className="mb-6">
            <p className="text-sm text-muted-foreground">
              {saleVehicles.length} {saleVehicles.length === 1 ? 'offer' : 'offers'}
            </p>
          </div>
          
          <VehicleGrid 
            vehicles={saleVehicles}
            emptyMessage="No offers right now. Check back soon."
          />
        </div>
      </section>
    </div>
  )
}
