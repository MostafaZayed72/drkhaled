import type { DashboardUser, UserRole } from '~/types/database'

const ADMIN_SECRET = 'drkhaled-123456'

export function useDashboardUsers() {
  const { supabase, isConfigured } = useSupabase()

  const loginWithRole = async (username: string, password: string): Promise<DashboardUser> => {
    if (!isConfigured || !supabase) {
      throw new Error('SUPABASE_NOT_CONFIGURED')
    }

    const { data, error } = await supabase.rpc('dashboard_login', {
      p_username: username.trim(),
      p_password: password,
    })

    if (error) {
      throw new Error('INVALID_CREDENTIALS')
    }

    return data as DashboardUser
  }

  const fetchUsersAdmin = async (): Promise<DashboardUser[]> => {
    if (!isConfigured || !supabase) return []

    const { data, error } = await supabase.rpc('admin_get_users', {
      p_secret: ADMIN_SECRET,
    })

    if (error) throw error
    return (data ?? []) as DashboardUser[]
  }

  const upsertUserAdmin = async (user: {
    id?: string
    username?: string
    full_name: string
    password?: string
    role: UserRole
    is_active: boolean
  }) => {
    if (!isConfigured || !supabase) throw new Error('SUPABASE_NOT_CONFIGURED')

    const { error } = await supabase.rpc('admin_upsert_user', {
      p_secret: ADMIN_SECRET,
      p_user: user,
    })

    if (error) throw error
  }

  const deleteUserAdmin = async (userId: string) => {
    if (!isConfigured || !supabase) throw new Error('SUPABASE_NOT_CONFIGURED')

    const { error } = await supabase.rpc('admin_delete_user', {
      p_secret: ADMIN_SECRET,
      p_user_id: userId,
    })

    if (error) throw error
  }

  return {
    loginWithRole,
    fetchUsersAdmin,
    upsertUserAdmin,
    deleteUserAdmin,
  }
}
