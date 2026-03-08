'use client'

import { useEffect, useMemo, useState } from 'react'
import type { InboxSource, InboxThread } from '@/lib/inbox/types'
import ThreadList from '@/components/admin/inbox/ThreadList'
import ThreadDetail from '@/components/admin/inbox/ThreadDetail'
import SectionHeader from '@/components/admin/ui/SectionHeader'
import ProviderStatus from '@/components/admin/inbox/ProviderStatus'

interface InboxProviderStatus {
  gmail: boolean
  outlook: boolean
  website: boolean
}

export default function InboxShell() {
  const [threads, setThreads] = useState<InboxThread[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null)
  const [sourceFilter, setSourceFilter] = useState<InboxSource | 'all'>('all')
  const [query, setQuery] = useState('')
  const [showUnreadOnly, setShowUnreadOnly] = useState(false)
  const [providerStatus, setProviderStatus] = useState<InboxProviderStatus>({
    gmail: false,
    outlook: false,
    website: true,
  })

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const res = await fetch('/api/admin/inbox')
        if (!res.ok) throw new Error(`${res.status}`)
        const data = await res.json()
        setThreads(data.threads || [])
        if (data.status) setProviderStatus(data.status)
        setSelectedThreadId(data.threads?.[0]?.id || null)
      } catch (err) {
        console.error('[InboxShell] Failed to load inbox:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filteredThreads = useMemo(() => {
    let next = [...threads]
    if (sourceFilter !== 'all') next = next.filter((t) => t.source === sourceFilter)
    if (showUnreadOnly) next = next.filter((t) => t.unread)
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      next = next.filter(
        (t) =>
          t.fromName.toLowerCase().includes(q) ||
          t.preview.toLowerCase().includes(q) ||
          t.fromHandle.toLowerCase().includes(q)
      )
    }
    return next
  }, [query, showUnreadOnly, sourceFilter, threads])

  useEffect(() => {
    if (!filteredThreads.length) {
      setSelectedThreadId(null)
      return
    }
    if (!selectedThreadId || !filteredThreads.some((t) => t.id === selectedThreadId)) {
      setSelectedThreadId(filteredThreads[0].id)
    }
  }, [filteredThreads, selectedThreadId])

  const selectedThread = useMemo(
    () => threads.find((t) => t.id === selectedThreadId) || null,
    [threads, selectedThreadId]
  )

  function selectThread(id: string) {
    setSelectedThreadId(id)
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, unread: false } : t)))
  }

  function appendMessage(threadId: string, text: string) {
    const nowIso = new Date().toISOString()
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              preview: text,
              lastMessageAt: nowIso,
              messages: [...t.messages, { id: `${threadId}-${Date.now()}`, at: nowIso, direction: 'out', text }],
            }
          : t
      )
    )
  }

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Inbox"
        subtitle="Email enquiries from Gmail, Outlook, and website leads."
      />

      <ProviderStatus status={providerStatus} />

      <div className="grid grid-cols-1 xl:grid-cols-[320px_minmax(0,1fr)] gap-3">
        <ThreadList
          loading={loading}
          threads={filteredThreads}
          selectedThreadId={selectedThreadId}
          sourceFilter={sourceFilter}
          query={query}
          showUnreadOnly={showUnreadOnly}
          onSourceFilterChange={setSourceFilter}
          onQueryChange={setQuery}
          onShowUnreadOnlyChange={setShowUnreadOnly}
          onSelectThread={selectThread}
        />
        <ThreadDetail thread={selectedThread} onAppendMessage={appendMessage} />
      </div>
    </div>
  )
}
