import { fetchAdminLeads, type AdminLead } from '@/lib/admin/leads-store'
import type { InboxThread } from '@/lib/inbox/types'

function getLeadPreview(lead: AdminLead): string {
  if (lead.message?.trim()) return lead.message.trim()
  return `New ${lead.type.replace('_', ' ')} enquiry`
}

export async function getWebsiteInboxThreads(): Promise<InboxThread[]> {
  const leads = await fetchAdminLeads()

  return leads.map((lead) => {
    const firstMessage = getLeadPreview(lead)
    return {
      id: `website-${lead.id}`,
      source: 'website',
      fromName: lead.name || 'Unknown sender',
      fromHandle: lead.email || lead.phone || 'Website enquiry',
      preview: firstMessage,
      lastMessageAt: lead.created_at,
      unread: lead.status === 'new',
      vehicleId: lead.vehicle_id || undefined,
      vehicleLabel: lead.vehicle_id || undefined,
      contact: {
        email: lead.email || undefined,
        phone: lead.phone || undefined,
      },
      messages: [
        {
          id: `${lead.id}-in-1`,
          at: lead.created_at,
          direction: 'in',
          text: firstMessage,
        },
      ],
    }
  })
}
