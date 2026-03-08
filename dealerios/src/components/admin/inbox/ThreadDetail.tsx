'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { InboxThread } from '@/lib/inbox/types'
import GlassPanel from '@/components/admin/ui/GlassPanel'

interface ThreadDetailProps {
  thread: InboxThread | null
  onAppendMessage: (threadId: string, text: string) => void
}

function sourceText(source: InboxThread['source']) {
  if (source === 'website') return 'Website'
  if (source === 'whatsapp') return 'WhatsApp'
  return 'Email'
}

function formatStamp(value: string) {
  return new Date(value).toLocaleString('en-IE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export default function ThreadDetail({ thread, onAppendMessage }: ThreadDetailProps) {
  const [replyText, setReplyText] = useState('')

  if (!thread) {
    return (
      <GlassPanel className="flex items-center justify-center min-h-[300px]">
        <p className="text-sm text-muted-foreground">Select a conversation.</p>
      </GlassPanel>
    )
  }

  const canSend = thread.source === 'website'

  return (
    <div className="glass-surface overflow-hidden !p-0 transition-opacity duration-150">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] p-4">
        <div>
          <h2 className="text-base font-semibold text-foreground">{thread.fromName}</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {sourceText(thread.source)} &middot; {thread.fromHandle}
          </p>
        </div>
        <span className="text-[11px] text-muted-foreground shrink-0">
          {formatStamp(thread.lastMessageAt)}
        </span>
      </div>

      {/* Messages */}
      <div className="p-4 space-y-2 max-h-[40vh] overflow-y-auto">
        {thread.messages.map((message) => (
          <div
            key={message.id}
            className={`max-w-[86%] rounded-xl px-3 py-2 text-[13px] ${
              message.direction === 'out'
                ? 'ml-auto bg-primary/10 border border-primary/20 text-foreground'
                : 'bg-white/[0.04] border border-white/[0.06] text-foreground'
            }`}
          >
            <p>{message.text}</p>
            <p className="mt-1 text-[10px] text-muted-foreground">{formatStamp(message.at)}</p>
          </div>
        ))}
      </div>

      {/* Metadata */}
      <div className="border-t border-white/[0.06] p-4 space-y-2">
        <h3 className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
          Metadata
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-xs text-muted-foreground">
          <p>Email: {thread.contact.email || 'N/A'}</p>
          <p>Phone: {thread.contact.phone || 'N/A'}</p>
          <p>Vehicle: {thread.vehicleLabel || 'Not linked'}</p>
          {thread.vehicleId ? (
            <Link
              className="text-primary hover:underline"
              href={`/vehicles/${thread.vehicleId}`}
              target="_blank"
            >
              Open vehicle
            </Link>
          ) : (
            <span>No vehicle reference</span>
          )}
        </div>
      </div>

      {/* Reply */}
      <div className="border-t border-white/[0.06] p-4">
        <div className="flex items-center gap-2">
          <input
            value={replyText}
            onChange={(event) => setReplyText(event.target.value)}
            placeholder={canSend ? 'Reply...' : 'Connect provider to send'}
            disabled={!canSend}
            className="glass-input h-9 text-xs"
          />
          <button
            disabled={!canSend || !replyText.trim()}
            title={!canSend ? 'Connect provider to send' : undefined}
            onClick={() => {
              const trimmed = replyText.trim()
              if (!trimmed) return
              onAppendMessage(thread.id, trimmed)
              setReplyText('')
            }}
            className="glass-btn glass-btn-primary h-9 px-4 text-xs disabled:opacity-40"
          >
            Reply
          </button>
        </div>
      </div>
    </div>
  )
}
