'use client'

import { useMemo, useState } from 'react'
import { ChevronRight, Search } from 'lucide-react'
import { useRouter } from 'next/navigation'
import BottomSheet from '@/components/ui/BottomSheet'
import InventorySearchForm, { InventorySearchFilters } from '@/components/search/InventorySearchForm'

const INITIAL_FILTERS: InventorySearchFilters = {
  make: '',
  model: '',
  year: '',
  priceMax: '',
  fuel: '',
  transmission: '',
}

function buildSearchUrl(filters: InventorySearchFilters) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value)
  })
  return params.toString() ? `/used-cars?${params.toString()}` : '/used-cars'
}

export default function HeroInventorySearch() {
  const [open, setOpen] = useState(false)
  const [filters, setFilters] = useState<InventorySearchFilters>(INITIAL_FILTERS)
  const router = useRouter()

  const summary = useMemo(() => {
    const make = filters.make || 'Any make'
    const model = filters.model || 'Any model'
    const budget = filters.priceMax ? `Up to EUR ${Number(filters.priceMax).toLocaleString('en-IE')}` : 'Any budget'
    return `${make} · ${model} · ${budget}`
  }, [filters.make, filters.model, filters.priceMax])

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setOpen(false)
    router.push(buildSearchUrl(filters))
  }

  const onReset = () => setFilters(INITIAL_FILTERS)

  return (
    <>
      <form
        action="/used-cars"
        method="get"
        onSubmit={onSubmit}
        className="hidden md:block liquidGlass rounded-[28px] p-4 md:p-5"
        aria-label="Inventory search"
      >
        <div className="flex items-center justify-between mb-3">
          <p className="text-[0.7rem] tracking-[0.12em] uppercase text-muted-foreground/90 font-medium">
            Inventory Search
          </p>
        </div>

        <InventorySearchForm filters={filters} onChange={setFilters} idPrefix="hero-desktop" />

        <div className="mt-3 flex justify-end">
          <button
            type="submit"
            className="h-11 min-w-[11rem] rounded-xl bg-primary text-primary-foreground text-sm font-semibold tracking-[0.08em] uppercase transition-all duration-200 hover:opacity-95 hover:shadow-[0_0_24px_-10px_hsl(var(--primary)/0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span className="inline-flex items-center justify-center gap-2">
              <Search className="w-4 h-4" />
              Search
            </span>
          </button>
        </div>
      </form>

      <div className="md:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="liquidGlass w-full rounded-2xl px-4 py-3 text-left"
          aria-label="Search inventory"
        >
          <span className="flex items-center justify-between text-foreground">
            <span className="inline-flex items-center gap-2 text-sm font-medium">
              <Search className="w-4 h-4" />
              Search inventory
            </span>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </span>
          <span className="mt-1 block text-xs text-muted-foreground truncate">{summary}</span>
        </button>
      </div>

      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title="Inventory search"
        footer={
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onReset}
              className="h-11 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted/35"
            >
              Reset
            </button>
            <button
              type="submit"
              form="hero-mobile-search-form"
              className="h-11 rounded-xl bg-primary text-primary-foreground text-sm font-semibold tracking-[0.08em] uppercase"
            >
              Search
            </button>
          </div>
        }
      >
        <form id="hero-mobile-search-form" onSubmit={onSubmit} className="space-y-4">
          <InventorySearchForm filters={filters} onChange={setFilters} idPrefix="hero-mobile" compact />
        </form>
      </BottomSheet>
    </>
  )
}
