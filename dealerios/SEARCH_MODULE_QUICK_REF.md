# Vehicle Search Module - Quick Reference

## Component Structure

```
VehicleSearchCard
├── Background Gradient Layer
├── Search Card Container (panel-edgelit)
│   ├── Header Section
│   │   ├── Title: "Find your next car"
│   │   └── Count: "{inventoryCount}+ Cars to Choose From"
│   │
│   ├── Mode Toggle
│   │   ├── [Cash Price] (active state with bg-card)
│   │   └── [Monthly Price]
│   │
│   ├── Search Fields (conditional based on mode)
│   │   │
│   │   ├── ALWAYS VISIBLE:
│   │   │   ├── Make Dropdown (all makes from inventory)
│   │   │   └── Model Dropdown (filtered by make, disabled if no make)
│   │   │
│   │   ├── CASH MODE:
│   │   │   ├── Price From (select)
│   │   │   └── Price To (select)
│   │   │
│   │   └── MONTHLY MODE:
│   │       ├── Monthly Budget From (select)
│   │       ├── Monthly Budget To (select)
│   │       ├── Deposit (number input, default: €2,000)
│   │       ├── Term (select: 24/36/48/60/72 months)
│   │       └── Disclaimer Text
│   │
│   ├── Search Button (full-width, h-14)
│   │
│   └── Popular Searches Section
│       ├── Label: "POPULAR SEARCHES"
│       └── Links: [VW Golf] [Audi A3] [Toyota Corolla] [Hyundai Tucson]
```

## State Management

```typescript
// Mode
const [mode, setMode] = useState<'cash' | 'monthly'>('cash')

// Make/Model
const [selectedMake, setSelectedMake] = useState<string>('')
const [selectedModel, setSelectedModel] = useState<string>('')

// Cash Mode
const [priceFrom, setPriceFrom] = useState<string>('')
const [priceTo, setPriceTo] = useState<string>('')

// Monthly Mode
const [monthlyFrom, setMonthlyFrom] = useState<string>('')
const [monthlyTo, setMonthlyTo] = useState<string>('')
const [deposit, setDeposit] = useState<string>('2000')
const [term, setTerm] = useState<string>('48')
```

## Key Functions

### 1. Data Derivation
```typescript
// Derive makes from inventory
const makes = useMemo(() => 
  Array.from(new Set(vehicles.map(v => v.make))).sort()
, [])

// Derive models from selected make
const models = useMemo(() => {
  if (!selectedMake) return []
  return Array.from(new Set(
    vehicles
      .filter(v => v.make === selectedMake)
      .map(v => v.model)
  )).sort()
}, [selectedMake])

// Generate price ranges
const priceRanges = useMemo(() => {
  const prices = vehicles.map(v => v.price)
  const minPrice = Math.min(...prices)
  const maxPrice = Math.max(...prices)
  return generatePriceRanges(minPrice, maxPrice)
}, [])
```

### 2. Search Handler
```typescript
const handleSearch = (make?, model?) => {
  const params = new URLSearchParams()
  
  if (make || selectedMake) params.set('make', make || selectedMake)
  if (model || selectedModel) params.set('model', model || selectedModel)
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
```

## Finance Calculations

### Monthly Payment
```typescript
// Calculate monthly payment from price
const monthlyPayment = calculateMonthlyPayment({
  price: 25000,
  deposit: 2500,
  termMonths: 48,
  apr: 7.9
})
// Returns: €548 per month
```

### Max Affordable Price
```typescript
// Calculate max price from monthly budget
const maxPrice = estimateMaxPriceFromMonthly({
  monthly: 400,
  deposit: 2000,
  termMonths: 48,
  apr: 7.9
})
// Returns: €19,384 max affordable price
```

## Results Page Filtering

```typescript
// Extract params
const make = searchParams.get('make')
const model = searchParams.get('model')
const mode = searchParams.get('mode')

// Filter vehicles
let filtered = allUsedVehicles

// By make
if (make && make !== 'all') {
  filtered = filtered.filter(v => v.make === make)
}

// By model
if (model && model !== 'all') {
  filtered = filtered.filter(v => v.model === model)
}

// By price (cash mode)
if (mode === 'cash') {
  if (priceMin) filtered = filtered.filter(v => v.price >= parseInt(priceMin))
  if (priceMax) filtered = filtered.filter(v => v.price <= parseInt(priceMax))
}

// By monthly budget (monthly mode)
if (mode === 'monthly' && monthlyMax) {
  const maxAffordable = estimateMaxPriceFromMonthly({
    monthly: parseInt(monthlyMax),
    deposit: parseInt(deposit) || 2000,
    termMonths: parseInt(term) || 48,
    apr: parseFloat(apr) || 7.9
  })
  filtered = filtered.filter(v => v.price <= maxAffordable)
}
```

