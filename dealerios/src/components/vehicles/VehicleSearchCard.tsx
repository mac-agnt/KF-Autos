'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { vehicles } from '@/data/inventory'
import {
  generatePriceRanges,
  generateMonthlyBudgetRanges,
  generateTermOptions,
  DEFAULT_FINANCE_PARAMS,
  calculateSuggestedDeposit,
} from '@/lib/finance'

type SearchMode = 'cash' | 'monthly'

interface PopularSearch {
  make: string
  model: string
  label: string
}

const POPULAR_SEARCHES: PopularSearch[] = [
  { make: 'Volkswagen', model: 'Golf', label: 'VW Golf' },
  { make: 'Audi', model: 'A3', label: 'Audi A3' },
  { make: 'Toyota', model: 'Corolla', label: 'Toyota Corolla' },
  { make: 'Hyundai', model: 'Tucson', label: 'Hyundai Tucson' },
]

export default function VehicleSearchCard() {
  const router = useRouter()
  
  // Search state
  const [mode, setMode] = useState<SearchMode>('cash')
  const [selectedMake, setSelectedMake] = useState<string>('')
  const [selectedModel, setSelectedModel] = useState<string>('')
  
  // Cash mode state
  const [priceFrom, setPriceFrom] = useState<string>('')
  const [priceTo, setPriceTo] = useState<string>('')
  
  // Monthly mode state
  const [monthlyFrom, setMonthlyFrom] = useState<string>('')
  const [monthlyTo, setMonthlyTo] = useState<string>('')
  const [deposit, setDeposit] = useState<string>('2000')
  const [term, setTerm] = useState<string>('48')
  
  // Derive makes from inventory
  const makes = useMemo(() => {
    const uniqueMakes = Array.from(new Set(vehicles.map((v) => v.make))).sort()
    return uniqueMakes
  }, [])
  
  // Derive models from selected make
  const models = useMemo(() => {
    if (!selectedMake) return []
    const filteredModels = vehicles
      .filter((v) => v.make === selectedMake)
      .map((v) => v.model)
    return Array.from(new Set(filteredModels)).sort()
  }, [selectedMake])
  
  // Generate price ranges from inventory
  const priceRanges = useMemo(() => {
    const prices = vehicles.map((v) => v.price)
    const minPrice = Math.min(...prices)
    const maxPrice = Math.max(...prices)
    return generatePriceRanges(minPrice, maxPrice)
  }, [])
  
  const monthlyBudgetRanges = generateMonthlyBudgetRanges()
  const termOptions = generateTermOptions()
  
  // Compute inventory count (rounded to nearest 50+)
  const inventoryCount = useMemo(() => {
    const count = vehicles.length
    const rounded = Math.floor(count / 50) * 50
    return rounded > 0 ? `${rounded}+` : count.toString()
  }, [])
  
  // Handle make change
  const handleMakeChange = (make: string) => {
    setSelectedMake(make)
    setSelectedModel('') // Reset model when make changes
  }
  
  // Handle popular search click
  const handlePopularSearch = (search: PopularSearch) => {
    setSelectedMake(search.make)
    setSelectedModel(search.model)
    // Trigger search after a brief delay to allow state to update
    setTimeout(() => {
      handleSearch(search.make, search.model)
    }, 100)
  }
  
  // Handle search
  const handleSearch = (make?: string, model?: string) => {
    const params = new URLSearchParams()
    
    const searchMake = make || selectedMake
    const searchModel = model || selectedModel
    
    if (searchMake) params.set('make', searchMake)
    if (searchModel) params.set('model', searchModel)
    params.set('mode', mode)
    
    if (mode === 'cash') {
      if (priceFrom) params.set('priceMin', priceFrom)
      if (priceTo) params.set('priceMax', priceTo)
    } else {
      if (monthlyFrom) params.set('monthlyMin', monthlyFrom)
      if (monthlyTo) params.set('monthlyMax', monthlyTo)
      if (deposit) params.set('deposit', deposit)
      if (term) params.set('term', term)
      params.set('apr', DEFAULT_FINANCE_PARAMS.apr.toString())
    }
    
    router.push(`/used-cars?${params.toString()}`)
  }
  
  return (
    <section className="relative bg-gradient-to-br from-primary/[0.04] via-primary/[0.02] to-transparent overflow-hidden">
      {/* Subtle geometric overlay */}
      <div className="absolute inset-0 opacity-[0.015]">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary rounded-full blur-3xl" />
      </div>
      
      <div className="relative container mx-auto px-4 py-16 md:py-20">
        {/* Search Card */}
        <div className="max-w-4xl mx-auto">
          <div className="panel-edgelit p-8 md:p-10 lg:p-12">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-1">
                  Find your next car
                </h2>
              </div>
              <div className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{inventoryCount}</span> Cars to Choose From
              </div>
            </div>
            
            {/* Mode Toggle - Enhanced Switch Design */}
            <div className="mb-6 flex items-center justify-center gap-4">
              <button
                onClick={() => setMode('cash')}
                className={`
                  text-sm font-medium transition-colors duration-200
                  ${mode === 'cash' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}
                `}
                aria-pressed={mode === 'cash'}
              >
                Cash Price
              </button>
              
              {/* Toggle Switch */}
              <button
                onClick={() => setMode(mode === 'cash' ? 'monthly' : 'cash')}
                className="relative inline-flex h-8 w-16 items-center rounded-full bg-secondary border border-border transition-all duration-300 hover:border-primary/30 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:ring-offset-2 focus:ring-offset-background"
                role="switch"
                aria-checked={mode === 'monthly'}
                aria-label="Toggle between cash and monthly pricing"
              >
                <span
                  className={`
                    inline-block h-6 w-6 transform rounded-full bg-primary shadow-lg transition-all duration-300 ease-out
                    ${mode === 'monthly' ? 'translate-x-9' : 'translate-x-1'}
                  `}
                >
                  <span className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/20 to-transparent" />
                </span>
              </button>
              
              <button
                onClick={() => setMode('monthly')}
                className={`
                  text-sm font-medium transition-colors duration-200
                  ${mode === 'monthly' ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}
                `}
                aria-pressed={mode === 'monthly'}
              >
                Monthly Price
              </button>
            </div>
            
            {/* Search Fields */}
            <div className="space-y-4 mb-6">
              {/* Make & Model Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="make" className="sr-only">
                    Make
                  </label>
                  <Select value={selectedMake} onValueChange={handleMakeChange}>
                    <SelectTrigger id="make" className="h-12">
                      <SelectValue placeholder="All Makes" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Makes</SelectItem>
                      {makes.map((make) => (
                        <SelectItem key={make} value={make}>
                          {make}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label htmlFor="model" className="sr-only">
                    Model
                  </label>
                  <Select
                    value={selectedModel}
                    onValueChange={setSelectedModel}
                    disabled={!selectedMake || models.length === 0}
                  >
                    <SelectTrigger id="model" className="h-12">
                      <SelectValue
                        placeholder={
                          !selectedMake
                            ? 'Select make first'
                            : models.length === 0
                            ? 'No models available'
                            : 'All Models'
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Models</SelectItem>
                      {models.map((model) => (
                        <SelectItem key={model} value={model}>
                          {model}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              {/* Conditional Fields: Cash Mode */}
              {mode === 'cash' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="priceFrom" className="sr-only">
                      Price From
                    </label>
                    <Select value={priceFrom} onValueChange={setPriceFrom}>
                      <SelectTrigger id="priceFrom" className="h-12">
                        <SelectValue placeholder="Price From" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any Price</SelectItem>
                        {priceRanges.map((range) => (
                          <SelectItem key={range.value} value={range.value.toString()}>
                            {range.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label htmlFor="priceTo" className="sr-only">
                      Price To
                    </label>
                    <Select value={priceTo} onValueChange={setPriceTo}>
                      <SelectTrigger id="priceTo" className="h-12">
                        <SelectValue placeholder="Price To" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any Price</SelectItem>
                        {priceRanges.map((range) => (
                          <SelectItem key={range.value} value={range.value.toString()}>
                            {range.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
              
              {/* Conditional Fields: Monthly Mode */}
              {mode === 'monthly' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="monthlyFrom" className="sr-only">
                        Monthly Budget From
                      </label>
                      <Select value={monthlyFrom} onValueChange={setMonthlyFrom}>
                        <SelectTrigger id="monthlyFrom" className="h-12">
                          <SelectValue placeholder="Monthly From" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="any">Any Budget</SelectItem>
                          {monthlyBudgetRanges.map((range) => (
                            <SelectItem key={range.value} value={range.value.toString()}>
                              {range.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label htmlFor="monthlyTo" className="sr-only">
                        Monthly Budget To
                      </label>
                      <Select value={monthlyTo} onValueChange={setMonthlyTo}>
                        <SelectTrigger id="monthlyTo" className="h-12">
                          <SelectValue placeholder="Monthly To" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="any">Any Budget</SelectItem>
                          {monthlyBudgetRanges.map((range) => (
                            <SelectItem key={range.value} value={range.value.toString()}>
                              {range.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="deposit" className="block text-sm font-medium text-foreground mb-2">
                        Deposit
                      </label>
                      <Input
                        id="deposit"
                        type="number"
                        value={deposit}
                        onChange={(e) => setDeposit(e.target.value)}
                        placeholder="2000"
                        min="500"
                        step="100"
                        className="h-12"
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="term" className="block text-sm font-medium text-foreground mb-2">
                        Term
                      </label>
                      <Select value={term} onValueChange={setTerm}>
                        <SelectTrigger id="term" className="h-12">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {termOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value.toString()}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  {/* Disclaimer */}
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Monthly estimates are illustrative based on {DEFAULT_FINANCE_PARAMS.apr}% representative APR. 
                    Final figures depend on lender terms and approval.
                  </p>
                </>
              )}
            </div>
            
            {/* Search Button */}
            <Button
              onClick={() => handleSearch()}
              size="xl"
              className="w-full h-14 text-base font-semibold"
            >
              <Search className="mr-2 w-5 h-5" />
              SEARCH
            </Button>
            
            {/* Popular Searches */}
            <div className="mt-8 pt-6 border-t border-border">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
                Popular searches
              </p>
              <div className="flex flex-wrap gap-3">
                {POPULAR_SEARCHES.map((search) => (
                  <button
                    key={search.label}
                    onClick={() => handlePopularSearch(search)}
                    className="text-sm text-foreground hover:text-primary underline underline-offset-4 transition-colors duration-200 press-feedback"
                  >
                    {search.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
