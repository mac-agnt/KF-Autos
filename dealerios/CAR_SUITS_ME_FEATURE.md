# "What Car Suits Me?" Feature Implementation

## Overview
Integrated an interactive car calculator feature inspired by Kylemore Cars, allowing users to find vehicles based on their budget and preferences.

## Features Implemented

### 1. CarSuitsMe Component (`src/components/vehicles/CarSuitsMe.tsx`)

**Key Features:**
- **Payment Mode Toggle**: Switch between Finance and Cash payment modes
- **Body Type Selection**: Multi-select for Hatchback, SUV, MPV, and Saloon
- **Fuel Type Filter**: Dropdown for Petrol, Diesel, Electric, Hybrid, and Plug-in Hybrid
- **Budget Calculator**:
  - Finance mode: Select monthly payment (€50-€1000)
  - Cash mode: Select max price (€5k-€55k)
- **Real-time Budget Display**: Shows calculated budget based on selections
- **Vehicle Count**: Displays number of available cars matching budget
- **Search Integration**: Redirects to filtered results on used-cars page

**Design:**
- Uses your existing UI color scheme (Bronze primary, dark theme)
- Follows your editorial design system
- Responsive layout with grid-based structure
- Premium panel with edge-lit effect
- Smooth transitions and hover states

### 2. Home Page Integration (`src/app/page.tsx`)

**Placement:**
- Added after the Vehicle Search Module
- Before the Trust Strip
- Positioned prominently on the home page for maximum visibility

### 3. Used Cars Page Enhancement (`src/app/used-cars/page.tsx`)

**New Filter Support:**
- `bodyType`: Comma-separated list of body types
- `fuel`: Fuel type filter
- `monthly`: Monthly payment budget
- `maxPrice`: Maximum price (from calculator)

**Filter Logic:**
- Handles multiple body types simultaneously
- Filters by fuel type
- Calculates affordable price from monthly payment using finance calculations
- Displays filter summary with all active filters
- "Clear filters" button to reset

## Technical Details

### Finance Calculations
Uses existing `lib/finance.ts` utilities:
- `estimateMaxPriceFromMonthly()`: Converts monthly payment to max affordable price
- `formatCurrency()`: Formats prices consistently
- `DEFAULT_FINANCE_PARAMS`: Uses standard APR (7.9%), deposit (€2000), and term (48 months)

### URL Parameters
When user clicks "Search", navigates to:
```
/used-cars?bodyType=Hatchback,SUV&fuel=Hybrid&monthly=400
```

### Responsive Design
- Mobile: Stacked single-column layout
- Tablet: 2-column layout
- Desktop: 3-column layout with budget display on right

## UI Color Scheme
Matches your existing design system:
- **Primary**: Bronze (#b38a4d) - Used for accents, buttons, and active states
- **Background**: Deep black (#060708)
- **Card**: Surface-1 (#0d0e10)
- **Border**: Subtle (#202226)
- **Foreground**: Warm cream (#f4f2ed)
- **Muted**: Subdued text (#6b6e77)

## User Flow

1. **User lands on home page**
2. **Scrolls to "What Car Suits Me?" section**
3. **Selects preferences**:
   - Choose Finance or Cash mode
   - Select body types (can select multiple)
   - Choose fuel type
   - Set budget (monthly payment or max price)
4. **Views calculated budget** in real-time
5. **Clicks "Search By Monthly Payment/Budget"**
6. **Redirected to used-cars page** with filtered results
7. **Views matching vehicles** with filter summary displayed
8. **Can clear filters** to see all vehicles

## Benefits

1. **User Engagement**: Interactive calculator keeps users engaged
2. **Budget-First Approach**: Helps users find realistic options within their budget
3. **Finance Education**: Shows relationship between monthly payments and total price
4. **Conversion Optimization**: Guides users to vehicles they can afford
5. **Premium Feel**: Matches your high-end editorial design aesthetic

## Future Enhancements

Potential improvements:
- Add deposit amount slider for finance mode
- Include term length selector (24, 36, 48, 60 months)
- Show example vehicles matching criteria in calculator
- Add "Save Search" functionality
- Include APR selector for different finance rates
- Add transmission type filter
- Include mileage range filter

## Testing Checklist

- [x] Component renders without errors
- [x] Payment mode toggle works
- [x] Body type multi-select functions correctly
- [x] Fuel type dropdown populates
- [x] Budget calculation updates in real-time
- [x] Search button navigates with correct parameters
- [x] Used-cars page filters vehicles correctly
- [x] Filter summary displays all active filters
- [x] Clear filters button resets to all vehicles
- [x] Responsive design works on all screen sizes
- [x] No linting errors

## Files Modified

1. **Created**: `src/components/vehicles/CarSuitsMe.tsx` (new component)
2. **Modified**: `src/app/page.tsx` (added component import and placement)
3. **Modified**: `src/app/used-cars/page.tsx` (added filter support)
4. **Created**: `CAR_SUITS_ME_FEATURE.md` (this documentation)

## Representative Finance Example
- APR: 7.9%
- Default deposit: €2,000
- Default term: 48 months
- Example: €400/month = ~€20,800 budget

*Finance subject to status. Terms and conditions apply.*
