import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { createClient } from '@supabase/supabase-js'

type PreferredWindow = {
  day: 'today' | 'tomorrow' | 'week'
  time: 'am' | 'pm' | 'evening'
}

interface TradeInLeadPayload {
  reg: string
  mileage: number
  condition: 'excellent' | 'good' | 'fair'
  estimateLow: number
  estimateHigh: number
  name: string
  phone: string
  preferredWindow: PreferredWindow
  photoUrls: string[]
  source: 'sell_your_car'
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as TradeInLeadPayload

    if (!body.reg || !body.mileage || !body.name || !body.phone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const supabase =
      createServerClient() ??
      (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
        ? createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
        : null)
    if (!supabase) {
      return NextResponse.json({ error: 'Lead store unavailable' }, { status: 500 })
    }

    const { data, error } = await supabase
      .from('leads')
      .insert({
        type: 'sell_car',
        name: body.name.trim(),
        email: 'not-provided@lead.local',
        phone: body.phone.trim(),
        contact_method: 'phone',
        message: `Trade-in lead for ${body.reg.toUpperCase()}`,
        vehicle_id: null,
        metadata: {
          source: body.source,
          tradeIn: {
            registration: body.reg.toUpperCase(),
            mileage: body.mileage,
            condition: body.condition,
            estimateLow: body.estimateLow,
            estimateHigh: body.estimateHigh,
            preferredWindow: body.preferredWindow,
            photoUrls: body.photoUrls || [],
          },
        },
        status: 'new',
        notes: null,
      })
      .select('id')
      .single()

    if (error) {
      console.error('tradein_lead_insert_error', error)
      return NextResponse.json({ error: 'Failed to store lead' }, { status: 500 })
    }

    console.log('tradein_lead_received', {
      leadId: data.id,
      registration: body.reg.toUpperCase(),
      estimate: `${body.estimateLow}-${body.estimateHigh}`,
      photoCount: body.photoUrls?.length || 0,
    })

    return NextResponse.json({ success: true, leadId: data.id })
  } catch (error) {
    console.error('tradein_lead_api_error', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
