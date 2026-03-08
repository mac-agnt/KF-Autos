import type { InboxThread } from '@/lib/inbox/types'
import { getWebsiteInboxThreads } from '@/lib/inbox/providers/website'
import { getGmailThreads, isGmailConfigured } from '@/lib/inbox/providers/gmail'
import { getOutlookThreads, isOutlookConfigured } from '@/lib/inbox/providers/outlook'

export interface InboxStatus {
  gmail: boolean
  outlook: boolean
  website: boolean
}

export function getInboxProviderStatus(): InboxStatus {
  return {
    gmail: isGmailConfigured(),
    outlook: isOutlookConfigured(),
    website: true,
  }
}

export async function getUnifiedInbox(): Promise<InboxThread[]> {
  const status = getInboxProviderStatus()

  const fetchers: Promise<InboxThread[]>[] = [getWebsiteInboxThreads()]

  if (status.gmail) {
    fetchers.push(getGmailThreads())
  }

  if (status.outlook) {
    fetchers.push(getOutlookThreads())
  }

  const results = await Promise.allSettled(fetchers)

  const threads: InboxThread[] = []
  for (const result of results) {
    if (result.status === 'fulfilled') {
      threads.push(...result.value)
    } else {
      console.error('[inbox] Provider failed:', result.reason)
    }
  }

  return threads.sort(
    (a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
  )
}
