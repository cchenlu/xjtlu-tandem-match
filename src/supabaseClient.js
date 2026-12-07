import { createClient } from '@supabase/supabase-js'

const { VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY } = import.meta.env
let client = null
if (location.protocol !== 'file:' && VITE_SUPABASE_URL && VITE_SUPABASE_ANON_KEY) {
  try {
    client = createClient(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(6000) }) },
    })
  } catch {
    // Invalid configuration uses the same local demo as missing configuration.
  }
}

export const supabase = client
