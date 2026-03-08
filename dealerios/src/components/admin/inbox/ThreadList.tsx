'use client'

import type { InboxSource, InboxThread } from '@/lib/inbox/types'
import GlassBadge from '@/components/admin/ui/GlassBadge'

interface ThreadListProps {
  loading: boolean
  threads: InboxThread[]
  selectedThreadId: string | null
  sourceFilter: InboxSource | 'all'
  query: string
  showUnreadOnly: boolean
  onSourceFilterChange: (value: InboxSource | 'all') => void
  onQueryChange: (value: string) => void
  onShowUnreadOnlyChange: (value: boolean) => void
  onSelectThread: (id: string) => void
}

function sourceLabel(source: InboxSource) {
  if (source === 'website') return 'Website'
  if (source === 'whatsapp') return 'WhatsApp'
  return 'Email'
}

function sourceVariant(source: InboxSource): 'info' | 'success' | 'accent' {
  if (source === 'website') return 'info'
  if (source === 'whatsapp') return 'success'
  return 'accent'
}

function formatTime(value: string) {
  const date = new Date(value)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  if (diff < 1000 * 60 * 60) return `${Math.max(1, Math.floor(diff / (1000 * 60)))}m`
  if (diff < 1000 * 60 * 60 * 24) return `${Math.floor(diff / (1000 * 60 * 60))}h`
  return date.toLocaleDateString('en-IE')
}

export default function ThreadList({
  loading,
  threads,
  selectedThreadId,
  sourceFilter,
  query,
  showUnreadOnly,
  onSourceFilterChange,
  onQueryChange,
  onShowUnreadOnlyChange,
  onSelectThread,
}: ThreadListProps) {
  return (
    <div className="glass-surface overflow-hidden !p-0">
      {/* Filters */}
      <div className="sticky top-0 z-10 border-b border-white/[0.06] p-3 space-y-2 bg-[rgba(10,13,20,0.7)] backdrop-blur-xl">
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search name or message..."
          className="glass-input h-8 text-xs"
        />
        <div className="flex items-center gap-2">
          <select
            value={sourceFilter}
            onChange={(event) => onSourceFilterChange(event.target.value as InboxSource | 'all')}
            className="glass-select h-8 text-xs"
          >
            <option value="all">All sources</option>
            <option value="website">Website</option>
            <option value="email">Email</option>
            <option value="whatsapp">WhatsApp</option>
          </select>
          <button
            type="button"
            onClick={() => onShowUnreadOnlyChange(!showUnreadOnly)}
            className={`h-8 rounded-lg border px-3 text-xs font-medium transition-colors ${
              showUnreadOnly
                ? 'border-primary/30 bg-primary/10 text-primary'
                : 'glass-btn'
            }`}
          >
            {showUnreadOnly ? 'Unread' : 'All'}
          </button>
        </div>
      </div>

      {/* Thread list */}
      <div className="max-h-[62vh] overflow-y-auto divide-y divide-white/[0.04]">
        {loading ? (
          <div className="p-3 space-y-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-14 rounded-lg bg-white/[0.03] animate-pulse" />
            ))}
          </div>
        ) : threads.length === 0 ? (
          <div className="p-6 text-xs text-muted-foreground">
            No messages match your filters.
          </div>
        ) : (
          threads.map((thread) => {
            const selected = selectedThreadId === thread.id
            return (
              <button
                key={thread.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelectThread(thread.id)}
                className={`w-full text-left px-3 py-3 transition-colors duration-100 ${
                  selected ? 'bg-primary/8' : 'hover:bg-white/[0.03]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {!selected && thread.unread ? (
                        <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                      ) : null}
                      <p className="text-[13px] font-medium text-foreground truncate">
                        {thread.fromName}
                      </p>
                      <GlassBadge variant={sourceVariant(thread.source)}>
                        {sourceLabel(thread.source)}
                      </GlassBadge>
                    </div>
                    <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                      {thread.preview}
                    </p>
                  </div>
                  <span className="text-[10px] text-muted-foreground shrink-0">
                    {formatTime(thread.lastMessageAt)}
                  </span>
                </div>
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}
