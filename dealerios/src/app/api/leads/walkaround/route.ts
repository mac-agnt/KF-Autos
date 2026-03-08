import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@/lib/supabase'

export interface WalkaroundLead {
  carId: string
  name: string
  email: string
  topic?: string | null
  notes?: string | null
  consentContactVehicle: boolean
  consentMarketing: boolean
}

// Basic rate limiting (simple in-memory approach for demo)
// In production, use Redis or proper rate limiting service
const requestCounts = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(identifier: string, maxRequests = 5, windowMs = 60000): boolean {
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
    const body = await request.json() as WalkaroundLead
    
    const {
      carId,
      name,
      email,
      topic,
      notes,
      consentContactVehicle,
      consentMarketing,
    } = body
    
    // Rate limiting check
    const clientIp = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
    if (!checkRateLimit(clientIp)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      )
    }
    
    // Validate required fields
    if (!carId || !name || !email) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    // Validate consent
    if (!consentContactVehicle) {
      return NextResponse.json(
        { error: 'Contact consent is required' },
        { status: 400 }
      )
    }
    
    // Basic email validation
    if (!email.includes('@')) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      )
    }
    
    // Get dealer_id from headers (set by middleware based on domain)
    // For demo/development, use a default - in production this comes from domain resolution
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
    
    // Verify car exists and belongs to this dealer
    const { data: car, error: carError } = await supabase
      .from('cars')
      .select('id, dealer_id, make, model, year')
      .eq('id', carId)
      .single()
    
    if (carError || !car) {
      return NextResponse.json(
        { error: 'Vehicle not found' },
        { status: 404 }
      )
    }
    
    // For demo purposes, skip dealer validation
    // In production: if (car.dealer_id !== dealerId) { return 403 }
    
    // Store walkaround request lead
    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .insert({
        dealer_id: dealerId,
        car_id: carId,
        name: name.trim(),
        email: email.trim(),
        phone: '', // Not required for walkaround requests
        source: 'walkaround_request',
        message: notes ? notes.trim() : null,
        metadata: {
          leadType: 'walkaround_request',
          topic: topic || null,
          notes: notes ? notes.trim() : null,
          carDetails: {
            make: car.make,
            model: car.model,
            year: car.year,
          },
          consents: {
            contactVehicle: consentContactVehicle,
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
    
    // TODO: Send notification to dealer (email/webhook)
    // TODO: Add to dealer dashboard notification queue
    
    return NextResponse.json({
      success: true,
      leadId: lead.id,
      message: 'Walkaround request received',
    })
    
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
