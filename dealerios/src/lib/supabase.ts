/**
 * Supabase Client Configuration
 * 
 * This module provides typed Supabase clients for use throughout the application.
 * It supports both client-side and server-side operations.
 */

import { createClient } from '@supabase/supabase-js'

// Environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
// Supabase has legacy `service_role` JWT keys and newer `sb_secret_...` secret keys.
// Prefer SUPABASE_SECRET_KEY when available; fall back to legacy service role.
const supabaseServiceKey = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY

/**
 * Check if Supabase is configured
 */
export const isSupabaseConfigured = (): boolean => {
  return Boolean(supabaseUrl && supabaseAnonKey)
}

/**
 * Client-side Supabase client
 * Safe to use in browser - uses anonymous key with Row Level Security
 */
export const createBrowserClient = () => {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase not configured. Using static data mode.')
    return null
  }
  
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  })
}

/**
 * Server-side Supabase client with elevated privileges
 * ONLY use in API routes and server components
 * Never expose this client or its key to the browser
 */
export const createServerClient = () => {
  if (!supabaseUrl || !supabaseServiceKey) {
    console.warn('Supabase server key not configured (set SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY).')
    return null
  }
  
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}

/**
 * Singleton client for client-side use
 */
let browserClient: ReturnType<typeof createBrowserClient> | null = null

export const getSupabaseClient = () => {
  // This helper is intended for client-side usage.
  // For server-side operations, prefer createServerClient() in API routes.
  if (typeof window === 'undefined') return null
  
  // Client-side: use singleton
  if (!browserClient) {
    browserClient = createBrowserClient()
  }
  return browserClient
}

