import { NextRequest, NextResponse } from 'next/server'
import type { Platform } from '@/lib/social/types'

type ScheduleInput = {
  platform: Platform
  caption: string
  imageUrl: string
  vehicleUrl: string
  scheduledFor: string
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ScheduleInput
    if (!body.platform || !body.caption || !body.imageUrl || !body.vehicleUrl || !body.scheduledFor) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      remoteId: `mock_sched_${body.platform}_${Date.now()}`,
      scheduledFor: body.scheduledFor,
    })
  } catch (error) {
    console.error('social_schedule_error', error)
    return NextResponse.json({ error: 'Failed to schedule post' }, { status: 500 })
  }
}
