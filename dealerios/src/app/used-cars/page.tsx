'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Filter, Scale, X } from 'lucide-react'
import type { Vehicle } from '@/data/inventory'
import { dealerInfo } from '@/data/dealer'
import { calculateMonthlyPayment, DEFAULT_FINANCE_PARAMS, estimateMaxPriceFromMonthly } from '@/lib/finance'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import FiltersPanel, { type InventoryFilters } from '@/components/inventory/FiltersPanel'
import SortControl, { type SortOption } from '@/components/inventory/SortControl'
import VehicleCard from '@/components/inventory/VehicleCard'
import CompareDrawer from '@/components/inventory/CompareDrawer'
import StickyActions from '@/components/inventory/StickyActions'

type QuickFilter = 'NONE' | 'ELECTRIC' | 'HYBRID' | 'AUTOMATIC' | 'UNDER_25K' | 'NEW_IN'

const SAVED_KEY = 'pm_saved_vehicle_ids'
const COMPARE_KEY = 'pm_compare_vehicle_ids'

const quickFilterOptions: Array<{ value: QuickFilter; label: string }> = [
  { value: 'NONE', label: 'All' },
  { value: 'ELECTRIC', label: 'Electric' },
  { value: 'HYBRID', label: 'Hybrid' },
  { value: 'AUTOMATIC', label: 'Automatic' },
  { value: 'UNDER_25K', label: 'Under EUR 25k' },
  { value: 'NEW_IN', label: 'New in' },
]

function parseNumber(value: string): number | null {
  if (!value) return null
  const parsed = parseInt(value, 10)
  return Number.isNaN(parsed) ? null : parsed
}

function estimateMonthly(price: number): number {
  const deposit = Math.max(Math.round(price * (DEFAULT_FINANCE_PARAMS.depositPercent / 100)), DEFAULT_FINANCE_PARAMS.minDeposit)
  return calculateMonthlyPayment({
    price,
    deposit,
    termMonths: 60,
    apr: DEFAULT_FINANCE_PARAMS.apr,
  })
}

function compareBySort(a: Vehicle, b: Vehicle, sort: SortOption, indexMap: Map<string, number>) {
  if (sort === 'PRICE_ASC') {
    if (a.price !== b.price) return a.price - b.price
  }
  if (sort === 'PRICE_DESC') {
    if (a.price !== b.price) return b.price - a.price
  }
  if (sort === 'MILEAGE_ASC') {
    if (a.mileage !== b.mileage) return a.mileage - b.mileage
  }
  if (sort === 'NEWEST') {
    if (a.year !== b.year) return b.year - a.year
  }
  return (indexMap.get(a.id) || 0) - (indexMap.get(b.id) || 0)
}

