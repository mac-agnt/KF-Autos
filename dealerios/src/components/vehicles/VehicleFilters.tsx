'use client'

import { useState } from 'react'
import { Vehicle } from '@/data/inventory'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search } from 'lucide-react'

interface VehicleFiltersProps {
  vehicles: Vehicle[]
  onFilter: (filtered: Vehicle[]) => void
}

export function VehicleFilters({ vehicles, onFilter }: VehicleFiltersProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [makeFilter, setMakeFilter] = useState<string>('all')
  const [fuelFilter, setFuelFilter] = useState<string>('all')
  const [transmissionFilter, setTransmissionFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('price-asc')

  // Get unique makes
  const makes = Array.from(new Set(vehicles.map(v => v.make))).sort()

  const applyFilters = (
    search: string,
    make: string,
    fuel: string,
    transmission: string,
    sort: string
  ) => {
    let filtered = [...vehicles]

    // Search filter
    if (search) {
      const searchLower = search.toLowerCase()
      filtered = filtered.filter(v => 
        v.make.toLowerCase().includes(searchLower) ||
        v.model.toLowerCase().includes(searchLower) ||
        v.year.toString().includes(searchLower)
      )
    }

    // Make filter
    if (make !== 'all') {
      filtered = filtered.filter(v => v.make === make)
    }

    // Fuel filter
    if (fuel !== 'all') {
      filtered = filtered.filter(v => v.fuel === fuel)
    }

    // Transmission filter
    if (transmission !== 'all') {
      filtered = filtered.filter(v => v.transmission === transmission)
    }

    // Sort
    switch (sort) {
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price)
        break
      case 'year-desc':
        filtered.sort((a, b) => b.year - a.year)
        break
      case 'year-asc':
        filtered.sort((a, b) => a.year - b.year)
        break
      case 'mileage-asc':
        filtered.sort((a, b) => a.mileage - b.mileage)
        break
    }

    onFilter(filtered)
  }

  const handleSearchChange = (value: string) => {
    setSearchTerm(value)
    applyFilters(value, makeFilter, fuelFilter, transmissionFilter, sortBy)
  }

  const handleMakeChange = (value: string) => {
    setMakeFilter(value)
    applyFilters(searchTerm, value, fuelFilter, transmissionFilter, sortBy)
  }

  const handleFuelChange = (value: string) => {
    setFuelFilter(value)
    applyFilters(searchTerm, makeFilter, value, transmissionFilter, sortBy)
  }

  const handleTransmissionChange = (value: string) => {
    setTransmissionFilter(value)
    applyFilters(searchTerm, makeFilter, fuelFilter, value, sortBy)
  }

  const handleSortChange = (value: string) => {
    setSortBy(value)
    applyFilters(searchTerm, makeFilter, fuelFilter, transmissionFilter, value)
  }

  return (
    <div className="bg-card border border-border rounded-xl p-5 md:p-6 mb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Search */}
        <div className="lg:col-span-2">
          <Label htmlFor="search" className="text-sm font-medium text-muted-foreground mb-2 block">Search</Label>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              id="search"
              placeholder="Make, model, year..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Make */}
        <div>
          <Label htmlFor="make" className="text-sm font-medium text-muted-foreground mb-2 block">Make</Label>
          <Select value={makeFilter} onValueChange={handleMakeChange}>
            <SelectTrigger id="make">
              <SelectValue placeholder="All Makes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Makes</SelectItem>
              {makes.map(make => (
                <SelectItem key={make} value={make}>{make}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Fuel Type */}
        <div>
          <Label htmlFor="fuel" className="text-sm font-medium text-muted-foreground mb-2 block">Fuel</Label>
          <Select value={fuelFilter} onValueChange={handleFuelChange}>
            <SelectTrigger id="fuel">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="Petrol">Petrol</SelectItem>
              <SelectItem value="Diesel">Diesel</SelectItem>
              <SelectItem value="Hybrid">Hybrid</SelectItem>
              <SelectItem value="Electric">Electric</SelectItem>
              <SelectItem value="Plug-in Hybrid">Plug-in Hybrid</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Transmission */}
        <div>
          <Label htmlFor="transmission" className="text-sm font-medium text-muted-foreground mb-2 block">Transmission</Label>
          <Select value={transmissionFilter} onValueChange={handleTransmissionChange}>
            <SelectTrigger id="transmission">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="Manual">Manual</SelectItem>
              <SelectItem value="Automatic">Automatic</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Sort */}
      <div className="mt-4 pt-4 border-t border-border">
        <div className="flex items-center gap-3">
          <Label htmlFor="sort" className="text-sm font-medium text-muted-foreground whitespace-nowrap">Sort by</Label>
          <Select value={sortBy} onValueChange={handleSortChange}>
            <SelectTrigger id="sort" className="w-full md:w-56">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
              <SelectItem value="year-desc">Year: Newest</SelectItem>
              <SelectItem value="year-asc">Year: Oldest</SelectItem>
              <SelectItem value="mileage-asc">Mileage: Low to High</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  )
}
