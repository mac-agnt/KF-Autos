# Electric Cars - Quick Reference ⚡

## Access Points

### Navigation
- **Main navbar**: "Electric" link (desktop & mobile)
- **Homepage**: "Explore Electric" section with stats and CTAs
- **Direct URL**: `/electric`

---

## Key Pages

### /electric (EV Category Page)
**Purpose**: Browse all electric vehicles with EV-specific filtering

**Features**:
- Hero with EV count badge
- 4-point guidance strip (range, home charging, fast charging, finance)
- Range filters: All, 300+ km, 400+ km, 500+ km
- Sort: Newest, Price (low/high), Range (high to low)
- Vehicle grid with EV-specific chips
- Bottom CTA section (call, finance, contact)

**Empty State**: Shows when no EVs match filter with "Show all EVs" button

---

## EV-Specific Data Fields

### Vehicle Type Extension
```typescript
{
  evRangeKm?: number              // e.g., 450
  batteryKwh?: number             // e.g., 64
  chargeTimeAcHours?: number      // e.g., 8 (0-100% at 7kW)
  fastCharge10to80Min?: number    // e.g., 45 (DC rapid)
  drivetrain?: string             // e.g., "Front-Wheel Drive"
}
```

---

## Vehicle Card Display

### Standard Cars
- Mileage (Gauge icon)
- Fuel type (Fuel icon)
- Transmission (Settings icon)

### Electric Cars
- **Range** (km) - Battery icon (primary color)
- **Battery** (kWh) - Zap icon
- **Fast charge** (min) - Zap icon

---

## Vehicle Detail Page (EVs Only)

### Electric Highlights Section
4 stat cards:
1. **Range** - WLTP estimated (km)
2. **Battery** - Usable capacity (kWh)
3. **Home charge** - 0-100% at 7kW AC (hours)
4. **Fast charge** - 10-80% DC rapid (minutes)

### Charging & Range FAQ
3 practical Q&As:
1. What's the real-world range?
2. Can I charge at home?
3. What about long trips?

### Specifications Table
Additional rows for EVs:
- EV Range (km)
- Battery (kWh)
- Drivetrain

---

## Current Inventory (8 EVs)

### Used EVs (6)
1. **Nissan Leaf e+ Tekna** (2022) - €28,950 - 385km
2. **Hyundai IONIQ 5 Premium** (2023) - €46,950 - 481km ⭐
3. **VW ID.4 Pro Performance** (2022) - €41,950 - 520km
4. **Kia e-Niro 64kWh** (2021) - €32,950 - 455km
5. **Tesla Model 3 Long Range** (2021) - €44,950 - 580km
6. **MG ZS EV Excite** (2022) - €24,950 - 320km 🔥 (On Sale)

### New EVs (2)
7. **Nissan Ariya** (2024) - €52,995 - 520km ⭐
8. **Hyundai IONIQ 6** (2024) - €49,995 - 614km ⭐

⭐ = Featured vehicle  
🔥 = On sale

---

## Helper Functions

### Get Electric Vehicles
```typescript
import { getElectricVehicles } from '@/data/inventory'

const evs = getElectricVehicles()
// Returns all vehicles where fuel === 'Electric'
// Sorted by year (newest first)
```

---

## Conversion CTAs

### Test Drive
- "Book Test Drive" button on each EV card
- Opens existing WalkaroundRequestModal
- Pre-fills car details

### Finance
- Cash/monthly toggle on all cards
- "Calculate" button links to finance calculator with price
- "Finance calculator" CTA on /electric page

### Contact
- Phone number CTA on /electric page
- "Contact us" button in bottom section
- Standard dealer contact maintained

---

## Design Tokens

### Icons
- `<Battery />` - Range, EV identity
- `<Zap />` - Charging, fast charge
- `<Home />` - Home charging
- `<TrendingDown />` - Running costs
- `<Calculator />` - Finance

