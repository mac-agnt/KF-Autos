import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@/lib/supabase'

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

// Rate limiting
const requestCounts = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(identifier: string, maxRequests = 3, windowMs = 60000): boolean {
  const now = Date.now()
  const record = requestCounts.get(identifier)
  
  if (!record || now > record.resetAt) {
    requestCounts.set(identifier, { count: 1, resetAt: now + windowMs })
    return true
  }
  
  if (record.count >= maxRequests) {
    return false
  }
  
  record.count++
  return true
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as SellCarLead
    
    const {
      registration,
      mileage,
      make,
      model,
      year,
      condition,
      additionalInfo,
      name,
      email,
      phone,
      county,
      preferredContact,
      estimatedValueMin,
      estimatedValueMax,
      consentContact,
      consentMarketing,
    } = body
    
    // Rate limiting
    const clientIp = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
    if (!checkRateLimit(clientIp)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      )
    }
    
    // Validate required fields
    if (!registration || !mileage || !make || !model || !year || !condition) {
      return NextResponse.json(
        { error: 'Missing required vehicle details' },
        { status: 400 }
      )
    }
    
    if (!name || !email || !phone || !county) {
      return NextResponse.json(
        { error: 'Missing required contact details' },
        { status: 400 }
      )
    }
    
    // Validate consent
    if (!consentContact) {
      return NextResponse.json(
        { error: 'Contact consent is required' },
        { status: 400 }
      )
    }
    
    // Validate email
    if (!email.includes('@')) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      )
    }
    
    // Validate year
    const currentYear = new Date().getFullYear()
    if (year < 1990 || year > currentYear + 1) {
      return NextResponse.json(
        { error: 'Invalid year' },
        { status: 400 }
      )
    }
    
    // Validate mileage
    if (mileage < 0 || mileage > 1000000) {
      return NextResponse.json(
        { error: 'Invalid mileage' },
        { status: 400 }
      )
    }
    
    // Get dealer_id from headers
    const dealerId = request.headers.get('x-dealer-id') || '1'
    
    const supabase =
      createServerClient() ??
      (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
        ? createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
        : null)
    if (!supabase) {
      return NextResponse.json(
        { error: 'Lead store unavailable' },
        { status: 500 }
      )
    }
    
    // Store sell car lead
    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .insert({
        dealer_id: dealerId,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        source: 'sell_car',
        message: additionalInfo ? additionalInfo.trim() : null,
        metadata: {
          leadType: 'sell_car',
          vehicleDetails: {
            registration: registration.toUpperCase(),
            mileage,
            make: make.trim(),
            model: model.trim(),
            year,
            condition,
          },
          location: {
            county,
          },
          valuation: {
            estimatedMin: estimatedValueMin,
            estimatedMax: estimatedValueMax,
          },
          preferredContact,
          consents: {
            contact: consentContact,
            marketing: consentMarketing,
          },
        },
        gdpr_consent_marketing: consentMarketing,
        gdpr_consent_timestamp: new Date().toISOString(),
      })
      .select()
      .single()
    
    if (leadError) {
      console.error('Database error:', leadError)
      return NextResponse.json(
        { error: 'Failed to store request' },
        { status: 500 }
      )
    }
    
    // TODO: Send notification to dealer
    // TODO: Send confirmation email to customer
    // TODO: Trigger automated valuation workflow
    
    console.log('Sell car lead received:', {
      leadId: lead.id,
      registration: registration.toUpperCase(),
      make,
      model,
      year,
      estimatedRange: `€${estimatedValueMin}-€${estimatedValueMax}`,
    })
    
    return NextResponse.json({
      success: true,
      leadId: lead.id,
      message: 'Sell car request received',
    })
    
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
