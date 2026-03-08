import Image from 'next/image'
import Link from 'next/link'
import type { Vehicle } from '@/data/inventory'
import { formatEUR, formatKm } from '@/lib/format'
import { getPrimaryImage } from '@/lib/vehicle-images'

interface SimilarCarsProps {
  current: Vehicle
  vehicles: Vehicle[]
}

export default function SimilarCars({ current, vehicles }: SimilarCarsProps) {
  const similar = vehicles
    .filter((vehicle) => vehicle.id !== current.id)
    .sort((a, b) => {
      const scoreA =
        (a.make === current.make ? 3 : 0) +
        (a.fuel === current.fuel ? 2 : 0) +
        (Math.abs(a.price - current.price) <= 5000 ? 1 : 0)
      const scoreB =
        (b.make === current.make ? 3 : 0) +
        (b.fuel === current.fuel ? 2 : 0) +
        (Math.abs(b.price - current.price) <= 5000 ? 1 : 0)
      return scoreB - scoreA
    })
    .slice(0, 3)

  if (similar.length === 0) return null

  return (
    <section className="py-12 md:py-16 border-t border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">Similar cars</h2>
          <Link href="/used-cars" className="text-sm text-primary hover:text-primary/85 transition-colors">
            View all stock
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {similar.map((vehicle) => (
            <Link key={vehicle.id} href={`/vehicles/${vehicle.id}`} className="rounded-xl border border-border bg-card/60 overflow-hidden hover:border-foreground/20 transition-colors">
              <div className="relative aspect-[4/3]">
                <Image
                  src={getPrimaryImage(vehicle)}
                  alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
              <div className="p-4">
                <p className="text-sm font-semibold text-foreground mb-1">
                  {vehicle.year} {vehicle.make} {vehicle.model}
                </p>
                <p className="text-lg font-semibold text-foreground mb-1">{formatEUR(vehicle.price)}</p>
                <p className="text-xs text-muted-foreground">
                  {formatKm(vehicle.mileage)} · {vehicle.fuel}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
