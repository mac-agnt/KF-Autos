export interface Dealer {
  id: string
  name: string
  email: string
  phone: string
  address?: string
  logoUrl?: string
  primaryColor?: string
  secondaryColor?: string
  facebookUrl?: string
  instagramUrl?: string
}

export interface DealerProfile {
  name: string
  tradingName?: string
  tagline: string
  phone: string
  email: string
}

export interface FinanceLead {
  name: string
  email: string
  phone: string
  contactMethod: 'email' | 'phone' | 'whatsapp'
  message?: string
  calculation: {
    vehiclePrice: number
    deposit: number
    termMonths: number
    apr: number
    principal: number
    monthlyPayment: number
    totalRepayable: number
    totalInterest: number
  }
}

export interface WalkaroundLead {
  carId: string
  name: string
  email: string
  topic?: string | null
  notes?: string | null
  consentContactVehicle: boolean
  consentMarketing: boolean
}

export interface SellCarLead {
  // Vehicle details
  registration: string
  mileage: number
  make: string
  model: string
  year: number
  condition: 'excellent' | 'good' | 'fair' | 'poor'
  additionalInfo?: string | null
  
  // Contact details
  name: string
  email: string
  phone: string
  county: string
  preferredContact: 'phone' | 'email' | 'whatsapp'
  
  // Estimated value
  estimatedValueMin: number
  estimatedValueMax: number
  
  // Consent
  consentContact: boolean
  consentMarketing: boolean
}

export interface Car {
  id: string
  make: string
  model: string
  year: number
  price: number
  mileage: number
  condition: 'new' | 'used' | 'certified'
  bodyType: string
  transmission: string
  fuel: string
  images: string[]
  description?: string
}
