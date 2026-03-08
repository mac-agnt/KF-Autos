# 🚗 Sell Your Car Feature - Quick Reference

## 🚀 Quick Access

### URLs
- **Landing Page:** `/sell-your-car`
- **Homepage Section:** Scroll below featured vehicles
- **Hero CTA:** Green "Sell Your Car" button
- **API Endpoint:** `POST /api/leads/sell-car`

### Files
- Component: `src/components/leads/SellCarFlow.tsx`
- Page: `src/app/sell-your-car/page.tsx`
- API: `src/app/api/leads/sell-car/route.ts`
- Types: `src/types/dealer.ts` (SellCarLead interface)

---

## 📝 3-Step Flow Overview

### Step 1: Quick Entry (2 fields)
```typescript
- Registration Number (required)
- Mileage in km (required, auto-formatted)

Button: "Continue →"
```

### Step 2: Vehicle Details (4 fields + estimate)
```typescript
- Make (required)
- Model (required)
- Year (required, 1990-2027)
- Condition (required, dropdown: excellent/good/fair/poor)

Shows: Instant value estimate range
Buttons: "← Back" | "Continue →"
```

### Step 3: Contact & Submit (7 fields)
```typescript
- Name (required)
- Email (required, validated)
- Phone (required)
- County (required, 26 Irish counties)
- Preferred Contact (phone/email/whatsapp)
- Additional Info (optional, textarea)
- Consent checkboxes (1 required, 1 optional)

Button: "Get My Valuation"
```

---

## 🎯 Lead Data Format

```json
{
  "registration": "221-G-12345",
  "mileage": 45000,
  "make": "Toyota",
  "model": "Corolla",
  "year": 2020,
  "condition": "good",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+353 87 123 4567",
  "county": "Dublin",
  "preferredContact": "phone",
  "additionalInfo": "Full service history",
  "estimatedValueMin": 15000,
  "estimatedValueMax": 18000,
  "consentContact": true,
  "consentMarketing": false
}
```

---

## 📍 Homepage Integration

### Hero Section
```tsx
<Button asChild size="lg" className="bg-gradient-to-r from-green-600 to-green-500...">
  <Link href="/sell-your-car">
    <TrendingUp className="mr-2 w-5 h-5" />
    Sell Your Car
  </Link>
</Button>
```

### Dedicated Section
- **Location:** After featured vehicles section
- **Background:** Gradient (green-50 → blue-50 → slate-50)
- **Content:** Benefits + CTA + 4 benefit cards
- **CTA:** Links to `/sell-your-car`

---

## 🔐 GDPR Compliance

### Required Consent
```tsx
<Checkbox id="consent-contact" />
<label>
  I agree to be contacted about selling my vehicle *
</label>
```
- Must be checked to submit
- Stored as `gdpr_consent_marketing: false` initially
- Specific to this transaction

### Optional Consent
```tsx
<Checkbox id="consent-marketing" />
<label>
  I'd like to receive updates and offers (Optional)
</label>
```
- Can remain unchecked
- Separate flag in database
- Clear opt-in language

---

## 💰 Value Estimation Formula

```typescript
const age = currentYear - year
const basePrice = Math.max(5000, 30000 - (age * 2000) - (mileage / 100))

const conditions = {
  excellent: 1.0,
  good: 0.85,
  fair: 0.7,
  poor: 0.5
}

const value = basePrice * conditions[condition]
const min = value * 0.85
const max = value * 1.15
```

**Replace with real API in production!**

---

## 🎨 Styling Reference

### Colors
```css
/* Green Gradient Button */
bg-gradient-to-r from-green-600 to-green-500
hover:from-green-700 hover:to-green-600

/* Section Background */
bg-gradient-to-br from-green-50 via-blue-50 to-slate-50

/* Success Green */
bg-green-100 text-green-600

/* Progress Current */
bg-primary text-white

/* Progress Complete */
bg-green-600 text-white

/* Progress Pending */
bg-slate-200 text-slate-400
```

### Sizes
```css
/* Buttons */
size="lg" = h-12 text-base

/* Icons */
w-5 h-5 (in buttons)
w-12 h-12 (feature cards)

/* Progress Circles */
w-10 h-10
```

---

## 🔧 API Usage

