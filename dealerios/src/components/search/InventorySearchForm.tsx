import { getUsedVehicles } from '@/data/inventory'

export type InventorySearchFilters = {
  make: string
  model: string
  year: string
  priceMax: string
  fuel: string
  transmission: string
}

interface InventorySearchFormProps {
  filters: InventorySearchFilters
  onChange: (next: InventorySearchFilters) => void
  idPrefix: string
  compact?: boolean
}

function formatEuro(value: number) {
  return `EUR ${value.toLocaleString('en-IE')}`
}

export default function InventorySearchForm({
  filters,
  onChange,
  idPrefix,
  compact = false,
}: InventorySearchFormProps) {
  const usedVehicles = getUsedVehicles()
  const makes = Array.from(new Set(usedVehicles.map((v) => v.make))).sort()
  const models = Array.from(new Set(usedVehicles.map((v) => v.model))).sort()
  const years = Array.from(new Set(usedVehicles.map((v) => v.year))).sort((a, b) => b - a)
  const fuels = Array.from(new Set(usedVehicles.map((v) => v.fuel))).sort()
  const transmissions = Array.from(new Set(usedVehicles.map((v) => v.transmission))).sort()
  const maxPrice = Math.max(...usedVehicles.map((v) => v.price))
  const priceSteps = [10000, 15000, 20000, 25000, 30000, 40000, 50000].filter((p) => p <= maxPrice)

  const gridClasses = compact
    ? 'grid grid-cols-1 sm:grid-cols-2 gap-3'
    : 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-7 gap-3'

  return (
    <div className={gridClasses}>
      <div className="liquidFieldGroup">
        <label htmlFor={`${idPrefix}-make`}>Make</label>
        <select
          id={`${idPrefix}-make`}
          name="make"
          className="liquidField"
          value={filters.make}
          onChange={(event) => onChange({ ...filters, make: event.target.value })}
        >
          <option value="">Any make</option>
          {makes.map((make) => (
            <option key={make} value={make}>
              {make}
            </option>
          ))}
        </select>
      </div>

      <div className="liquidFieldGroup">
        <label htmlFor={`${idPrefix}-model`}>Model</label>
        <select
          id={`${idPrefix}-model`}
          name="model"
          className="liquidField"
          value={filters.model}
          onChange={(event) => onChange({ ...filters, model: event.target.value })}
        >
          <option value="">Any model</option>
          {models.map((model) => (
            <option key={model} value={model}>
              {model}
            </option>
          ))}
        </select>
      </div>

      <div className="liquidFieldGroup">
        <label htmlFor={`${idPrefix}-year`}>Year</label>
        <select
          id={`${idPrefix}-year`}
          name="year"
          className="liquidField"
          value={filters.year}
          onChange={(event) => onChange({ ...filters, year: event.target.value })}
        >
          <option value="">Any year</option>
          {years.map((year) => (
            <option key={year} value={year.toString()}>
              {year}
            </option>
          ))}
        </select>
      </div>

      <div className="liquidFieldGroup">
        <label htmlFor={`${idPrefix}-price`}>Price</label>
        <select
          id={`${idPrefix}-price`}
          name="priceMax"
          className="liquidField"
          value={filters.priceMax}
          onChange={(event) => onChange({ ...filters, priceMax: event.target.value })}
        >
          <option value="">Any budget</option>
          {priceSteps.map((price) => (
            <option key={price} value={price.toString()}>
              Up to {formatEuro(price)}
            </option>
          ))}
        </select>
      </div>

      <div className="liquidFieldGroup">
        <label htmlFor={`${idPrefix}-fuel`}>Fuel</label>
        <select
          id={`${idPrefix}-fuel`}
          name="fuel"
          className="liquidField"
          value={filters.fuel}
          onChange={(event) => onChange({ ...filters, fuel: event.target.value })}
        >
          <option value="">Any fuel</option>
          {fuels.map((fuel) => (
            <option key={fuel} value={fuel}>
              {fuel}
            </option>
          ))}
        </select>
      </div>

      <div className="liquidFieldGroup">
        <label htmlFor={`${idPrefix}-transmission`}>Transmission</label>
        <select
          id={`${idPrefix}-transmission`}
          name="transmission"
          className="liquidField"
          value={filters.transmission}
          onChange={(event) => onChange({ ...filters, transmission: event.target.value })}
        >
          <option value="">Any transmission</option>
          {transmissions.map((transmission) => (
            <option key={transmission} value={transmission}>
              {transmission}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
