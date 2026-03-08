import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { createClient } from '@supabase/supabase-js'

interface BookingPayload {
  leadId: string
  bookingPreference: {
    date: string
    window: 'am' | 'pm' | 'evening'
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as BookingPayload
    if (!body.leadId || !body.bookingPreference?.date || !body.bookingPreference?.window) {
      return NextResponse.json({ error: 'Missing booking fields' }, { status: 400 })
    }

    const supabase =
      createServerClient() ??
      (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
        ? createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
        : null)
    if (!supabase) {
      return NextResponse.json({ error: 'Lead store unavailable' }, { status: 500 })
    }

    const { data: existingLead, error: fetchError } = await supabase
      .from('leads')
      .select('metadata')
      .eq('id', body.leadId)
      .single()

    if (fetchError || !existingLead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
    }

    const existingMetadata =
      existingLead.metadata && typeof existingLead.metadata === 'object'
        ? (existingLead.metadata as Record<string, unknown>)
        : {}

    const { error: updateError } = await supabase
      .from('leads')
      .update({
        metadata: {
          ...existingMetadata,
          bookingPreference: body.bookingPreference,
        },
      })
      .eq('id', body.leadId)

    if (updateError) {
      console.error('tradein_booking_update_error', updateError)
      return NextResponse.json({ error: 'Unable to save booking preference' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('tradein_booking_api_error', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