### Request
```typescript
POST /api/leads/sell-car
Content-Type: application/json

{
  "registration": "221-G-12345",
  "mileage": 45000,
  "make": "Toyota",
  "model": "Corolla",
  "year": 2020,
  "condition": "good",
  "additionalInfo": null,
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+353 87 123 4567",
  "county": "Dublin",
  "preferredContact": "phone",
  "estimatedValueMin": 15000,
  "estimatedValueMax": 18000,
  "consentContact": true,
  "consentMarketing": false
}
```

### Response (Success)
```json
{
  "success": true,
  "leadId": "uuid-here",
  "message": "Sell car request received"
}
```

### Response (Error)
```json
{
  "error": "Missing required vehicle details"
}
```

### Rate Limiting
- **Limit:** 3 requests per minute per IP
- **Status:** 429 Too Many Requests
- **Message:** "Too many requests. Please try again later."

---

## 📱 Mobile Breakpoints

```typescript
/* Mobile (< 640px) */
- Single column
- Full-width buttons
- Stacked progress
- 48px tap targets

/* Tablet (640px - 1024px) */
- Two columns where appropriate
- Side-by-side buttons

/* Desktop (> 1024px) */
- Multi-column grids
- Horizontal layouts
```

---

## ✅ Validation Rules

### Step 1
- `registration`: Required, non-empty
- `mileage`: Required, number, > 0

### Step 2
- `make`: Required, non-empty
- `model`: Required, non-empty
- `year`: Required, 1990-2027
- `condition`: Required, one of 4 options

### Step 3
- `name`: Required, non-empty
- `email`: Required, contains '@'
- `phone`: Required, non-empty
- `county`: Required, from dropdown
- `consentContact`: Required, must be true

---

## 🎯 Conversion Funnel

```
Homepage View (100%)
     ↓
Section Impression (80%)
     ↓
Button Click (40%)
     ↓
Step 1 Complete (90%)
     ↓
Step 2 Complete (85%)
     ↓
Step 3 Submit (75%)
     ↓
Lead Created (100%)
```

**Target:** 25-30% overall conversion from click to submit

---

## 🚨 Error Messages

```typescript
// Registration empty
"Please enter your registration number"

// Invalid mileage
"Please enter valid mileage"

// Missing make/model
"Please enter the make"
"Please enter the model"

// Invalid year
"Please enter a valid year"

// Missing condition
"Please select the vehicle condition"

// Invalid email
"Please enter a valid email"

// Missing consent
"You must consent to be contacted about your vehicle"
```

---

## 📊 Database Schema

```sql
leads table:
- id: UUID (primary key)
- dealer_id: VARCHAR
- name: VARCHAR
- email: VARCHAR
- phone: VARCHAR
- source: VARCHAR = 'sell_car'
- message: TEXT (additionalInfo)
- metadata: JSONB (all vehicle details)
- gdpr_consent_marketing: BOOLEAN
- gdpr_consent_timestamp: TIMESTAMP
- created_at: TIMESTAMP
```

---

## 🎉 Success State Features

1. **Celebration:** Green checkmark icon
2. **Confirmation:** "Thank You!" headline
3. **Next Steps:** 3-step visual process
4. **Quick Actions:**
   - Browse Our Stock (primary button)
   - Part Exchange Options (secondary)
5. **Personalization:** Shows preferred contact method

---

## 💡 Quick Tips

### For Developers
```typescript
// Import the component
import SellCarFlow from '@/components/leads/SellCarFlow'

// Use it
<SellCarFlow onComplete={() => console.log('Done!')} />
```

### For Designers
- Green = Money/Growth theme
- 3 steps = Psychological commitment
- Progress indicator = Momentum building
- Instant estimate = Excitement/anchor

### For Marketers
- "Sell Your Car" not "Value My Car" (clearer action)
- "24-hour offer" creates urgency
- "No obligation" reduces friction
- "Part exchange" expands options

---

## 🔗 Related Features

- **Part Exchange:** Use same lead for trade-in
- **Finance:** Can offset against new purchase
- **Valuation:** Professional service offering
- **Inventory:** Feeds dealer stock pipeline

---

## 📞 Support

### Test Data
```
Registration: 221-G-12345
Mileage: 45,000
Make: Toyota
Model: Corolla
Year: 2020
Condition: Good
Name: Test User
Email: test@example.com
Phone: +353 87 123 4567
County: Dublin
```

### Test URLs
- Dev: http://localhost:3007/sell-your-car
- API: http://localhost:3007/api/leads/sell-car

---

This feature transforms your dealership into a **two-sided marketplace**! 🚗💰✨
