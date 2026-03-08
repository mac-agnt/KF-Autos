import { Search } from 'lucide-react'
import { getUsedVehicles } from '@/data/inventory'

function formatEuro(value: number) {
  return `EUR ${value.toLocaleString('en-IE')}`
}

export default function InventoryHeroSearch() {
  const usedVehicles = getUsedVehicles()

  const makes = Array.from(new Set(usedVehicles.map((v) => v.make))).sort()
  const models = Array.from(new Set(usedVehicles.map((v) => v.model))).sort()
  const years = Array.from(new Set(usedVehicles.map((v) => v.year))).sort((a, b) => b - a)
  const fuels = Array.from(new Set(usedVehicles.map((v) => v.fuel))).sort()
  const transmissions = Array.from(new Set(usedVehicles.map((v) => v.transmission))).sort()
  const maxPrice = Math.max(...usedVehicles.map((v) => v.price))
  const priceSteps = [10000, 15000, 20000, 25000, 30000, 40000, 50000].filter((p) => p <= maxPrice)

  return (
    <form
      action="/used-cars"
      method="get"
      className="liquidGlass rounded-[28px] p-4 md:p-5"
      aria-label="Inventory search"
    >
      <div className="flex items-center justify-between mb-3">
        <p className="text-[0.7rem] tracking-[0.12em] uppercase text-muted-foreground/90 font-medium">
          Inventory Search
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-7 gap-3">
        <div className="liquidFieldGroup">
          <label htmlFor="hero-make">Make</label>
          <select id="hero-make" name="make" className="liquidField">
            <option value="">Any make</option>
            {makes.map((make) => (
              <option key={make} value={make}>
                {make}
              </option>
            ))}
          </select>
        </div>

        <div className="liquidFieldGroup">
          <label htmlFor="hero-model">Model</label>
          <select id="hero-model" name="model" className="liquidField">
            <option value="">Any model</option>
            {models.map((model) => (
              <option key={model} value={model}>
                {model}
              </option>
            ))}
          </select>
        </div>

        <div className="liquidFieldGroup">
          <label htmlFor="hero-year">Year</label>
          <select id="hero-year" name="year" className="liquidField">
            <option value="">Any year</option>
            {years.map((year) => (
              <option key={year} value={year.toString()}>
                {year}
              </option>
            ))}
          </select>
        </div>

        <div className="liquidFieldGroup">
          <label htmlFor="hero-price">Price</label>
          <select id="hero-price" name="priceMax" className="liquidField">
            <option value="">Any budget</option>
            {priceSteps.map((price) => (
              <option key={price} value={price.toString()}>
                Up to {formatEuro(price)}
              </option>
            ))}
          </select>
        </div>

        <div className="liquidFieldGroup">
          <label htmlFor="hero-fuel">Fuel</label>
          <select id="hero-fuel" name="fuel" className="liquidField">
            <option value="">Any fuel</option>
            {fuels.map((fuel) => (
              <option key={fuel} value={fuel}>
                {fuel}
              </option>
            ))}
          </select>
        </div>

        <div className="liquidFieldGroup">
          <label htmlFor="hero-transmission">Transmission</label>
          <select id="hero-transmission" name="transmission" className="liquidField">
            <option value="">Any transmission</option>
            {transmissions.map((transmission) => (
              <option key={transmission} value={transmission}>
                {transmission}
              </option>
            ))}
          </select>
        </div>

        <div className="pt-[1.15rem]">
          <button
            type="submit"
            className="h-11 w-full rounded-xl bg-primary text-primary-foreground text-sm font-semibold tracking-[0.08em] uppercase transition-all duration-200 hover:opacity-95 hover:shadow-[0_0_24px_-10px_hsl(var(--primary)/0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span className="inline-flex items-center justify-center gap-2">
              <Search className="w-4 h-4" />
              Search
            </span>
          </button>
        </div>
      </div>
    </form>
  )
}
