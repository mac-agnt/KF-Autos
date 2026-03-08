import { NextResponse } from 'next/server'
import { getUnifiedInbox, getInboxProviderStatus } from '@/lib/inbox/getUnifiedInbox'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const [threads, status] = await Promise.all([
      getUnifiedInbox(),
      Promise.resolve(getInboxProviderStatus()),
    ])

    return NextResponse.json({ threads, status })
  } catch (err) {
    console.error('[api/admin/inbox] Error:', err)
    return NextResponse.json(
      { threads: [], status: { gmail: false, outlook: false, website: true }, error: 'Failed to fetch inbox' },
      { status: 500 }
    )
  }
}
