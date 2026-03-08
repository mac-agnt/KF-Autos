import { NextRequest, NextResponse } from 'next/server'
import type { Platform } from '@/lib/social/types'

type PublishInput = {
  platform: Platform
  caption: string
  imageUrl: string
  vehicleUrl: string
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as PublishInput
    if (!body.platform || !body.caption || !body.imageUrl || !body.vehicleUrl) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      remoteId: `mock_pub_${body.platform}_${Date.now()}`,
    })
  } catch (error) {
    console.error('social_publish_error', error)
    return NextResponse.json({ error: 'Failed to publish post' }, { status: 500 })
  }
}
