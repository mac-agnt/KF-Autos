import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase'

export type AdminLeadType = 'finance' | 'contact' | 'walkaround' | 'sell_car'
export type AdminLeadStatus = 'new' | 'contacted' | 'qualified' | 'converted' | 'lost'

export interface AdminLead {
  id: string
  created_at: string
  type: AdminLeadType
  name: string
  email: string
  phone: string | null
  contact_method: string | null
  message: string | null
  vehicle_id: string | null
  metadata: Record<string, unknown>
  status: AdminLeadStatus
  notes: string | null
}

const demoLeads: AdminLead[] = [
  {
    id: '1',
    created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    type: 'finance',
    name: 'John Murphy',
    email: 'john.murphy@email.ie',
    phone: '+353 87 123 4567',
    contact_method: 'phone',
    message: 'Interested in financing a Toyota Corolla',
    vehicle_id: 'toyota-corolla-hybrid-2022-1',
    metadata: {
      calculation: { vehiclePrice: 27950, deposit: 5000, termMonths: 48, monthlyPayment: 520 },
    },
    status: 'new',
    notes: null,
  },
  {
    id: '2',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    type: 'walkaround',
    name: "Sarah O'Brien",
    email: 'sarah.obrien@email.ie',
    phone: '+353 86 234 5678',
    contact_method: 'whatsapp',
    message: 'Can you do a walkaround video of the BMW 3 Series?',
    vehicle_id: 'bmw-3-series-2020-1',
    metadata: { topic: 'Interior and boot space', consentMarketing: true },
    status: 'contacted',
    notes: 'Scheduled video call for tomorrow',
  },
  {
    id: '3',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    type: 'sell_car',
    name: 'Michael Kelly',
    email: 'michael.kelly@email.ie',
    phone: '+353 85 345 6789',
    contact_method: 'email',
    message: 'Looking to sell my 2019 VW Golf',
    vehicle_id: null,
    metadata: {
      vehicle: { make: 'Volkswagen', model: 'Golf', year: 2019, mileage: 65000 },
      estimatedValue: { min: 18000, max: 21000 },
    },
    status: 'qualified',
    notes: 'Good condition, bringing in for inspection Thursday',
  },
  {
    id: '4',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    type: 'contact',
    name: 'Emma Walsh',
    email: 'emma.walsh@email.ie',
    phone: null,
    contact_method: 'email',
    message: 'What warranty options do you have for used cars?',
    vehicle_id: null,
    metadata: {},
    status: 'converted',
    notes: 'Purchased Hyundai Tucson with extended warranty',
  },
]

export async function fetchAdminLeads(): Promise<AdminLead[]> {
  if (isSupabaseConfigured()) {
    const client = getSupabaseClient()
    if (client) {
      const { data, error } = await client.from('leads').select('*').order('created_at', { ascending: false })
      if (!error && data) return data as AdminLead[]
    }
  }
  return demoLeads
}

export async function updateAdminLeadStatus(id: string, status: AdminLeadStatus): Promise<void> {
  if (isSupabaseConfigured()) {
    const client = getSupabaseClient()
    if (client) {
      await client.from('leads').update({ status }).eq('id', id)
    }
  }
}
