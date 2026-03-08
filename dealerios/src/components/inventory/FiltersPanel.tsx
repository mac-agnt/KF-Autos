'use client'

import { SlidersHorizontal, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface InventoryFilters {
  make: string
  model: string
  fuel: string
  transmission: string
  yearMin: string
  yearMax: string
  priceMin: string
  priceMax: string
  mileageMin: string
  mileageMax: string
  savedOnly: boolean
}

interface FiltersPanelProps {
  filters: InventoryFilters
  makes: string[]
  models: string[]
  fuels: string[]
  transmissions: string[]
  years: number[]
  priceSteps: number[]
  mileageSteps: number[]
  onChange: (patch: Partial<InventoryFilters>) => void
  onReset: () => void
  savedCount: number
  className?: string
}

function euro(value: number) {
  return `EUR ${value.toLocaleString('en-IE')}`
}

function km(value: number) {
  return `${value.toLocaleString('en-IE')} km`
}

export default function FiltersPanel({
  filters,
  makes,
  models,
  fuels,
  transmissions,
  years,
  priceSteps,
  mileageSteps,
  onChange,
  onReset,
  savedCount,
  className,
}: FiltersPanelProps) {
  return (
    <div className={`rounded-2xl border border-border bg-card/60 p-4 ${className || ''}`}>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-semibold text-foreground inline-flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-primary" />
          Filters
        </p>
        <Button variant="ghost" size="sm" onClick={onReset} className="h-8 px-2 text-xs">
          <RotateCcw className="mr-1.5 w-3.5 h-3.5" />
          Reset
        </Button>
      </div>

      <div className="space-y-3">
        <label className="block text-xs text-muted-foreground">
          Make
          <select
            value={filters.make}
            onChange={(event) => onChange({ make: event.target.value, model: '' })}
            className="mt-1 h-10 w-full rounded-lg border border-border bg-background/70 px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
          >
            <option value="">Any make</option>
            {makes.map((make) => (
              <option key={make} value={make}>
                {make}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs text-muted-foreground">
          Model
          <select
            value={filters.model}
            onChange={(event) => onChange({ model: event.target.value })}
            className="mt-1 h-10 w-full rounded-lg border border-border bg-background/70 px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
          >
            <option value="">Any model</option>
            {models.map((model) => (
              <option key={model} value={model}>
                {model}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs text-muted-foreground">
            Year from
            <select
              value={filters.yearMin}
              onChange={(event) => onChange({ yearMin: event.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-border bg-background/70 px-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
            >
              <option value="">Min</option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs text-muted-foreground">
            Year to
            <select
              value={filters.yearMax}
              onChange={(event) => onChange({ yearMax: event.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-border bg-background/70 px-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
            >
              <option value="">Max</option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs text-muted-foreground">
            Price from
            <select
              value={filters.priceMin}
              onChange={(event) => onChange({ priceMin: event.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-border bg-background/70 px-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
            >
              <option value="">Min</option>
              {priceSteps.map((price) => (
                <option key={price} value={price}>
                  {euro(price)}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs text-muted-foreground">
            Price to
            <select
              value={filters.priceMax}
              onChange={(event) => onChange({ priceMax: event.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-border bg-background/70 px-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
            >
              <option value="">Max</option>
              {priceSteps.map((price) => (
                <option key={price} value={price}>
                  {euro(price)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs text-muted-foreground">
            Mileage from
            <select
              value={filters.mileageMin}
              onChange={(event) => onChange({ mileageMin: event.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-border bg-background/70 px-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
            >
              <option value="">Min</option>
              {mileageSteps.map((mileage) => (
                <option key={mileage} value={mileage}>
                  {km(mileage)}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs text-muted-foreground">
            Mileage to
            <select
              value={filters.mileageMax}
              onChange={(event) => onChange({ mileageMax: event.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-border bg-background/70 px-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
            >
              <option value="">Max</option>
              {mileageSteps.map((mileage) => (
                <option key={mileage} value={mileage}>
                  {km(mileage)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs text-muted-foreground">
            Fuel
            <select
              value={filters.fuel}
              onChange={(event) => onChange({ fuel: event.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-border bg-background/70 px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
            >
              <option value="">Any fuel</option>
              {fuels.map((fuel) => (
                <option key={fuel} value={fuel}>
                  {fuel}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs text-muted-foreground">
            Transmission
            <select
              value={filters.transmission}
              onChange={(event) => onChange({ transmission: event.target.value })}
              className="mt-1 h-10 w-full rounded-lg border border-border bg-background/70 px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
            >
              <option value="">Any transmission</option>
              {transmissions.map((transmission) => (
                <option key={transmission} value={transmission}>
                  {transmission}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex items-center gap-2 rounded-lg border border-border px-3 py-2.5 text-sm text-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={filters.savedOnly}
            onChange={(event) => onChange({ savedOnly: event.target.checked })}
            className="accent-current"
          />
          Saved only
          <span className="text-xs text-muted-foreground ml-auto">({savedCount})</span>
        </label>
      </div>
    </div>
  )
}
