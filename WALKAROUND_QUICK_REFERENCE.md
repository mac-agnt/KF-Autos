# WhatsApp Walkaround - Quick Reference

## 🚀 Quick Start

### Usage on Vehicle Detail Page
```tsx
'use client'
import { useState } from 'react'
import WalkaroundRequestModal from '@/components/leads/WalkaroundRequestModal'

const [isWalkaroundModalOpen, setIsWalkaroundModalOpen] = useState(false)

// Button
<Button onClick={() => setIsWalkaroundModalOpen(true)}>
  <Video className="mr-2 w-5 h-5" />
  Request WhatsApp Walkaround
</Button>

// Modal
<WalkaroundRequestModal
  isOpen={isWalkaroundModalOpen}
  onClose={() => setIsWalkaroundModalOpen(false)}
  carId={vehicle.id}
  carTitle={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
  dealerWhatsApp="+353 87 123 4567"
  dealerPhone="+353 1 234 5678"
/>
```

---

## 📂 File Locations

| Component | Path |
|-----------|------|
| Modal | `src/components/leads/WalkaroundRequestModal.tsx` |
| Checkbox | `src/components/ui/checkbox.tsx` |
| API Endpoint | `src/app/api/leads/walkaround/route.ts` |
| Types | `src/types/dealer.ts` (WalkaroundLead interface) |

---

## 🎯 API Endpoint

**POST** `/api/leads/walkaround`

### Request Body
```json
{
  "carId": "toyota-corolla-hybrid-2022-1",
  "name": "John Doe",
  "email": "john@example.com",
  "topic": "cold-start",
  "notes": "Please show the engine condition",
  "consentContactVehicle": true,
  "consentMarketing": false
}
```

### Response (Success)
```json
{
  "success": true,
  "leadId": "lead_1234567890",
  "message": "Walkaround request received successfully"
}
```

### Response (Error)
```json
{
  "error": "Missing required fields"
}
```

---

## 🎨 Available Topics

```typescript
const TOPICS = [
  'cold-start',        // Cold start / Engine bay
  'tyres',            // Tyres & Alloys
  'interior',         // Interior close-ups
  'damage',           // Any scratches/damage
  'service-history',  // Service history / NCT disc
  'boot',             // Boot space / Rear seats
  'test-drive',       // Test drive feel
  'other',            // Other / Add details
]
```

---

## 📋 Modal Props

```typescript
interface WalkaroundRequestModalProps {
  isOpen: boolean           // Modal visibility state
  onClose: () => void       // Close handler
  carId: string            // Vehicle ID (required)
  carTitle: string         // Vehicle display name (required)
  dealerWhatsApp?: string  // WhatsApp number (optional)
  dealerPhone?: string     // Phone number (optional)
}
```

---

## ✅ GDPR Compliance

### Required Consent
```tsx
<Checkbox 
  id="consent-contact"
  checked={consentContact}
  onCheckedChange={(checked) => setConsentContact(checked as boolean)}
/>
<label htmlFor="consent-contact">
  I agree to be contacted about this vehicle *
</label>
```

### Optional Consent
```tsx
<Checkbox 
  id="consent-marketing"
  checked={consentMarketing}
  onCheckedChange={(checked) => setConsentMarketing(checked as boolean)}
/>
<label htmlFor="consent-marketing">
  I'd like to receive updates and offers (Optional)
</label>
```

**Key Points:**
- Both start unchecked by default
- Vehicle consent is REQUIRED to submit
- Marketing consent is OPTIONAL
- Clear explanatory text under each

---

## 🗄️ Database Schema (Recommended)

```sql
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dealer_id VARCHAR NOT NULL,
  car_id VARCHAR NOT NULL,
  name VARCHAR NOT NULL,
  email VARCHAR NOT NULL,
  source VARCHAR NOT NULL,
  message TEXT,
  metadata JSONB,
  gdpr_consent_vehicle BOOLEAN NOT NULL,
  gdpr_consent_marketing BOOLEAN NOT NULL DEFAULT FALSE,
  gdpr_consent_timestamp TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🔧 Validation Rules

| Field | Rule |
|-------|------|
| `carId` | Required, non-empty |
| `name` | Required, non-empty after trim |
| `email` | Required, must contain '@', regex validated |
| `topic` | Optional |
| `notes` | Optional |
| `consentContactVehicle` | Required, must be `true` |
| `consentMarketing` | Optional, defaults to `false` |

---

## 🎯 Success State Features

After successful submission:
- ✅ Celebration checkmark (green circle)
- ✅ Confirmation message
- ✅ WhatsApp quick action button
- ✅ Phone quick action button
- ✅ Close button
- ✅ Auto-reset form on close

---

## 📱 Responsive Breakpoints

```css
sm:max-w-[500px]  /* Desktop: Fixed width modal */
max-h-[90vh]      /* All: Max height with scroll */
overflow-y-auto   /* Scroll if content exceeds height */
```

---

## 🎨 Styling Classes

### Button Styling
```tsx
className="w-full bg-gradient-to-r from-primary to-primary/90 
           hover:from-primary/90 hover:to-primary 
           shadow-lg hover:shadow-xl"