### Colors
- Primary color for EV accents
- Subtle gradient: `from-primary/[0.02]`
- Success color for positive highlights

---

## Adding New EVs

1. **Add to inventory.ts**:
```typescript
{
  id: "tesla-model-y-2024",
  year: 2024,
  make: "Tesla",
  model: "Model Y",
  variant: "Long Range AWD",
  price: 54950,
  mileage: 0,
  fuel: "Electric",  // ← Required
  transmission: "Automatic",
  bodyType: "SUV",
  // ... standard fields ...
  
  // EV-specific fields (optional but recommended)
  evRangeKm: 533,
  batteryKwh: 75,
  chargeTimeAcHours: 8,
  fastCharge10to80Min: 27,
  drivetrain: "All-Wheel Drive"
}
```

2. **Vehicle automatically**:
   - Appears on `/electric` page
   - Shows EV-specific chips on card
   - Displays EV highlights on detail page
   - Includes EV specs in table

---

## Filtering Logic

### Range Filter
```typescript
// User selects "400+ km"
filtered = evs.filter(v => (v.evRangeKm || 0) >= 400)
```

### Sort Options
- **year-desc**: Newest first (default)
- **price-asc**: Cheapest first
- **price-desc**: Most expensive first
- **range-desc**: Longest range first

---

## Responsive Breakpoints

### Mobile (< 768px)
- Range filters: Horizontal scroll
- EV stat cards: 1 column
- Guidance strip: 2x2 grid

### Tablet (768px - 1024px)
- EV stat cards: 2 columns
- Guidance strip: 2x2 grid

### Desktop (> 1024px)
- Guidance strip: 4 columns
- EV stat cards: 2x2 grid
- Optimal spacing

---

## Empty States

### No EVs in Filter
```
[Battery Icon]
No EVs found with 500km+ range

[Show all EVs Button]
```

### No EVs in Inventory
```
No EVs in stock today — request a sourcing call.

[Contact CTA]
```

---

## File Locations

### Pages
- `/dealerios/src/app/electric/page.tsx` - Main EV page

### Components
- `/dealerios/src/components/vehicles/VehicleCard.tsx` - EV chip logic
- `/dealerios/src/app/vehicles/[id]/page.tsx` - EV highlights section

### Data
- `/dealerios/src/data/inventory.ts` - Vehicle type + EV inventory

### Navigation
- `/dealerios/src/components/layout/Navbar.tsx` - Electric link
- `/dealerios/src/app/page.tsx` - Homepage EV section

---

## Testing URLs

- Homepage: `http://localhost:3000/`
- Electric page: `http://localhost:3000/electric`
- Sample EV detail: `http://localhost:3000/vehicles/hyundai-ioniq5-2023-1`
- Finance calc: `http://localhost:3000/finance-calculator?price=46950`

---

## Common Tasks

### Update EV Count on Homepage
Auto-updates from `getElectricVehicles().length`

### Change Range Filter Options
Edit `/electric/page.tsx`:
```typescript
<button onClick={() => setRangeFilter('350')}>
  350+ km
</button>
```

### Add New Sort Option
Edit `/electric/page.tsx`:
```typescript
case 'battery-desc':
  filtered.sort((a, b) => (b.batteryKwh || 0) - (a.batteryKwh || 0))
  break
```

### Customize Guidance Strip
Edit `/electric/page.tsx` - 4-item grid section

### Customize FAQ
Edit `/vehicles/[id]/page.tsx` - "Charging & Range" section

---

## Performance Notes

- **No external APIs** - All data static
- **Client-side filtering** - Instant, no network delay
- **Image optimization** - Next.js automatic
- **Minimal bundle impact** - Reuses existing components

---

## White-Label Notes

- No hardcoded dealer names (uses `dealerInfo`)
- No specific branding (uses theme colors)
- Easy to adapt for any garage
- Professional, neutral tone

---

**Last Updated**: February 4, 2026  
**Status**: Production-ready ✅
