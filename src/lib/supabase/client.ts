/**
 * Supabase Client Configuration
 * 
 * This file exports configured Supabase clients for different use cases:
 * - Browser client (uses anon key)
 * - Server client (uses service role key for admin operations)
 */

import { createClient } from '@supabase/supabase-js'

// Validate environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL environment variable')
}

if (!supabaseAnonKey) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable')
}

/**
 * Browser/Client-side Supabase client
 * Uses the anon key - safe to use in the browser
 * Respects Row Level Security (RLS) policies
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})

/**
 * Server-side Supabase client with admin privileges
 * Uses the service role key - NEVER expose this in the browser!
 * Bypasses Row Level Security (RLS) policies
 * 
 * Only use this in:
 * - API routes (app/api/*)
 * - Server components
 * - Server actions
 */
export const supabaseAdmin = supabaseServiceRoleKey
  ? createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null

// Type exports for TypeScript
export type SupabaseClient = typeof supabase
export type SupabaseAdminClient = typeof supabaseAdmin