```

### Error Message
```tsx
<div className="p-3 bg-red-50 border border-red-200 rounded-lg">
  <p className="text-sm text-red-800">{error}</p>
</div>
```

### Success Icon
```tsx
<div className="w-16 h-16 bg-green-100 rounded-full 
               flex items-center justify-center mx-auto mb-4">
  <CheckCircle2 className="w-8 h-8 text-green-600" />
</div>
```

---

## 🔍 Debugging

### Check API Logs
```typescript
// In route.ts:
console.log('Walkaround lead received:', {
  dealerId,
  carId,
  name,
  email,
  topic,
  notes,
  consentContactVehicle,
  consentMarketing,
  timestamp: new Date().toISOString(),
})
```

### Common Issues

**Modal doesn't open**
- Check `isOpen` state is being updated
- Verify `Dialog` component from Radix UI is installed

**Form won't submit**
- Check consent checkbox is checked
- Verify email format is valid
- Check API endpoint is reachable

**API returns 400**
- Validate all required fields are present
- Check email contains '@'
- Ensure consentContactVehicle is `true`

---

## 🚀 Next.js Integration Notes

### Client Component Required
The vehicle detail page MUST be a client component:
```tsx
'use client'  // Add at top of file
```

### Import Order
```tsx
'use client'
import { useState } from 'react'
import WalkaroundRequestModal from '@/components/leads/WalkaroundRequestModal'
// ... other imports
```

---

## 📊 Analytics Events (Recommended)

```typescript
// On modal open
analytics.track('walkaround_modal_opened', { carId })

// On form submit
analytics.track('walkaround_request_submitted', {
  carId,
  topic,
  hasNotes: !!notes,
  marketingConsent: consentMarketing,
})

// On success
analytics.track('walkaround_request_success', { carId, leadId })

// On error
analytics.track('walkaround_request_error', { carId, error })
```

---

## 🧪 Testing Commands

```bash
# Development server
npm run dev

# Type checking
npm run build

# Linting
npm run lint
```

### Test URLs
- Vehicle detail: `http://localhost:3000/vehicles/toyota-corolla-hybrid-2022-1`
- API endpoint: `POST http://localhost:3000/api/leads/walkaround`

---

## 📞 Contact Button Styling

### Primary CTA (Walkaround)
```tsx
<Button 
  size="lg" 
  className="w-full bg-gradient-to-r from-primary to-primary/90"
>
  <Video className="mr-2 w-5 h-5" />
  Request WhatsApp Walkaround
</Button>
```

### Secondary CTAs
```tsx
<Button asChild size="lg" className="w-full">
  <a href="tel:+353123456789">
    <Phone className="mr-2 w-5 h-5" />
    Call Now
  </a>
</Button>
```

---

## 🔐 Security Notes

- Email validation uses regex: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
- All inputs are trimmed before submission
- CSRF protection via Next.js (automatic)
- No sensitive data in URL params
- GDPR timestamps stored in ISO format

---

## 💾 Database Integration (TODO)

Uncomment in `route.ts`:
```typescript
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

const supabase = createRouteHandlerClient({ cookies })

const { data, error } = await supabase
  .from('leads')
  .insert({...})
  .select()
  .single()
```

---

## 📧 Email Notification (TODO)

Add to `route.ts` after database insert:
```typescript
import { sendEmail } from '@/lib/email'

await sendEmail({
  to: dealerInfo.contact.email,
  subject: `New Walkaround Request: ${carTitle}`,
  template: 'walkaround-lead',
  data: { leadName: name, carTitle, topic, notes }
})
```

---

## ✨ Quick Tips

1. **Always test consent validation** - It's the most critical GDPR requirement
2. **Use carTitle prop** - Dynamically generated from vehicle data
3. **Modal auto-resets** - No manual cleanup needed
4. **Form is accessible** - Works with keyboard navigation
5. **Mobile optimized** - Bottom sheet style on small screens
6. **Error messages are user-friendly** - Clear, actionable text

---

## 📞 Support

For issues or questions:
1. Check console logs in browser dev tools
2. Verify API endpoint logs in terminal
3. Review WALKAROUND_FEATURE_COMPLETE.md for detailed docs
4. Check Radix UI Dialog documentation for modal issues
