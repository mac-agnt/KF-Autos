import { NextRequest, NextResponse } from 'next/server'
import { saveVdpLead, type VdpLeadPayload } from '@/lib/vdp-leads'

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as VdpLeadPayload

    if (!body.phone || !body.vehicleSlug || !body.vehicleTitle || !body.source || !body.pageUrl || !body.timestamp) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    const digits = body.phone.replace(/\D/g, '')
    if (digits.length < 7) {
      return NextResponse.json({ error: 'Invalid phone number' }, { status: 400 })
    }

    await saveVdpLead(body)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('vdp_lead_api_error', error)
    return NextResponse.json({ error: 'Failed to save lead' }, { status: 500 })
  }
}
