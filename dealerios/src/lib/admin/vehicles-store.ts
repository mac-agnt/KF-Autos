import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase'
import { vehicles as staticVehicles } from '@/data/inventory'
import { siteConfig } from '@/config/site.config'

export interface AdminVehicleListItem {
  id: string
  year: number
  make: string
  model: string
  price: number
  condition: 'used' | 'new'
  fuel: string
  mileage: number
  isFeatured?: boolean
  status?: string
  images: string[]
  registration?: string
}

export async function fetchAdminVehicles(): Promise<AdminVehicleListItem[]> {
  if (isSupabaseConfigured() && siteConfig.dataSource.inventorySource === 'supabase') {
    const client = getSupabaseClient()
    if (client) {
      const { data, error } = await client
        .from('vehicles')
        .select('id, year, make, model, price, condition, fuel, mileage, is_featured, status, images, registration')
        .order('created_at', { ascending: false })

      if (!error && data) {
        return data.map((v) => ({
          id: v.id,
          year: v.year,
          make: v.make,
          model: v.model,
          price: v.price,
          condition: v.condition,
          fuel: v.fuel,
          mileage: v.mileage,
          isFeatured: v.is_featured,
          status: v.status,
          images: v.images || [],
          registration: v.registration || undefined,
        }))
      }
    }
  }

  return staticVehicles.map((v) => ({
    id: v.id,
    year: v.year,
    make: v.make,
    model: v.model,
    price: v.price,
    condition: v.condition,
    fuel: v.fuel,
    mileage: v.mileage,
    isFeatured: v.isFeatured,
    status: 'active',
    images: v.images || [],
    registration: v.registration,
  }))
}
