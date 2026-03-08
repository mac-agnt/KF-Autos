'use client'

import { Vehicle } from '@/data/inventory'
import VehicleCard from './VehicleCard'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Car } from 'lucide-react'

interface VehicleGridProps {
  vehicles: Vehicle[]
  emptyMessage?: string
}

export default function VehicleGrid({ 
  vehicles, 
  emptyMessage = "No vehicles match your criteria." 
}: VehicleGridProps) {
  if (vehicles.length === 0) {
    return (
      <div className="text-center py-24">
        <div className="w-16 h-16 bg-secondary rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Car className="w-8 h-8 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground mb-8 max-w-sm mx-auto">{emptyMessage}</p>
        <Button asChild>
          <Link href="/contact">Get in touch</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 md:gap-6 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4">
      {vehicles.map((vehicle) => (
        <VehicleCard key={vehicle.id} vehicle={vehicle} />
      ))}
    </div>
  )
}
