import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | null = null

export function useSupabase() {
  const config = useRuntimeConfig()
  const url = config.public.supabaseUrl
  const key = config.public.supabaseAnonKey

  const isConfigured = Boolean(
    url && key && !url.includes('your-project-id') && !key.includes('your-supabase-anon-key'),
  )

  if (!isConfigured) {
    return {
      supabase: null,
      isConfigured: false,
    }
  }

  if (!client) {
    client = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  }

  return {
    supabase: client,
    isConfigured: true,
  }
}
