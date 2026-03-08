import { getNewVehicles } from '@/lib/vehicles'
import VehicleGrid from '@/components/vehicles/VehicleGrid'
import { dealerInfo } from '@/data/dealer'
import { Sparkles } from 'lucide-react'

export const metadata = {
  title: `New Cars | ${dealerInfo.name}`,
  description: 'New cars available to order. Multiple brands with manufacturer warranties.'
}

export default async function NewCarsPage() {
  const newVehicles = await getNewVehicles()

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="border-b border-border section-py-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-2.5 mb-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <p className="eyebrow">Factory fresh</p>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            New cars
          </h1>
          <p className="text-muted-foreground">
            Order today. Full manufacturer warranty included.
          </p>
        </div>
      </section>

      {/* Vehicles */}
      <section className="section-py-sm">
        <div className="container mx-auto px-4">
          <div className="mb-6">
            <p className="text-sm text-muted-foreground">
              {newVehicles.length} {newVehicles.length === 1 ? 'model' : 'models'} available
            </p>
          </div>
          
          <VehicleGrid vehicles={newVehicles} />
        </div>
      </section>
    </div>
  )
}
