import type { InboxThread } from '@/lib/inbox/types'

const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
const GMAIL_API = 'https://gmail.googleapis.com/gmail/v1/users/me'

interface GmailConfig {
  clientId: string
  clientSecret: string
  refreshToken: string
}

function getGmailConfig(): GmailConfig | null {
  const clientId = process.env.GMAIL_CLIENT_ID
  const clientSecret = process.env.GMAIL_CLIENT_SECRET
  const refreshToken = process.env.GMAIL_REFRESH_TOKEN

  if (!clientId || !clientSecret || !refreshToken) return null
  return { clientId, clientSecret, refreshToken }
}

export function isGmailConfigured(): boolean {
  return getGmailConfig() !== null
}

async function getAccessToken(config: GmailConfig): Promise<string> {
  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      refresh_token: config.refreshToken,
      grant_type: 'refresh_token',
    }),
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Gmail token refresh failed (${res.status}): ${body}`)
  }

  const data = await res.json()
  return data.access_token
}

interface GmailMessagePart {
  mimeType: string
  body?: { data?: string; size?: number }
  parts?: GmailMessagePart[]
}

interface GmailHeader {
  name: string
  value: string
}

interface GmailMessage {
  id: string
  threadId: string
  snippet: string
  internalDate: string
  payload: {
    headers: GmailHeader[]
    mimeType: string
    body?: { data?: string; size?: number }
    parts?: GmailMessagePart[]
  }
}

function getHeader(headers: GmailHeader[], name: string): string {
  return headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value ?? ''
}

function extractPlainText(payload: GmailMessage['payload']): string {
  if (payload.mimeType === 'text/plain' && payload.body?.data) {
    return Buffer.from(payload.body.data, 'base64url').toString('utf-8')
  }

  if (payload.parts) {
    for (const part of payload.parts) {
      if (part.mimeType === 'text/plain' && part.body?.data) {
        return Buffer.from(part.body.data, 'base64url').toString('utf-8')
      }
      if (part.parts) {
        for (const sub of part.parts) {
          if (sub.mimeType === 'text/plain' && sub.body?.data) {
            return Buffer.from(sub.body.data, 'base64url').toString('utf-8')
          }
        }
      }
    }
  }

  return ''
}

function parseFromField(from: string): { name: string; email: string } {
  const match = from.match(/^(.+?)\s*<(.+?)>$/)
  if (match) return { name: match[1].replace(/"/g, '').trim(), email: match[2].trim() }
  return { name: from, email: from }
}

export async function getGmailThreads(maxResults = 25): Promise<InboxThread[]> {
  const config = getGmailConfig()
  if (!config) return []

  try {
    const accessToken = await getAccessToken(config)
    const headers = { Authorization: `Bearer ${accessToken}` }

    const listRes = await fetch(
      `${GMAIL_API}/messages?maxResults=${maxResults}&q=in:inbox`,
      { headers }
    )

    if (!listRes.ok) {
      console.error('[gmail] Failed to list messages:', listRes.status, await listRes.text())
      return []
    }

    const listData = await listRes.json()
    const messageIds: { id: string }[] = listData.messages || []

    if (messageIds.length === 0) return []

    const messages: GmailMessage[] = await Promise.all(
      messageIds.slice(0, maxResults).map(async ({ id }) => {
        const msgRes = await fetch(
          `${GMAIL_API}/messages/${id}?format=full`,
          { headers }
        )
        return msgRes.json()
      })
    )

    const threadMap = new Map<string, GmailMessage[]>()
    for (const msg of messages) {
      const existing = threadMap.get(msg.threadId) || []
      existing.push(msg)
      threadMap.set(msg.threadId, existing)
    }

    const threads: InboxThread[] = []
    for (const [threadId, msgs] of threadMap) {
      msgs.sort((a, b) => Number(a.internalDate) - Number(b.internalDate))

      const first = msgs[0]
      const last = msgs[msgs.length - 1]
      const from = parseFromField(getHeader(first.payload.headers, 'From'))
      const subject = getHeader(first.payload.headers, 'Subject')

      threads.push({
        id: `gmail-${threadId}`,
        source: 'email',
        fromName: from.name,
        fromHandle: from.email,
        preview: subject || last.snippet || 'No subject',
        lastMessageAt: new Date(Number(last.internalDate)).toISOString(),
        unread: true,
        contact: { email: from.email },
        messages: msgs.map((m) => {
          const msgFrom = parseFromField(getHeader(m.payload.headers, 'From'))
          const isInbound = msgFrom.email === from.email
          const body = extractPlainText(m.payload) || m.snippet || ''

          return {
            id: `gmail-${m.id}`,
            at: new Date(Number(m.internalDate)).toISOString(),
            direction: isInbound ? ('in' as const) : ('out' as const),
            text: body.slice(0, 2000),
          }
        }),
      })
    }

    threads.sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime())
    return threads
  } catch (err) {
    console.error('[gmail] Error fetching emails:', err)
    return []
  }
}
