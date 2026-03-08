'use client'

import { useEffect, useState } from 'react'
import {
  Search,
  Mail,
  Phone,
  MessageCircle,
  Car,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  CheckCircle,
  Clock,
  XCircle,
  User,
} from 'lucide-react'
import { fetchAdminLeads, updateAdminLeadStatus, type AdminLead, type AdminLeadStatus } from '@/lib/admin/leads-store'
import SectionHeader from '@/components/admin/ui/SectionHeader'
import GlassBadge from '@/components/admin/ui/GlassBadge'
import GlassPanel from '@/components/admin/ui/GlassPanel'

const typeLabels: Record<string, { label: string; variant: 'success' | 'info' | 'accent' | 'warning' }> = {
  finance: { label: 'Finance', variant: 'success' },
  contact: { label: 'Contact', variant: 'info' },
  walkaround: { label: 'Walkaround', variant: 'accent' },
  sell_car: { label: 'Sell Car', variant: 'warning' },
}

const statusLabels: Record<string, { label: string; variant: 'accent' | 'info' | 'success' | 'neutral' | 'danger'; icon: typeof Clock }> = {
  new: { label: 'New', variant: 'accent', icon: Clock },
  contacted: { label: 'Contacted', variant: 'info', icon: Phone },
  qualified: { label: 'Qualified', variant: 'info', icon: CheckCircle },
  converted: { label: 'Converted', variant: 'success', icon: CheckCircle },
  lost: { label: 'Lost', variant: 'neutral', icon: XCircle },
}

export default function LeadsPage() {
  const [leads, setLeads] = useState<AdminLead[]>([])
  const [filteredLeads, setFilteredLeads] = useState<AdminLead[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [isLoading, setIsLoading] = useState(true)
  const [expandedLead, setExpandedLead] = useState<string | null>(null)

  useEffect(() => {
    async function loadLeads() {
      const data = await fetchAdminLeads()
      setLeads(data)
      setIsLoading(false)
    }
    loadLeads()
  }, [])

  useEffect(() => {
    let filtered = [...leads]
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (l) =>
          l.name.toLowerCase().includes(query) ||
          l.email.toLowerCase().includes(query) ||
          Boolean(l.phone?.includes(query))
      )
    }
    if (typeFilter !== 'all') filtered = filtered.filter((l) => l.type === typeFilter)
    if (statusFilter !== 'all') filtered = filtered.filter((l) => l.status === statusFilter)
    setFilteredLeads(filtered)
  }, [searchQuery, typeFilter, statusFilter, leads])

  async function updateStatus(id: string, status: AdminLeadStatus) {
    await updateAdminLeadStatus(id, status)
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)))
  }

  function formatDate(dateString: string) {
    const date = new Date(dateString)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    if (diff < 1000 * 60 * 60) return `${Math.floor(diff / (1000 * 60))}m ago`
    if (diff < 1000 * 60 * 60 * 24) return `${Math.floor(diff / (1000 * 60 * 60))}h ago`
    if (diff < 1000 * 60 * 60 * 24 * 7) return `${Math.floor(diff / (1000 * 60 * 60 * 24))}d ago`
    return date.toLocaleDateString('en-IE')
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-pulse text-sm text-muted-foreground">Loading leads...</div>
      </div>
    )
  }

  const newLeadsCount = leads.filter((l) => l.status === 'new').length

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Leads"
        subtitle={`Manage customer inquiries and leads (${leads.length} total, ${newLeadsCount} new)`}
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            placeholder="Search by name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="glass-input pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="glass-select"
          >
            <option value="all">All Types</option>
            <option value="finance">Finance</option>
            <option value="contact">Contact</option>
            <option value="walkaround">Walkaround</option>
            <option value="sell_car">Sell Car</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="glass-select"
          >
            <option value="all">All Status</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="qualified">Qualified</option>
            <option value="converted">Converted</option>
            <option value="lost">Lost</option>
          </select>
        </div>
      </div>

      {/* Leads List */}
      <div className="space-y-2">
        {filteredLeads.length === 0 ? (
          <GlassPanel className="!p-10 text-center">
            <User className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-50" />
            <p className="text-sm text-muted-foreground">No leads match your filters</p>
          </GlassPanel>
        ) : (
          filteredLeads.map((lead) => {
            const typeInfo = typeLabels[lead.type] || { label: lead.type, variant: 'neutral' as const }
            const statusInfo = statusLabels[lead.status] || { label: lead.status, variant: 'neutral' as const, icon: Clock }
            const StatusIcon = statusInfo.icon
            const isExpanded = expandedLead === lead.id

            return (
              <div key={lead.id} className="glass-surface overflow-hidden !rounded-xl">
                <div
                  className="p-4 cursor-pointer hover:bg-white/[0.02] transition-colors duration-100"
                  onClick={() => setExpandedLead(isExpanded ? null : lead.id)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-white/[0.04] flex items-center justify-center flex-shrink-0">
                        <User className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[13px] font-medium text-foreground">{lead.name}</span>
                          <GlassBadge variant={typeInfo.variant}>{typeInfo.label}</GlassBadge>
                          <GlassBadge variant={statusInfo.variant}>
                            <StatusIcon className="w-3 h-3" />
                            {statusInfo.label}
                          </GlassBadge>
                        </div>
                        <div className="text-xs text-muted-foreground truncate mt-0.5">{lead.email}</div>
                        {lead.message ? (
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{lead.message}</p>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-[11px] text-muted-foreground">{formatDate(lead.created_at)}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                </div>

                {isExpanded ? (
                  <div className="border-t border-white/[0.06] p-4 bg-white/[0.02] space-y-4">
                    <div className="flex flex-wrap gap-4">
                      <a
                        href={`mailto:${lead.email}`}
                        className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        {lead.email}
                      </a>
                      {lead.phone ? (
                        <a
                          href={`tel:${lead.phone}`}
                          className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          {lead.phone}
                        </a>
                      ) : null}
                      {lead.contact_method === 'whatsapp' && lead.phone ? (
                        <a
                          href={`https://wa.me/${lead.phone.replace(/\s/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp
                        </a>
                      ) : null}
                    </div>

                    {lead.message ? (
                      <div>
                        <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-1">
                          Message
                        </p>
                        <p className="text-xs text-foreground glass-surface-raised p-3 !rounded-lg">
                          {lead.message}
                        </p>
                      </div>
                    ) : null}

                    {lead.vehicle_id ? (
                      <a
                        href={`/vehicles/${lead.vehicle_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-xs text-primary hover:underline"
                      >
                        <Car className="w-3.5 h-3.5" />
                        View Vehicle
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : null}

                    <div className="flex items-center gap-1.5 pt-3 border-t border-white/[0.06]">
                      <span className="text-[11px] text-muted-foreground mr-1">Status:</span>
                      {(['new', 'contacted', 'qualified', 'converted', 'lost'] as const).map((status) => (
                        <button
                          key={status}
                          onClick={() => updateStatus(lead.id, status)}
                          className={`h-7 px-2.5 rounded-md text-[11px] font-medium transition-colors ${
                            lead.status === status
                              ? 'bg-primary/15 text-primary border border-primary/30'
                              : 'glass-btn'
                          }`}
                        >
                          {statusLabels[status].label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
