/**
 * Leads Service
 * 
 * Handles submission of leads (finance inquiries, contact forms,
 * walkaround requests, sell-your-car submissions) to Supabase.
 */

import { siteConfig } from '@/config/site.config'
import { getSupabaseClient, isSupabaseConfigured } from './supabase'
import type { FinanceLead, WalkaroundLead, SellCarLead } from '@/types/dealer'

export type LeadType = 'finance' | 'contact' | 'walkaround' | 'sell_car'

export interface BaseLeadData {
  name: string
  email: string
  phone?: string
  contactMethod?: 'email' | 'phone' | 'whatsapp'
  message?: string
  vehicleId?: string
}

/**
 * Submit a lead to the database
 */
export async function submitLead(
  type: LeadType,
  data: BaseLeadData,
  metadata: Record<string, unknown> = {}
): Promise<{ success: boolean; id?: string; error?: string }> {
  // If Supabase is not configured, log and return success (demo mode)
  if (!isSupabaseConfigured()) {
    console.log(`[Demo Mode] Lead submitted:`, { type, data, metadata })
    return { success: true, id: 'demo-' + Date.now() }
  }
  
  const client = getSupabaseClient()
  if (!client) {
    console.log(`[No Client] Lead submitted:`, { type, data, metadata })
    return { success: true, id: 'demo-' + Date.now() }
  }
  
  try {
    const { data: result, error } = await client
      .from('leads')
      .insert({
        type,
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        contact_method: data.contactMethod || 'email',
        message: data.message || null,
        vehicle_id: data.vehicleId || null,
        metadata,
        status: 'new',
      })
      .select('id')
      .single()
    
    if (error) {
      console.error('Error submitting lead:', error)
      return { success: false, error: error.message }
    }
    
    return { success: true, id: result.id }
  } catch (err) {
    console.error('Unexpected error submitting lead:', err)
    return { success: false, error: 'An unexpected error occurred' }
  }
}

/**
 * Submit a finance lead
 */
export async function submitFinanceLead(lead: FinanceLead): Promise<{ success: boolean; error?: string }> {
  return submitLead('finance', {
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    contactMethod: lead.contactMethod,
    message: lead.message,
  }, {
    calculation: lead.calculation,
  })
}

/**
 * Submit a walkaround request
 */
export async function submitWalkaroundLead(lead: WalkaroundLead): Promise<{ success: boolean; error?: string }> {
  return submitLead('walkaround', {
    name: lead.name,
    email: lead.email,
    vehicleId: lead.carId,
    message: lead.notes || undefined,
  }, {
    topic: lead.topic,
    consentContactVehicle: lead.consentContactVehicle,
    consentMarketing: lead.consentMarketing,
  })
}

/**
 * Submit a sell-your-car lead
 */
export async function submitSellCarLead(lead: SellCarLead): Promise<{ success: boolean; error?: string }> {
  return submitLead('sell_car', {
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    contactMethod: lead.preferredContact,
    message: lead.additionalInfo || undefined,
  }, {
    vehicle: {
      registration: lead.registration,
      mileage: lead.mileage,
      make: lead.make,
      model: lead.model,
      year: lead.year,
      condition: lead.condition,
    },
    location: {
      county: lead.county,
    },
    estimatedValue: {
      min: lead.estimatedValueMin,
      max: lead.estimatedValueMax,
    },
    consent: {
      contact: lead.consentContact,
      marketing: lead.consentMarketing,
    },
  })
}

/**
 * Submit a general contact form
 */
export async function submitContactLead(data: {
  name: string
  email: string
  phone?: string
  message: string
  contactMethod?: 'email' | 'phone' | 'whatsapp'
}): Promise<{ success: boolean; error?: string }> {
  return submitLead('contact', {
    name: data.name,
    email: data.email,
    phone: data.phone,
    message: data.message,
    contactMethod: data.contactMethod || 'email',
  })
}

/**
 * Get dealer contact info for lead attribution
 */
export function getLeadNotificationInfo() {
  return {
    dealerName: siteConfig.dealership.name,
    dealerEmail: siteConfig.contact.email,
    dealerPhone: siteConfig.contact.phone,
  }
}

