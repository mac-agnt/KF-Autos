import type { InboxThread } from '@/lib/inbox/types'

const MS_TOKEN_URL_TEMPLATE = 'https://login.microsoftonline.com/{tenant}/oauth2/v2.0/token'
const GRAPH_API = 'https://graph.microsoft.com/v1.0/me'

interface OutlookConfig {
  clientId: string
  clientSecret: string
  tenantId: string
  refreshToken: string
}

function getOutlookConfig(): OutlookConfig | null {
  const clientId = process.env.OUTLOOK_CLIENT_ID
  const clientSecret = process.env.OUTLOOK_CLIENT_SECRET
  const tenantId = process.env.OUTLOOK_TENANT_ID || 'common'
  const refreshToken = process.env.OUTLOOK_REFRESH_TOKEN

  if (!clientId || !clientSecret || !refreshToken) return null
  return { clientId, clientSecret, tenantId, refreshToken }
}

export function isOutlookConfigured(): boolean {
  return getOutlookConfig() !== null
}

async function getAccessToken(config: OutlookConfig): Promise<string> {
  const tokenUrl = MS_TOKEN_URL_TEMPLATE.replace('{tenant}', config.tenantId)

  const res = await fetch(tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      refresh_token: config.refreshToken,
      grant_type: 'refresh_token',
      scope: 'https://graph.microsoft.com/Mail.Read offline_access',
    }),
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Outlook token refresh failed (${res.status}): ${body}`)
  }

  const data = await res.json()
  return data.access_token
}

interface GraphMessage {
  id: string
  conversationId: string
  subject: string
  bodyPreview: string
  body: { contentType: string; content: string }
  from: { emailAddress: { name: string; address: string } }
  receivedDateTime: string
  isRead: boolean
}

function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export async function getOutlookThreads(maxResults = 25): Promise<InboxThread[]> {
  const config = getOutlookConfig()
  if (!config) return []

  try {
    const accessToken = await getAccessToken(config)
    const headers = { Authorization: `Bearer ${accessToken}` }

    const res = await fetch(
      `${GRAPH_API}/messages?$top=${maxResults}&$orderby=receivedDateTime desc&$select=id,conversationId,subject,bodyPreview,body,from,receivedDateTime,isRead`,
      { headers }
    )

    if (!res.ok) {
      console.error('[outlook] Failed to list messages:', res.status, await res.text())
      return []
    }

    const data = await res.json()
    const messages: GraphMessage[] = data.value || []

    if (messages.length === 0) return []

    const threadMap = new Map<string, GraphMessage[]>()
    for (const msg of messages) {
      const key = msg.conversationId || msg.id
      const existing = threadMap.get(key) || []
      existing.push(msg)
      threadMap.set(key, existing)
    }

    const threads: InboxThread[] = []
    for (const [convId, msgs] of threadMap) {
      msgs.sort(
        (a, b) => new Date(a.receivedDateTime).getTime() - new Date(b.receivedDateTime).getTime()
      )

      const first = msgs[0]
      const last = msgs[msgs.length - 1]
      const hasUnread = msgs.some((m) => !m.isRead)

      threads.push({
        id: `outlook-${convId}`,
        source: 'email',
        fromName: first.from.emailAddress.name || first.from.emailAddress.address,
        fromHandle: first.from.emailAddress.address,
        preview: first.subject || last.bodyPreview || 'No subject',
        lastMessageAt: last.receivedDateTime,
        unread: hasUnread,
        contact: { email: first.from.emailAddress.address },
        messages: msgs.map((m) => {
          const bodyText =
            m.body.contentType === 'text'
              ? m.body.content
              : stripHtml(m.body.content)

          return {
            id: `outlook-${m.id}`,
            at: m.receivedDateTime,
            direction: 'in' as const,
            text: (bodyText || m.bodyPreview || '').slice(0, 2000),
          }
        }),
      })
    }

    threads.sort(
      (a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
    )
    return threads
  } catch (err) {
    console.error('[outlook] Error fetching emails:', err)
    return []
  }
}
