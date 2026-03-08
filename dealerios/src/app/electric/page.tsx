'use client'

import { useEffect, useMemo, useState } from 'react'
import type { Vehicle } from '@/data/inventory'
import VehicleGrid from '@/components/vehicles/VehicleGrid'
import { Button } from '@/components/ui/button'
import { Battery, Zap, Home, TrendingDown, Calculator, Phone, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { dealerInfo } from '@/data/dealer'

export default function ElectricCarsPage() {
  const [allEvVehicles, setAllEvVehicles] = useState<Vehicle[]>([])
  const [rangeFilter, setRangeFilter] = useState<string>('all')

  useEffect(() => {
    fetch('/api/vehicles')
      .then((res) => res.json())
      .then((vehicles: Vehicle[]) => {
        setAllEvVehicles(vehicles.filter((v) => v.fuel === 'Electric').sort((a, b) => b.year - a.year))
      })
      .catch((err) => console.error('Failed to load vehicles:', err))
  }, [])
  const [sortBy, setSortBy] = useState<string>('year-desc')
  
  // Filter and sort vehicles
  const filteredVehicles = useMemo(() => {
    let filtered = [...allEvVehicles]
    
    // Filter by range
    if (rangeFilter !== 'all') {
      const minRange = parseInt(rangeFilter, 10)
      filtered = filtered.filter(v => (v.evRangeKm || 0) >= minRange)
    }
    
    // Sort
    switch (sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price)
        break
      case 'year-desc':
        filtered.sort((a, b) => b.year - a.year)
        break
      case 'range-desc':
        filtered.sort((a, b) => (b.evRangeKm || 0) - (a.evRangeKm || 0))
        break
    }
    
    return filtered
  }, [allEvVehicles, rangeFilter, sortBy])
  
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/[0.03] via-background to-background border-b border-border section-py-sm">
        <div className="container mx-auto px-4">
          <div className="max-w-editorial">
            <p className="eyebrow mb-3 flex items-center gap-2">
              <Battery className="w-3.5 h-3.5" />
              It's time. Let's Go Electric.
            </p>
            <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
              Electric vehicles for Ireland
            </h1>
            <p className="text-lg text-muted-foreground mb-6 leading-relaxed max-w-2xl">
              Discover our range of electric vehicles with clear range and charging information. From compact city cars to spacious SUVs, find the perfect EV for your lifestyle.
            </p>
            <div className="flex flex-wrap items-center gap-3 text-sm mb-6">
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-full">
                <Zap className="w-4 h-4 text-primary" />
                <span className="font-medium text-foreground">{allEvVehicles.length} EVs available</span>
              </span>
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-full">
                <Battery className="w-4 h-4 text-primary" />
                <span className="font-medium text-foreground">Up to 614km range</span>
              </span>
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-full">
                <Zap className="w-4 h-4 text-primary" />
                <span className="font-medium text-foreground">Fast charging ready</span>
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              All vehicles come with comprehensive warranty and full charging guidance
            </p>
          </div>
        </div>
      </section>

      {/* Why Go Electric Section */}
      <section className="border-b border-border bg-card/30">
        <div className="container mx-auto px-4 py-10">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-3">Why go electric?</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Electric vehicles offer a cleaner, quieter, and more cost-effective way to drive. Here's what makes them special.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-card border border-border rounded-lg p-5 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <TrendingDown className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-2">Lower running costs</h3>
                <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                  Save up to 70% on fuel costs. Charging at home costs just €2-€5 for a full charge, compared to €60-€80 for petrol or diesel.
                </p>
                <p className="text-xs font-medium text-primary">€2-€5 per charge</p>
              </div>
              
              <div className="bg-card border border-border rounded-lg p-5 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Battery className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-2">Real-world range</h3>
                <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                  Modern EVs offer 300-600km+ range. Perfect for daily commutes and weekend trips across Ireland. Fast charging available nationwide.
                </p>
                <p className="text-xs font-medium text-primary">Up to 614km range</p>
              </div>
              
              <div className="bg-card border border-border rounded-lg p-5 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-2">Fast charging</h3>
                <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                  Charge from 10-80% in 18-60 minutes at rapid chargers. Over 1,800 public charging points across Ireland for convenient top-ups.
                </p>
                <p className="text-xs font-medium text-primary">18-60 min charging</p>
              </div>
              
              <div className="bg-card border border-border rounded-lg p-5 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Home className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-2">Home charging</h3>
                <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                  Charge overnight from the comfort of your home. A standard 7kW home charger gives you 40km of range per hour.
                </p>
                <p className="text-xs font-medium text-primary">Charge while you sleep</p>
              </div>
            </div>

            {/* Additional Benefits */}
            <div className="bg-gradient-to-br from-primary/[0.03] to-transparent border border-border rounded-lg p-6">
              <h3 className="text-sm font-semibold text-foreground mb-4">More reasons to switch</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Zero emissions</p>
                    <p className="text-xs text-muted-foreground">Better for air quality and environment</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Instant torque</p>
                    <p className="text-xs text-muted-foreground">Smooth, responsive acceleration</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Quiet driving</p>
                    <p className="text-xs text-muted-foreground">Peaceful, refined experience</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Low maintenance</p>
                    <p className="text-xs text-muted-foreground">Fewer moving parts to service</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Lower road tax</p>
                    <p className="text-xs text-muted-foreground">Reduced annual costs</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Future-proof</p>
                    <p className="text-xs text-muted-foreground">Ready for changing regulations</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters & Sort */}
      <section className="border-b border-border section-py-sm">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-sm text-muted-foreground mb-2">
                {filteredVehicles.length} {filteredVehicles.length === 1 ? 'vehicle' : 'vehicles'}
              </p>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              {/* Range Filter */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground whitespace-nowrap">Range:</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => setRangeFilter('all')}
                    className={`px-3 py-1.5 text-xs rounded-full transition-all press-feedback ${
                      rangeFilter === 'all'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setRangeFilter('300')}
                    className={`px-3 py-1.5 text-xs rounded-full transition-all press-feedback ${
                      rangeFilter === '300'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
                    }`}
                  >
                    300+ km
                  </button>
                  <button
                    onClick={() => setRangeFilter('400')}
                    className={`px-3 py-1.5 text-xs rounded-full transition-all press-feedback ${
                      rangeFilter === '400'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
                    }`}
                  >
                    400+ km
                  </button>
                  <button
                    onClick={() => setRangeFilter('500')}
                    className={`px-3 py-1.5 text-xs rounded-full transition-all press-feedback ${
                      rangeFilter === '500'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
                    }`}
                  >
                    500+ km
                  </button>
                </div>
              </div>
              
              <div className="h-4 w-px bg-border hidden sm:block" />
              
              {/* Sort */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground whitespace-nowrap">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-1.5 text-xs bg-secondary border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="year-desc">Newest first</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="range-desc">Range: High to Low</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vehicle Grid */}
      <section className="section-py">
        <div className="container mx-auto px-4">
          {filteredVehicles.length > 0 ? (
            <VehicleGrid vehicles={filteredVehicles} />
          ) : (
            <div className="text-center py-16">
              <Battery className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-lg text-muted-foreground mb-4">
                No EVs found with {rangeFilter}km+ range
              </p>
              <Button onClick={() => setRangeFilter('all')}>
                Show all EVs
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Bottom CTA Section */}
      <section className="section-py-sm bg-card/30 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              Not sure which EV fits?
            </h2>
            <p className="text-muted-foreground mb-8">
              Get in touch with our team. We'll help you find the right electric car for your needs and budget.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg">
                <a href={`tel:${dealerInfo.contact.phone}`}>
                  <Phone className="mr-2 w-4 h-4" />
                  {dealerInfo.contact.phone}
                </a>
              </Button>
              
              <Button asChild size="lg" variant="outline">
                <Link href="/finance-calculator">
                  <Calculator className="mr-2 w-4 h-4" />
                  Finance calculator
                </Link>
              </Button>
              
              <Button asChild size="lg" variant="outline">
                <Link href="/contact">
                  Contact us
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
