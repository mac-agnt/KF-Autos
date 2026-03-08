import type { Platform, SocialPostPayload, SocialSchedulePayload } from '@/lib/social/types'

export interface SocialProvider {
  platform: Platform
  publishPost(payload: SocialPostPayload): Promise<{ remoteId: string }>
  schedulePost(payload: SocialSchedulePayload): Promise<{ remoteId: string; scheduledFor: string }>
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const parsed = (await res.json().catch(() => null)) as { error?: string } | null
    throw new Error(parsed?.error || 'Request failed')
  }
  return (await res.json()) as T
}

export function createApiBackedProvider(platform: Platform): SocialProvider {
  return {
    platform,
    publishPost(payload) {
      return postJson<{ remoteId: string }>('/api/social/publish', { ...payload, platform })
    },
    schedulePost(payload) {
      return postJson<{ remoteId: string; scheduledFor: string }>('/api/social/schedule', { ...payload, platform })
    },
  }
}
