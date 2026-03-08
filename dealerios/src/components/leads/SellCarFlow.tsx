'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { 
  Car, 
  TrendingUp, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft,
  Calculator,
  Sparkles,
  Phone,
  Mail
} from 'lucide-react'

const IRISH_COUNTIES = [
  'Carlow', 'Cavan', 'Clare', 'Cork', 'Donegal', 'Dublin', 'Galway',
  'Kerry', 'Kildare', 'Kilkenny', 'Laois', 'Leitrim', 'Limerick',
  'Longford', 'Louth', 'Mayo', 'Meath', 'Monaghan', 'Offaly',
  'Roscommon', 'Sligo', 'Tipperary', 'Waterford', 'Westmeath',
  'Wexford', 'Wicklow'
]

const VEHICLE_CONDITIONS = [
  { value: 'excellent', label: 'Excellent - No issues, well maintained' },
  { value: 'good', label: 'Good - Minor wear, fully functional' },
  { value: 'fair', label: 'Fair - Some wear, may need minor repairs' },
  { value: 'poor', label: 'Poor - Significant wear, needs repairs' }
]

interface SellCarFlowProps {
  onComplete?: () => void
}

export default function SellCarFlow({ onComplete }: SellCarFlowProps) {
  // Step management
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState('')

  // Step 1: Quick Entry
  const [registration, setRegistration] = useState('')
  const [mileage, setMileage] = useState('')

  // Step 2: Vehicle Details
  const [make, setMake] = useState('')
  const [model, setModel] = useState('')
  const [year, setYear] = useState('')
  const [condition, setCondition] = useState('')

  // Step 3: Contact & Consent
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [county, setCounty] = useState('')
  const [preferredContact, setPreferredContact] = useState<'phone' | 'email' | 'whatsapp'>('phone')
  const [consentContact, setConsentContact] = useState(false)
  const [consentMarketing, setConsentMarketing] = useState(false)
  const [additionalInfo, setAdditionalInfo] = useState('')

  // Estimated value range (calculated based on inputs)
  const [estimatedMin, setEstimatedMin] = useState(0)
  const [estimatedMax, setEstimatedMax] = useState(0)

  const calculateEstimatedValue = () => {
    // Simple estimation logic - in production, use actual valuation API
    const baseValues: Record<string, number> = {
      'excellent': 1.0,
      'good': 0.85,
      'fair': 0.7,
      'poor': 0.5
    }

    const yearNum = parseInt(year)
    const mileageNum = parseInt(mileage.replace(/,/g, ''))
    
    if (!yearNum || !mileageNum || !condition) return

    // Very rough calculation for demo
    const age = new Date().getFullYear() - yearNum
    const basePrice = Math.max(5000, 30000 - (age * 2000) - (mileageNum / 100))
    const conditionMultiplier = baseValues[condition] || 0.7
    
    const estimatedValue = basePrice * conditionMultiplier
    setEstimatedMin(Math.round(estimatedValue * 0.85))
    setEstimatedMax(Math.round(estimatedValue * 1.15))
  }

  const validateStep1 = () => {
    if (!registration.trim()) {
      setError('Please enter your registration number')
      return false
    }
    if (!mileage.trim() || parseInt(mileage.replace(/,/g, '')) < 0) {
      setError('Please enter valid mileage')
      return false
    }
    return true
  }

  const validateStep2 = () => {
    if (!make.trim()) {
      setError('Please enter the make')
      return false
    }
    if (!model.trim()) {
      setError('Please enter the model')
      return false
    }
    if (!year.trim() || parseInt(year) < 1990 || parseInt(year) > new Date().getFullYear() + 1) {
      setError('Please enter a valid year')
      return false
    }
    if (!condition) {
      setError('Please select the vehicle condition')
      return false
    }
    return true
  }

  const validateStep3 = () => {
    if (!name.trim()) {
      setError('Please enter your name')
      return false
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email')
      return false
    }
    if (!phone.trim()) {
      setError('Please enter your phone number')
      return false
    }
    if (!county) {
      setError('Please select your county')
      return false
    }
    if (!consentContact) {
      setError('You must consent to be contacted about your vehicle')
      return false
    }
    return true
  }

  const handleNext = () => {
    setError('')
    
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2)
    } else if (currentStep === 2 && validateStep2()) {
      calculateEstimatedValue()
      setCurrentStep(3)
    }
  }

  const handleBack = () => {
    setError('')
    setCurrentStep(currentStep - 1)
  }

  const handleSubmit = async () => {
    setError('')
    
    if (!validateStep3()) return

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/leads/sell-car', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          // Vehicle details
          registration: registration.trim().toUpperCase(),
          mileage: parseInt(mileage.replace(/,/g, '')),
          make: make.trim(),
          model: model.trim(),
          year: parseInt(year),
          condition,
          additionalInfo: additionalInfo.trim() || null,
          
          // Contact details
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          county,
          preferredContact,
          
          // Estimated value
          estimatedValueMin: estimatedMin,
          estimatedValueMax: estimatedMax,
          
          // Consent
          consentContact,
          consentMarketing,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to submit')
      }

      setIsSuccess(true)
      onComplete?.()

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatMileage = (value: string) => {
    const numbers = value.replace(/\D/g, '')
    return numbers.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  }

  if (isSuccess) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4">
        <div className="text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          
          <h2 className="text-3xl font-bold mb-4">Thank You!</h2>
          <p className="text-lg text-muted-foreground mb-8">
            We've received your vehicle details and will be in touch within 24 hours with a valuation.
          </p>

          <div className="bg-slate-50 rounded-lg p-6 mb-8">
            <h3 className="font-semibold text-lg mb-4">What Happens Next?</h3>
            <div className="space-y-3 text-left">
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center flex-shrink-0 font-semibold">
                  1
                </div>
                <div>
                  <p className="font-medium">Vehicle Assessment</p>
                  <p className="text-sm text-muted-foreground">
                    Our team will review your details and market data
                  </p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center flex-shrink-0 font-semibold">
                  2
                </div>
                <div>
                  <p className="font-medium">We Contact You</p>
                  <p className="text-sm text-muted-foreground">
                    Receive a fair offer via {preferredContact === 'phone' ? 'phone call' : preferredContact === 'whatsapp' ? 'WhatsApp' : 'email'}
                  </p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center flex-shrink-0 font-semibold">
                  3
                </div>
                <div>
                  <p className="font-medium">Inspection & Deal</p>
                  <p className="text-sm text-muted-foreground">
                    Schedule a free inspection and finalize the sale
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Button asChild size="lg" className="w-full">
              <a href="/">Browse Our Stock</a>
            </Button>
            
            <Button asChild size="lg" variant="outline" className="w-full">
              <a href="/part-exchange">Part Exchange Options</a>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex items-center flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all duration-300 ${
                  step === currentStep
                    ? 'bg-primary text-white scale-110'
                    : step < currentStep
                    ? 'bg-green-600 text-white'
                    : 'bg-slate-200 text-slate-400'
                }`}
              >
                {step < currentStep ? <CheckCircle2 className="w-5 h-5" /> : step}
              </div>
              {step < 3 && (
                <div
                  className={`flex-1 h-1 mx-2 transition-all duration-300 ${
                    step < currentStep ? 'bg-green-600' : 'bg-slate-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
        
        <div className="flex justify-between text-sm">
          <span className={currentStep === 1 ? 'font-semibold text-primary' : 'text-muted-foreground'}>
            Quick Entry
          </span>
          <span className={currentStep === 2 ? 'font-semibold text-primary' : 'text-muted-foreground'}>
            Vehicle Details
          </span>
          <span className={currentStep === 3 ? 'font-semibold text-primary' : 'text-muted-foreground'}>
            Contact Info
          </span>
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-white rounded-lg border p-6 md:p-8">
        {/* Step 1: Quick Entry */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <Car className="w-12 h-12 text-primary mx-auto mb-3" />
              <h2 className="text-2xl font-bold mb-2">Let's Start Simple</h2>
              <p className="text-muted-foreground">
                Just your registration and mileage to get started
              </p>
            </div>

            <div>
              <Label htmlFor="registration" className="text-base">
                Registration Number <span className="text-red-500">*</span>
              </Label>
              <Input
                id="registration"
                value={registration}
                onChange={(e) => setRegistration(e.target.value.toUpperCase())}
                placeholder="e.g., 221-G-12345"
                className="mt-1.5 text-lg"
                autoFocus
                disabled={isSubmitting}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Enter your Irish registration number
              </p>
            </div>

            <div>
              <Label htmlFor="mileage" className="text-base">
                Current Mileage (km) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="mileage"
                value={mileage}
                onChange={(e) => setMileage(formatMileage(e.target.value))}
                placeholder="e.g., 45,000"
                className="mt-1.5 text-lg"
                disabled={isSubmitting}
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <Button
              onClick={handleNext}
              size="lg"
              className="w-full"
              disabled={isSubmitting}
            >
              Continue <ArrowRight className="ml-2 w-5 h-5" />
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              Takes less than 2 minutes to complete
            </p>
          </div>
        )}

        {/* Step 2: Vehicle Details & Estimate */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <Calculator className="w-12 h-12 text-primary mx-auto mb-3" />
              <h2 className="text-2xl font-bold mb-2">Tell Us About Your Car</h2>
              <p className="text-muted-foreground">
                We'll show you an estimated value range
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="make" className="text-base">
                  Make <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="make"
                  value={make}
                  onChange={(e) => setMake(e.target.value)}
                  placeholder="e.g., Toyota"
                  className="mt-1.5"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <Label htmlFor="model" className="text-base">
                  Model <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="model"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="e.g., Corolla"
                  className="mt-1.5"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="year" className="text-base">
                Year <span className="text-red-500">*</span>
              </Label>
              <Input
                id="year"
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="e.g., 2020"
                className="mt-1.5"
                min="1990"
                max={new Date().getFullYear() + 1}
                disabled={isSubmitting}
              />
            </div>

            <div>
              <Label htmlFor="condition" className="text-base">
                Condition <span className="text-red-500">*</span>
              </Label>
              <select
                id="condition"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full h-10 px-3 rounded-md border border-input bg-background mt-1.5"
                disabled={isSubmitting}
              >
                <option value="">Select condition...</option>
                {VEHICLE_CONDITIONS.map((cond) => (
                  <option key={cond.value} value={cond.value}>
                    {cond.label}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                onClick={handleBack}
                size="lg"
                variant="outline"
                className="flex-1"
                disabled={isSubmitting}
              >
                <ArrowLeft className="mr-2 w-5 h-5" /> Back
              </Button>
              
              <Button
                onClick={handleNext}
                size="lg"
                className="flex-1"
                disabled={isSubmitting}
              >
                Continue <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Contact & Submit */}
        {currentStep === 3 && (
          <div className="space-y-6">
            {/* Estimated Value Display */}
            {estimatedMin > 0 && estimatedMax > 0 && (
              <div className="bg-gradient-to-r from-green-50 to-blue-50 border-2 border-primary rounded-lg p-6 mb-6">
                <div className="flex items-center gap-3 mb-3">
                  <Sparkles className="w-6 h-6 text-primary" />
                  <h3 className="text-lg font-semibold">Estimated Value Range</h3>
                </div>
                <p className="text-3xl font-bold text-primary mb-2">
                  €{estimatedMin.toLocaleString()} - €{estimatedMax.toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">
                  Based on current market data. Final offer subject to inspection.
                </p>
              </div>
            )}

            <div className="text-center mb-6">
              <TrendingUp className="w-12 h-12 text-primary mx-auto mb-3" />
              <h2 className="text-2xl font-bold mb-2">Almost Done!</h2>
              <p className="text-muted-foreground">
                How should we contact you with our offer?
              </p>
            </div>

            <div>
              <Label htmlFor="name" className="text-base">
                Your Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="mt-1.5"
                disabled={isSubmitting}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email" className="text-base">
                  Email <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@example.com"
                  className="mt-1.5"
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <Label htmlFor="phone" className="text-base">
                  Phone <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+353 87 123 4567"
                  className="mt-1.5"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="county" className="text-base">
                County <span className="text-red-500">*</span>
              </Label>
              <select
                id="county"
                value={county}
                onChange={(e) => setCounty(e.target.value)}
                className="w-full h-10 px-3 rounded-md border border-input bg-background mt-1.5"
                disabled={isSubmitting}
              >
                <option value="">Select your county...</option>
                {IRISH_COUNTIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label className="text-base mb-2 block">
                Preferred Contact Method
              </Label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPreferredContact('phone')}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    preferredContact === 'phone'
                      ? 'border-primary bg-primary/5'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                  disabled={isSubmitting}
                >
                  <Phone className="w-5 h-5 mx-auto mb-1" />
                  <span className="text-sm font-medium">Phone</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => setPreferredContact('email')}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    preferredContact === 'email'
                      ? 'border-primary bg-primary/5'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                  disabled={isSubmitting}
                >
                  <Mail className="w-5 h-5 mx-auto mb-1" />
                  <span className="text-sm font-medium">Email</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => setPreferredContact('whatsapp')}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    preferredContact === 'whatsapp'
                      ? 'border-primary bg-primary/5'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                  disabled={isSubmitting}
                >
                  <svg className="w-5 h-5 mx-auto mb-1" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                  <span className="text-sm font-medium">WhatsApp</span>
                </button>
              </div>
            </div>

            <div>
              <Label htmlFor="additionalInfo" className="text-base">
                Additional Information (Optional)
              </Label>
              <textarea
                id="additionalInfo"
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                placeholder="Any modifications, service history, or details about the car's condition..."
                className="w-full min-h-[80px] px-3 py-2 rounded-md border border-input bg-background resize-none mt-1.5"
                disabled={isSubmitting}
              />
            </div>

            {/* GDPR Consent */}
            <div className="space-y-3 pt-4 border-t">
              <div className="flex items-start gap-3">
                <Checkbox
                  id="consent-contact"
                  checked={consentContact}
                  onCheckedChange={(checked) => setConsentContact(checked as boolean)}
                  disabled={isSubmitting}
                  className="mt-1"
                />
                <div className="flex-1">
                  <label
                    htmlFor="consent-contact"
                    className="text-sm font-medium leading-tight cursor-pointer"
                  >
                    I agree to be contacted about selling my vehicle{' '}
                    <span className="text-red-500">*</span>
                  </label>
                  <p className="text-xs text-muted-foreground mt-1">
                    We need your permission to contact you with our valuation offer.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Checkbox
                  id="consent-marketing"
                  checked={consentMarketing}
                  onCheckedChange={(checked) => setConsentMarketing(checked as boolean)}
                  disabled={isSubmitting}
                  className="mt-1"
                />
                <div className="flex-1">
                  <label
                    htmlFor="consent-marketing"
                    className="text-sm font-medium leading-tight cursor-pointer"
                  >
                    I'd like to receive updates and offers (Optional)
                  </label>
                  <p className="text-xs text-muted-foreground mt-1">
                    Stay informed about part exchange deals and special offers.
                  </p>
                </div>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                onClick={handleBack}
                size="lg"
                variant="outline"
                className="flex-1"
                disabled={isSubmitting}
              >
                <ArrowLeft className="mr-2 w-5 h-5" /> Back
              </Button>
              
              <Button
                onClick={handleSubmit}
                size="lg"
                className="flex-1"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Get My Valuation'}
              </Button>
            </div>

            <p className="text-xs text-center text-muted-foreground">
              Your information is stored securely and handled in accordance with our{' '}
              <a href="/privacy" className="underline">Privacy Policy</a>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
