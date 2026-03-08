import { NextResponse } from 'next/server'
import { getVehicles } from '@/lib/vehicles'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const vehicles = await getVehicles()
    return NextResponse.json(vehicles)
  } catch (err) {
    console.error('[api/vehicles] Error:', err)
    return NextResponse.json([], { status: 500 })
  }
}
