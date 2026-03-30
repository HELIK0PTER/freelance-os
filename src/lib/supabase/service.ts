import { createClient } from '@supabase/supabase-js'
import type { Database } from './types'

/**
 * Service role client — bypasses RLS entirely.
 * Use ONLY in server-side code (Route Handlers, Server Actions).
 * NEVER import this in client components.
 */
export function createServiceClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )
}