export default function UsedCarsPage() {
  const searchParams = useSearchParams()
  const [allUsedVehicles, setAllUsedVehicles] = useState<Vehicle[]>([])

  useEffect(() => {
    fetch('/api/vehicles')
      .then((res) => res.json())
      .then((vehicles: Vehicle[]) => {
        setAllUsedVehicles(vehicles.filter((v) => v.condition === 'used').sort((a, b) => b.year - a.year))
      })
      .catch((err) => console.error('Failed to load vehicles:', err))
  }, [])
  const vehicleIndexMap = useMemo(() => new Map(allUsedVehicles.map((vehicle, index) => [vehicle.id, index])), [allUsedVehicles])

  const [filters, setFilters] = useState<InventoryFilters>(() => {
    const monthlyMax = searchParams.get('monthlyMax') || searchParams.get('monthly')
    const monthlyBudgetToPrice = monthlyMax
      ? estimateMaxPriceFromMonthly({
          monthly: parseInt(monthlyMax, 10),
          deposit: parseInt(searchParams.get('deposit') || '2000', 10),
          termMonths: parseInt(searchParams.get('term') || '48', 10),
          apr: parseFloat(searchParams.get('apr') || `${DEFAULT_FINANCE_PARAMS.apr}`),
        })
      : null

    return {
      make: searchParams.get('make') || '',
      model: searchParams.get('model') || '',
      fuel: searchParams.get('fuel') || '',
      transmission: searchParams.get('transmission') || '',
      yearMin: '',
      yearMax: '',
      priceMin: searchParams.get('priceMin') || '',
      priceMax: searchParams.get('priceMax') || (monthlyBudgetToPrice ? `${monthlyBudgetToPrice}` : ''),
      mileageMin: '',
      mileageMax: '',
      savedOnly: false,
    }
  })
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('NONE')
  const [sort, setSort] = useState<SortOption>('NEWEST')
  const [savedIds, setSavedIds] = useState<string[]>([])
  const [compareIds, setCompareIds] = useState<string[]>([])
  const [compareOpen, setCompareOpen] = useState(false)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [compareWarning, setCompareWarning] = useState('')

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]')
      const compare = JSON.parse(localStorage.getItem(COMPARE_KEY) || '[]')
      if (Array.isArray(saved)) setSavedIds(saved)
      if (Array.isArray(compare)) setCompareIds(compare.slice(0, 3))
    } catch {
      setSavedIds([])
      setCompareIds([])
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds))
  }, [savedIds])

  useEffect(() => {
    localStorage.setItem(COMPARE_KEY, JSON.stringify(compareIds))
    if (compareIds.length < 2) setCompareOpen(false)
  }, [compareIds])

  const years = useMemo(
    () => Array.from(new Set(allUsedVehicles.map((vehicle) => vehicle.year))).sort((a, b) => b - a),
    [allUsedVehicles]
  )

  const makes = useMemo(
    () => Array.from(new Set(allUsedVehicles.map((vehicle) => vehicle.make))).sort(),
    [allUsedVehicles]
  )

  const models = useMemo(() => {
    const filtered = filters.make ? allUsedVehicles.filter((vehicle) => vehicle.make === filters.make) : allUsedVehicles
    return Array.from(new Set(filtered.map((vehicle) => vehicle.model))).sort()
  }, [allUsedVehicles, filters.make])

  const fuels = useMemo(
    () => Array.from(new Set(allUsedVehicles.map((vehicle) => vehicle.fuel))).sort(),
    [allUsedVehicles]
  )

  const transmissions = useMemo(
    () => Array.from(new Set(allUsedVehicles.map((vehicle) => vehicle.transmission))).sort(),
    [allUsedVehicles]
  )

  const priceSteps = useMemo(() => {
    const min = Math.floor(Math.min(...allUsedVehicles.map((vehicle) => vehicle.price)) / 5000) * 5000
    const max = Math.ceil(Math.max(...allUsedVehicles.map((vehicle) => vehicle.price)) / 5000) * 5000
    const steps: number[] = []
    for (let value = min; value <= max; value += 5000) steps.push(value)
    return steps
  }, [allUsedVehicles])

  const mileageSteps = useMemo(() => {
    const max = Math.ceil(Math.max(...allUsedVehicles.map((vehicle) => vehicle.mileage)) / 10000) * 10000
    const steps: number[] = []
    for (let value = 0; value <= max; value += 10000) steps.push(value)
    return steps
  }, [allUsedVehicles])

  const newestYear = years[0] || new Date().getFullYear()

  const filteredVehicles = useMemo(() => {
    const yearMin = parseNumber(filters.yearMin)
    const yearMax = parseNumber(filters.yearMax)
    const priceMin = parseNumber(filters.priceMin)
    const priceMax = parseNumber(filters.priceMax)
    const mileageMin = parseNumber(filters.mileageMin)
    const mileageMax = parseNumber(filters.mileageMax)

    let results = allUsedVehicles.filter((vehicle) => {
      if (filters.savedOnly && !savedIds.includes(vehicle.id)) return false
      if (filters.make && vehicle.make !== filters.make) return false
      if (filters.model && vehicle.model !== filters.model) return false
      if (filters.fuel && vehicle.fuel !== filters.fuel) return false
      if (filters.transmission && vehicle.transmission !== filters.transmission) return false
      if (yearMin !== null && vehicle.year < yearMin) return false
      if (yearMax !== null && vehicle.year > yearMax) return false
      if (priceMin !== null && vehicle.price < priceMin) return false
      if (priceMax !== null && vehicle.price > priceMax) return false
      if (mileageMin !== null && vehicle.mileage < mileageMin) return false
      if (mileageMax !== null && vehicle.mileage > mileageMax) return false
      return true
    })

    if (quickFilter === 'ELECTRIC') results = results.filter((vehicle) => vehicle.fuel === 'Electric')
    if (quickFilter === 'HYBRID') results = results.filter((vehicle) => vehicle.fuel === 'Hybrid' || vehicle.fuel === 'Plug-in Hybrid')
    if (quickFilter === 'AUTOMATIC') results = results.filter((vehicle) => vehicle.transmission === 'Automatic')
    if (quickFilter === 'UNDER_25K') results = results.filter((vehicle) => vehicle.price < 25000)
    if (quickFilter === 'NEW_IN') results = results.filter((vehicle) => vehicle.year >= newestYear - 1)

    return [...results].sort((a, b) => compareBySort(a, b, sort, vehicleIndexMap))
  }, [allUsedVehicles, filters, newestYear, quickFilter, savedIds, sort, vehicleIndexMap])

  const monthlyById = useMemo(() => {
    const map: Record<string, number> = {}
    allUsedVehicles.forEach((vehicle) => {
      map[vehicle.id] = estimateMonthly(vehicle.price)
    })
    return map
  }, [allUsedVehicles])

  const compareVehicles = useMemo(() => {
    const compareSet = new Set(compareIds)
    return allUsedVehicles.filter((vehicle) => compareSet.has(vehicle.id))
  }, [allUsedVehicles, compareIds])

  const activeFilterCount = useMemo(() => {
    return Object.entries(filters).filter(([key, value]) => key !== 'savedOnly' ? value !== '' : value).length + (quickFilter !== 'NONE' ? 1 : 0)
  }, [filters, quickFilter])

  function updateFilters(patch: Partial<InventoryFilters>) {
    setFilters((current) => ({ ...current, ...patch }))
  }

  function resetFilters() {
    setFilters({
      make: '',
      model: '',
      fuel: '',
      transmission: '',
      yearMin: '',
      yearMax: '',
      priceMin: '',
      priceMax: '',
      mileageMin: '',
      mileageMax: '',
      savedOnly: false,
    })
    setQuickFilter('NONE')
  }

  function toggleSaved(id: string) {
    setSavedIds((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]))
  }

  function toggleCompare(id: string) {
    setCompareWarning('')
    setCompareIds((current) => {
      if (current.includes(id)) return current.filter((value) => value !== id)
      if (current.length >= 3) {
        setCompareWarning('You can compare up to 3 vehicles.')
        setTimeout(() => setCompareWarning(''), 2400)
        return current
      }
      const next = [...current, id]
      if (next.length >= 2) setCompareOpen(true)
      return next
    })
  }

  function clearCompare() {
    setCompareIds([])
    setCompareOpen(false)
  }

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-8">
      <section className="border-b border-border py-12 md:py-14">
        <div className="max-w-6xl mx-auto px-4">
          <p className="eyebrow mb-2">Browse stock</p>
          <h1 className="text-3xl md:text-4xl font-semibold text-foreground mb-2">Used cars</h1>
          <p className="text-sm text-muted-foreground">Compare, shortlist and enquire in seconds.</p>
        </div>
      </section>

      <section className="py-8 md:py-10">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <p className="text-sm text-muted-foreground">
                {filteredVehicles.length} {filteredVehicles.length === 1 ? 'vehicle' : 'vehicles'}
              </p>
              {activeFilterCount > 0 && (
                <span className="text-xs px-2 py-1 rounded-full border border-border text-muted-foreground">
                  {activeFilterCount} active
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden h-10"
              >
                <Filter className="mr-1.5 w-4 h-4" />
                Filters
              </Button>
              <SortControl value={sort} onChange={setSort} />
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-5">
            {quickFilterOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setQuickFilter(option.value)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                  quickFilter === option.value
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-card/50 text-muted-foreground border-border hover:text-foreground hover:border-foreground/20'
                }`}
              >
                {option.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => updateFilters({ savedOnly: !filters.savedOnly })}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                filters.savedOnly
                  ? 'bg-primary/10 text-primary border-primary/40'
                  : 'bg-card/50 text-muted-foreground border-border hover:text-foreground hover:border-foreground/20'
              }`}
            >
              Saved ({savedIds.length})
            </button>
          </div>

          <div className="flex items-start gap-6">
            <aside className="hidden lg:block w-[280px] shrink-0 sticky top-24">
              <FiltersPanel
                filters={filters}
                makes={makes}
                models={models}
                fuels={fuels}
                transmissions={transmissions}
                years={years}
                priceSteps={priceSteps}
                mileageSteps={mileageSteps}
                onChange={updateFilters}
                onReset={resetFilters}
                savedCount={savedIds.length}
              />
            </aside>

            <div className="flex-1">
              {compareWarning && (
                <div className="mb-3 rounded-lg border border-border bg-card/70 px-3 py-2 text-xs text-muted-foreground">
                  {compareWarning}
                </div>
              )}

              {filteredVehicles.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filteredVehicles.map((vehicle) => (
                      <VehicleCard
                        key={vehicle.id}
                        vehicle={vehicle}
                        monthlyEstimate={monthlyById[vehicle.id]}
                        isSaved={savedIds.includes(vehicle.id)}
                        isCompared={compareIds.includes(vehicle.id)}
                        compareDisabled={!compareIds.includes(vehicle.id) && compareIds.length >= 3}
                        onToggleSave={toggleSaved}
                        onToggleCompare={toggleCompare}
                      />
                    ))}
                  </div>

                  <p className="text-xs text-muted-foreground mt-4">
                    Monthly payment is an estimate only (10% deposit, 60 months, {DEFAULT_FINANCE_PARAMS.apr}% APR). Final rates subject to approval.
                  </p>
                </>
              ) : (
                <div className="text-center py-16 rounded-2xl border border-border bg-card/40">
                  <p className="text-lg text-foreground mb-2">No matches found</p>
                  <p className="text-sm text-muted-foreground mb-5">Try widening your filters.</p>
                  <Button onClick={resetFilters}>Reset filters</Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {compareIds.length >= 2 && (
        <button
          type="button"
          onClick={() => setCompareOpen(true)}
          className="fixed z-30 left-1/2 -translate-x-1/2 bottom-[82px] md:left-auto md:right-6 md:translate-x-0 md:bottom-24 rounded-full px-4 h-11 border border-border bg-background/92 backdrop-blur-xl text-sm font-medium text-foreground inline-flex items-center gap-2"
        >
          <Scale className="w-4 h-4 text-primary" />
          Compare ({compareIds.length})
        </button>
      )}

      <CompareDrawer
        open={compareOpen}
        vehicles={compareVehicles}
        monthlyById={monthlyById}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => setCompareIds((current) => current.filter((value) => value !== id))}
        onClear={clearCompare}
      />

      <StickyActions phone={dealerInfo.contact.phone} whatsapp={dealerInfo.contact.whatsapp} />

      <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
        <SheetContent side="bottom" className="h-[78vh] overflow-y-auto p-4 pt-8">
          <FiltersPanel
            filters={filters}
            makes={makes}
            models={models}
            fuels={fuels}
            transmissions={transmissions}
            years={years}
            priceSteps={priceSteps}
            mileageSteps={mileageSteps}
            onChange={updateFilters}
            onReset={resetFilters}
            savedCount={savedIds.length}
            className="border-none bg-transparent p-0"
          />
          <div className="mt-4">
            <Button className="w-full" onClick={() => setMobileFiltersOpen(false)}>
              Apply filters
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
