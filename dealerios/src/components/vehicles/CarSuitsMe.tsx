'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Car, Fuel, Euro, Search } from 'lucide-react'
import { 
  estimateMaxPriceFromMonthly, 
  formatCurrency,
  DEFAULT_FINANCE_PARAMS 
} from '@/lib/finance'
import { vehicles } from '@/data/inventory'

type PaymentMode = 'finance' | 'cash'
type BodyType = 'Hatchback' | 'SUV' | 'MPV' | 'Saloon' | 'Estate' | 'Coupe'
type FuelType = 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid' | 'Plug-in Hybrid'

export default function CarSuitsMe() {
  const router = useRouter()
  
  // State
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('finance')
  const [selectedBodyTypes, setSelectedBodyTypes] = useState<BodyType[]>([])
  const [selectedFuelType, setSelectedFuelType] = useState<FuelType | ''>('')
  const [maxPrice, setMaxPrice] = useState<number>(20000)
  const [monthlyPayment, setMonthlyPayment] = useState<number>(400)

  // Body type options with icons
  const bodyTypeOptions: BodyType[] = ['Hatchback', 'SUV', 'MPV', 'Saloon']

  // Fuel type options
  const fuelTypeOptions: FuelType[] = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'Plug-in Hybrid']

  // Calculate budget based on mode
  const calculatedBudget = useMemo(() => {
    if (paymentMode === 'cash') {
      return maxPrice
    } else {
      // Calculate max price from monthly payment
      return estimateMaxPriceFromMonthly({
        monthly: monthlyPayment,
        deposit: DEFAULT_FINANCE_PARAMS.deposit,
        termMonths: DEFAULT_FINANCE_PARAMS.termMonths,
        apr: DEFAULT_FINANCE_PARAMS.apr,
      })
    }
  }, [paymentMode, maxPrice, monthlyPayment])

  // Toggle body type selection
  const toggleBodyType = (type: BodyType) => {
    setSelectedBodyTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    )
  }

  // Handle search
  const handleSearch = () => {
    const params = new URLSearchParams()
    
    // Add body types
    if (selectedBodyTypes.length > 0) {
      params.set('bodyType', selectedBodyTypes.join(','))
    }
    
    // Add fuel type
    if (selectedFuelType) {
      params.set('fuel', selectedFuelType)
    }
    
    // Add price range
    params.set('maxPrice', calculatedBudget.toString())
    
    // Add payment mode
    if (paymentMode === 'finance') {
      params.set('monthly', monthlyPayment.toString())
    }
    
    router.push(`/used-cars?${params.toString()}`)
  }

  // Monthly payment options
  const monthlyOptions = [50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 850, 900, 950, 1000]
  
  // Cash price options
  const priceOptions = Array.from({ length: 11 }, (_, i) => (i + 1) * 5000)

  return (
    <section className="section-py-sm bg-gradient-to-br from-card/50 via-background to-background border-y border-border">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-10">
            <p className="eyebrow mb-3">Car Calculator</p>
            <h2 className="text-foreground mb-3">What Car Suits Me?</h2>
            <p className="text-muted-foreground">
              Adjust your choice and budget with our calculator.
            </p>
          </div>

          {/* Main Calculator Card */}
          <div className="panel-edgelit p-6 md:p-8 lg:p-10">
            {/* Payment Mode Toggle */}
            <div className="flex items-center justify-center gap-8 mb-10 pb-8 border-b border-border">
              <button
                onClick={() => setPaymentMode('finance')}
                className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                  paymentMode === 'finance' 
                    ? 'text-primary' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                  paymentMode === 'finance' 
                    ? 'border-primary' 
                    : 'border-muted-foreground'
                }`}>
                  {paymentMode === 'finance' && (
                    <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                  )}
                </div>
                Finance
              </button>
              
              <button
                onClick={() => setPaymentMode('cash')}
                className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                  paymentMode === 'cash' 
                    ? 'text-primary' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                  paymentMode === 'cash' 
                    ? 'border-primary' 
                    : 'border-muted-foreground'
                }`}>
                  {paymentMode === 'cash' && (
                    <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                  )}
                </div>
                Cash
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column - Body Type Selection */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-4">
                  Select type of car would you like?
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {bodyTypeOptions.map((type) => (
                    <button
                      key={type}
                      onClick={() => toggleBodyType(type)}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        selectedBodyTypes.includes(type)
                          ? 'border-primary bg-primary/5'
                          : 'border-border bg-card hover:border-primary/50'
                      }`}
                    >
                      <div className="flex flex-col items-center gap-2">
                        <Car className="w-8 h-8 text-muted-foreground" />
                        <span className="text-xs font-medium text-foreground">
                          {type}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Middle Column - Fuel Type & Payment */}
              <div className="space-y-6">
                {/* Fuel Type */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-3">
                    Fuel Type
                  </label>
                  <div className="relative">
                    <Fuel className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <select
                      value={selectedFuelType}
                      onChange={(e) => setSelectedFuelType(e.target.value as FuelType | '')}
                      className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                    >
                      <option value="">Choose type</option>
                      {fuelTypeOptions.map((fuel) => (
                        <option key={fuel} value={fuel}>
                          {fuel}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Monthly Payment or Max Price */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-3">
                    {paymentMode === 'finance' ? 'Monthly Payment' : 'Max Price'}
                  </label>
                  <div className="relative">
                    <Euro className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <select
                      value={paymentMode === 'finance' ? monthlyPayment : maxPrice}
                      onChange={(e) => {
                        if (paymentMode === 'finance') {
                          setMonthlyPayment(Number(e.target.value))
                        } else {
                          setMaxPrice(Number(e.target.value))
                        }
                      }}
                      className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none cursor-pointer"
                    >
                      {paymentMode === 'finance' ? (
                        monthlyOptions.map((amount) => (
                          <option key={amount} value={amount}>
                            €{amount}
                          </option>
                        ))
                      ) : (
                        priceOptions.map((price) => (
                          <option key={price} value={price}>
                            {formatCurrency(price)}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                </div>
              </div>

              {/* Right Column - Budget Display & CTA */}
              <div className="flex flex-col justify-between">
                {/* Budget Display */}
                <div className="text-center mb-6">
                  <p className="text-sm text-muted-foreground mb-2">
                    Your budget is around:
                  </p>
                  <div className="mb-3">
                    <div className="text-4xl font-bold text-primary mb-1">
                      {formatCurrency(calculatedBudget)}
                    </div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider">
                      {vehicles.filter(v => v.price <= calculatedBudget).length} cars available
                    </div>
                  </div>
                  {paymentMode === 'finance' && (
                    <p className="text-xs text-muted-foreground">
                      Based on €{monthlyPayment}/month over {DEFAULT_FINANCE_PARAMS.termMonths} months
                    </p>
                  )}
                </div>

                {/* Search Button */}
                <Button 
                  onClick={handleSearch}
                  size="lg" 
                  className="w-full group"
                >
                  <Search className="mr-2 w-4 h-4" />
                  Search By {paymentMode === 'finance' ? 'Monthly Payment' : 'Budget'}
                </Button>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="mt-6 text-center">
            <p className="text-xs text-muted-foreground">
              Representative example: {DEFAULT_FINANCE_PARAMS.apr}% APR. Finance subject to status.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