## Styling Classes

### Card
```css
.panel-edgelit
/* Premium card with edge-lit effect */
- bg-card
- rounded-2xl
- border border-border
- box-shadow: inset 0 1px 0 0 hsla(var(--foreground) / 0.04)
```

### Toggle Button (Active)
```css
- bg-card
- text-foreground
- shadow-sm
- border border-border
- transition-all duration-200
```

### Toggle Button (Inactive)
```css
- text-muted-foreground
- hover:text-foreground
- transition-all duration-200
```

### Select Trigger
```css
- h-12 (48px height)
- w-full
- border border-border
- bg-secondary/50
- rounded-lg
- focus:ring-2 focus:ring-ring
```

### Search Button
```css
- w-full
- h-14 (56px height)
- text-base font-semibold
- bg-primary
- specular-btn (shine effect)
- glow-accent-hover
```

## Popular Searches

```typescript
const POPULAR_SEARCHES = [
  { make: 'Volkswagen', model: 'Golf', label: 'VW Golf' },
  { make: 'Audi', model: 'A3', label: 'Audi A3' },
  { make: 'Toyota', model: 'Corolla', label: 'Toyota Corolla' },
  { make: 'Hyundai', model: 'Tucson', label: 'Hyundai Tucson' },
]

// Handler
const handlePopularSearch = (search) => {
  setSelectedMake(search.make)
  setSelectedModel(search.model)
  setTimeout(() => handleSearch(search.make, search.model), 100)
}
```

## Responsive Breakpoints

```css
/* Mobile: < 640px */
- Single column
- Stacked inputs
- Full-width toggle

/* Tablet: 640px - 768px */
- Two-column grid for selectors
- Horizontal toggle

/* Desktop: > 768px */
- Two-column grid maintained
- Increased padding (p-10, p-12)
```

## Accessibility

```html
<!-- Labels -->
<label htmlFor="make" className="sr-only">Make</label>

<!-- Toggle -->
<button aria-pressed={mode === 'cash'}>Cash Price</button>

<!-- Disabled State -->
<Select disabled={!selectedMake}>
  <SelectTrigger>
    <SelectValue placeholder="Select make first" />
  </SelectTrigger>
</Select>
```

## Query Parameter Examples

### Cash Search
```
/used-cars?make=Volkswagen&model=Golf&mode=cash&priceMin=15000&priceMax=30000
```

### Monthly Search
```
/used-cars?make=Toyota&mode=monthly&monthlyMax=400&deposit=2000&term=48&apr=7.9
```

### Make Only
```
/used-cars?make=Audi&mode=cash
```

## Key Files

| File | Purpose |
|------|---------|
| `VehicleSearchCard.tsx` | Main search component |
| `finance.ts` | Finance calculations |
| `page.tsx` (homepage) | Renders search card |
| `page.tsx` (used-cars) | Filters results |
| `inventory.ts` | Vehicle data source |

## Common Customizations

### Change APR
```typescript
// finance.ts
export const DEFAULT_FINANCE_PARAMS = {
  apr: 7.9, // Change this value
  ...
}
```

### Add Popular Search
```typescript
// VehicleSearchCard.tsx
const POPULAR_SEARCHES = [
  ...existing,
  { make: 'Honda', model: 'Civic', label: 'Honda Civic' }
]
```

### Adjust Price Increments
```typescript
// finance.ts - generatePriceRanges()
for (let price = start; price <= end; price += 5000) { // Change 5000 to desired increment
  ...
}
```

### Modify Monthly Ranges
```typescript
// finance.ts - generateMonthlyBudgetRanges()
for (let amount = 150; amount <= 500; amount += 50) { // Adjust start, end, step
  ...
}
```

---

**Quick Start:**
1. Search card auto-appears on homepage
2. Select cash or monthly mode
3. Choose make/model (optional)
4. Set price/budget range
5. Click SEARCH
6. Results filtered automatically
