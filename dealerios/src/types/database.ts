/**
 * Supabase Database Types
 * 
 * These types define the structure of your Supabase database tables.
 * Update these types when you modify your database schema.
 * 
 * You can generate these automatically using:
 * npx supabase gen types typescript --project-id your-project-id > src/types/database.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      // =====================================================================
      // VEHICLES TABLE
      // =====================================================================
      vehicles: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          year: number
          make: string
          model: string
          variant: string | null
          price: number
          original_price: number | null
          mileage: number
          fuel: 'Petrol' | 'Diesel' | 'Hybrid' | 'Electric' | 'Plug-in Hybrid'
          transmission: 'Manual' | 'Automatic'
          body_type: string
          color: string
          doors: number
          seats: number
          engine_size: string | null
          co2: number | null
          county: string
          registration: string
          nct_expiry: string | null
          taxed: string | null
          owners: number
          description: string
          features: string[]
          images: string[]
          condition: 'used' | 'new'
          is_featured: boolean
          is_on_sale: boolean
          warranty: string | null
          // EV-specific fields
          ev_range_km: number | null
          battery_kwh: number | null
          charge_time_ac_hours: number | null
          fast_charge_10_to_80_min: number | null
          drivetrain: string | null
          // Status
          status: 'active' | 'sold' | 'reserved' | 'pending'
        }
        Insert: Omit<Database['public']['Tables']['vehicles']['Row'], 'id' | 'created_at' | 'updated_at'> & {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['vehicles']['Insert']>
      }

      // =====================================================================
      // LEADS TABLE - Finance/Contact Inquiries
      // =====================================================================
      leads: {
        Row: {
          id: string
          created_at: string
          type: 'finance' | 'contact' | 'walkaround' | 'sell_car'
          name: string
          email: string
          phone: string
          contact_method: 'email' | 'phone' | 'whatsapp'
          message: string | null
          vehicle_id: string | null
          metadata: Json
          status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost'
          notes: string | null
        }
        Insert: Omit<Database['public']['Tables']['leads']['Row'], 'id' | 'created_at'> & {
          id?: string
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['leads']['Insert']>
      }

      // =====================================================================
      // DEALER SETTINGS TABLE
      // =====================================================================
      dealer_settings: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          name: string
          trading_name: string | null
          tagline: string | null
          description: string | null
          phone: string
          email: string
          whatsapp: string | null
          address_street: string
          address_area: string | null
          address_city: string
          address_county: string | null
          address_postcode: string
          address_country: string
          hours_weekday: string
          hours_saturday: string
          hours_sunday: string
          social_facebook: string | null
          social_instagram: string | null
          social_twitter: string | null
          logo_url: string | null
          primary_color: string | null
        }
        Insert: Omit<Database['public']['Tables']['dealer_settings']['Row'], 'id' | 'created_at' | 'updated_at'> & {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['dealer_settings']['Insert']>
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

// Helper types for easier use
export type Vehicle = Database['public']['Tables']['vehicles']['Row']
export type VehicleInsert = Database['public']['Tables']['vehicles']['Insert']
export type VehicleUpdate = Database['public']['Tables']['vehicles']['Update']

export type Lead = Database['public']['Tables']['leads']['Row']
export type LeadInsert = Database['public']['Tables']['leads']['Insert']
export type LeadUpdate = Database['public']['Tables']['leads']['Update']

export type DealerSettings = Database['public']['Tables']['dealer_settings']['Row']

