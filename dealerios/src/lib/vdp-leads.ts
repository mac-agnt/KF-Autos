import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@/lib/supabase'

export interface VdpLeadPayload {
  name?: string
  phone: string
  vehicleSlug: string
  reg?: string
  vehicleTitle: string
  year?: number
  make?: string
  model?: string
  source: 'vdp_details_unlock' | 'vdp_more_info_popup' | 'vdp_get_access'
  pageUrl: string
  timestamp: string
}

type InMemoryLead = VdpLeadPayload & { id: string }
const inMemoryVdpLeads: InMemoryLead[] = []

export async function saveVdpLead(payload: VdpLeadPayload) {
  const supabase =
    createServerClient() ??
    (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      ? createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
      : null)

  if (!supabase) {
    // TODO: Replace in-memory fallback with a persistent DB store in environments
    // where Supabase credentials are intentionally unavailable.
    const fallbackLead: InMemoryLead = {
      ...payload,
      id: `mem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    }
    inMemoryVdpLeads.push(fallbackLead)
    if (process.env.NODE_ENV !== 'production') {
      console.log('vdp_lead_saved_in_memory', fallbackLead)
    }
    return { id: fallbackLead.id }
  }

  const { data, error } = await supabase
    .from('leads')
    .insert({
      type: 'enquiry',
      name: payload.name?.trim() || 'Not provided',
      email: 'not-provided@lead.local',
      phone: payload.phone.trim(),
      contact_method: 'phone',
      message: `VDP details capture for ${payload.vehicleTitle}${payload.reg ? ` (${payload.reg})` : ''}`,
      vehicle_id: payload.vehicleSlug,
      metadata: {
        leadType: payload.source,
        vehicleSlug: payload.vehicleSlug,
        reg: payload.reg || null,
        vehicleTitle: payload.vehicleTitle,
        year: payload.year || null,
        make: payload.make || null,
        model: payload.model || null,
        pageUrl: payload.pageUrl,
        capturedAt: payload.timestamp,
      },
      status: 'new',
      notes: null,
    })
    .select('id')
    .single()

  if (error) {
    throw error
  }

  if (process.env.NODE_ENV !== 'production') {
    console.log('vdp_lead_saved', {
      leadId: data.id,
      vehicleSlug: payload.vehicleSlug,
      phone: payload.phone,
    })
  }

  return data
}
