/**
 * Supabase Authentication Utilities
 * 
 * Handles admin authentication for the dealership panel.
 */

import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

/**
 * Create a Supabase client for authentication
 */
export const createAuthClient = () => {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('[supabase-auth] Supabase not configured for authentication')
    return null
  }
  
  // Log key format (not the full key) for debugging
  const keyPrefix = supabaseAnonKey.slice(0, 15)
  console.log('[supabase-auth] Creating auth client with URL:', supabaseUrl, 'key prefix:', keyPrefix + '...')
  
  return createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  })
}

// Singleton auth client
let authClient: ReturnType<typeof createAuthClient> | null = null

export const getAuthClient = () => {
  if (typeof window === 'undefined') {
    return createAuthClient()
  }
  
  if (!authClient) {
    authClient = createAuthClient()
  }
  return authClient
}

/**
 * Sign in with email and password
 */
export async function signIn(email: string, password: string) {
  const client = getAuthClient()
  if (!client) {
    console.error('[supabase-auth] No auth client available')
    return { error: { message: 'Authentication not configured' } }
  }
  
  console.log('[supabase-auth] Attempting sign-in for:', email)
  
  try {
    const { data, error } = await client.auth.signInWithPassword({
      email,
      password,
    })
    
    if (error) {
      console.error('[supabase-auth] signInWithPassword error:', error)
    } else {
      console.log('[supabase-auth] signInWithPassword success, user:', data?.user?.email)
    }
    
    return { data, error }
  } catch (e) {
    console.error('[supabase-auth] Unexpected error during sign-in:', e)
    return { error: { message: String(e) } }
  }
}

/**
 * Sign out the current user
 */
export async function signOut() {
  const client = getAuthClient()
  if (!client) return
  
  await client.auth.signOut()
}

/**
 * Get the current session
 */
export async function getSession() {
  const client = getAuthClient()
  if (!client) return null
  
  const { data: { session } } = await client.auth.getSession()
  return session
}

/**
 * Get the current user
 */
export async function getCurrentUser() {
  const client = getAuthClient()
  if (!client) return null
  
  const { data: { user } } = await client.auth.getUser()
  return user
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const session = await getSession()
  return !!session
}

