import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@/lib/supabase'
import type { FinanceLead } from '@/types/dealer'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as FinanceLead
    
    const {
      name,
      email,
      phone,
      contactMethod,
      message,
      calculation,
    } = body
    
    // Validate required fields
    if (!name || !email || !phone || !calculation) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    // Get dealer_id from headers (set by middleware based on domain)
    // For now, use a default dealer_id - in production this comes from domain resolution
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
    
    // Store finance lead
    const { data, error } = await supabase
      .from('leads')
      .insert({
        dealer_id: dealerId,
        name,
        email,
        phone,
        source: 'finance_calculator',
        message: message || null,
        metadata: {
          contactMethod,
          calculation: {
            vehiclePrice: calculation.vehiclePrice,
            deposit: calculation.deposit,
            termMonths: calculation.termMonths,
            apr: calculation.apr,
            principal: calculation.principal,
            monthlyPayment: calculation.monthlyPayment,
            totalRepayable: calculation.totalRepayable,
            totalInterest: calculation.totalInterest,
          }
        },
        gdpr_consent_marketing: true,
        gdpr_consent_timestamp: new Date().toISOString(),
      })
      .select()
      .single()
    
    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        { error: 'Failed to store lead' },
        { status: 500 }
      )
    }
    
    return NextResponse.json({ success: true, leadId: data.id })
    
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
