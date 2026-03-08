/**
 * Vehicle Data Service
 * 
 * This module provides a unified interface for loading vehicle data
 * from either static files or Supabase, based on the site configuration.
 */

import { siteConfig } from '@/config/site.config'
import { getSupabaseClient, isSupabaseConfigured } from './supabase'
import { vehicles as staticVehicles, type Vehicle } from '@/data/inventory'

export type { Vehicle } from '@/data/inventory'

/**
 * Get all vehicles from the configured data source
 */
export async function getVehicles(): Promise<Vehicle[]> {
  const source = siteConfig.dataSource.inventorySource
  
  // Use static data for 'static' source or as fallback
  if ((source as string) === 'static' || !isSupabaseConfigured()) {
    return staticVehicles
  }
  
  // Load from Supabase
  if (source === 'supabase') {
    const client = getSupabaseClient()
    if (!client) return staticVehicles
    
    const { data, error } = await client
      .from('vehicles')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching vehicles from Supabase:', error)
      return staticVehicles
    }
    
    // Map database columns to Vehicle type (snake_case to camelCase)
    return (data || []).map(mapDbVehicleToVehicle)
  }
  
  // API source (future implementation)
  if (source === 'api' && siteConfig.dataSource.apiEndpoint) {
    try {
      const response = await fetch(siteConfig.dataSource.apiEndpoint)
      const data = await response.json()
      return data.vehicles || data
    } catch (error) {
      console.error('Error fetching vehicles from API:', error)
      return staticVehicles
    }
  }
  
  return staticVehicles
}

/**
 * Get a single vehicle by ID
 */
export async function getVehicleById(id: string): Promise<Vehicle | null> {
  const source = siteConfig.dataSource.inventorySource
  
  if ((source as string) === 'static' || !isSupabaseConfigured()) {
    return staticVehicles.find(v => v.id === id) || null
  }
  
  if (source === 'supabase') {
    const client = getSupabaseClient()
    if (!client) return staticVehicles.find(v => v.id === id) || null
    
    const { data, error } = await client
      .from('vehicles')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error || !data) {
      // Fallback to static data
      return staticVehicles.find(v => v.id === id) || null
    }
    
    return mapDbVehicleToVehicle(data)
  }
  
  return staticVehicles.find(v => v.id === id) || null
}

/**
 * Get featured vehicles
 */
export async function getFeaturedVehicles(limit = 6): Promise<Vehicle[]> {
  const vehicles = await getVehicles()
  return vehicles.filter(v => v.isFeatured === true).slice(0, limit)
}

/**
 * Get vehicles on sale
 */
export async function getSaleVehicles(): Promise<Vehicle[]> {
  const vehicles = await getVehicles()
  return vehicles.filter(v => v.isOnSale === true).sort((a, b) => b.year - a.year)
}

/**
 * Get used vehicles
 */
export async function getUsedVehicles(): Promise<Vehicle[]> {
  const vehicles = await getVehicles()
  return vehicles.filter(v => v.condition === 'used').sort((a, b) => b.year - a.year)
}

/**
 * Get new vehicles
 */
export async function getNewVehicles(): Promise<Vehicle[]> {
  const vehicles = await getVehicles()
  return vehicles.filter(v => v.condition === 'new').sort((a, b) => a.price - b.price)
}

/**
 * Get electric vehicles
 */
export async function getElectricVehicles(): Promise<Vehicle[]> {
  const vehicles = await getVehicles()
  return vehicles.filter(v => v.fuel === 'Electric').sort((a, b) => b.year - a.year)
}

/**
 * Search vehicles with filters
 */
export async function searchVehicles(filters: {
  make?: string
  model?: string
  minPrice?: number
  maxPrice?: number
  minYear?: number
  maxYear?: number
  fuel?: string
  transmission?: string
  bodyType?: string
  condition?: 'new' | 'used'
}): Promise<Vehicle[]> {
  let vehicles = await getVehicles()
  
  if (filters.make) {
    vehicles = vehicles.filter(v => v.make.toLowerCase() === filters.make!.toLowerCase())
  }
  if (filters.model) {
    vehicles = vehicles.filter(v => v.model.toLowerCase().includes(filters.model!.toLowerCase()))
  }
  if (filters.minPrice) {
    vehicles = vehicles.filter(v => v.price >= filters.minPrice!)
  }
  if (filters.maxPrice) {
    vehicles = vehicles.filter(v => v.price <= filters.maxPrice!)
  }
  if (filters.minYear) {
    vehicles = vehicles.filter(v => v.year >= filters.minYear!)
  }
  if (filters.maxYear) {
    vehicles = vehicles.filter(v => v.year <= filters.maxYear!)
  }
  if (filters.fuel) {
    vehicles = vehicles.filter(v => v.fuel === filters.fuel)
  }
  if (filters.transmission) {
    vehicles = vehicles.filter(v => v.transmission === filters.transmission)
  }
  if (filters.bodyType) {
    vehicles = vehicles.filter(v => v.bodyType === filters.bodyType)
  }
  if (filters.condition) {
    vehicles = vehicles.filter(v => v.condition === filters.condition)
  }
  
  return vehicles
}

function mapDbVehicleToVehicle(dbVehicle: Record<string, any>): Vehicle {
  return {
    id: dbVehicle.id,
    year: dbVehicle.year,
    make: dbVehicle.make,
    model: dbVehicle.model,
    variant: dbVehicle.variant,
    price: dbVehicle.price,
    originalPrice: dbVehicle.original_price,
    mileage: dbVehicle.mileage,
    fuel: dbVehicle.fuel,
    transmission: dbVehicle.transmission,
    bodyType: dbVehicle.body_type,
    color: dbVehicle.color,
    doors: dbVehicle.doors,
    seats: dbVehicle.seats,
    engineSize: dbVehicle.engine_size,
    co2: dbVehicle.co2,
    county: dbVehicle.county,
    registration: dbVehicle.registration,
    nctExpiry: dbVehicle.nct_expiry,
    taxed: dbVehicle.taxed,
    owners: dbVehicle.owners,
    description: dbVehicle.description,
    features: dbVehicle.features ?? [],
    images: dbVehicle.images ?? [],
    condition: dbVehicle.condition,
    isFeatured: dbVehicle.is_featured,
    isOnSale: dbVehicle.is_on_sale,
    warranty: dbVehicle.warranty,
    proofPack: (dbVehicle as unknown as { proof_pack?: Vehicle['proofPack'] }).proof_pack,
    evRangeKm: dbVehicle.ev_range_km,
    batteryKwh: dbVehicle.battery_kwh,
    chargeTimeAcHours: dbVehicle.charge_time_ac_hours,
    fastCharge10to80Min: dbVehicle.fast_charge_10_to_80_min,
    drivetrain: dbVehicle.drivetrain,
  }
}

