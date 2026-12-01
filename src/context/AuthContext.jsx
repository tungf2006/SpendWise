import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { supabase } from '@/lib/supabaseClient'
import { AuthContext } from './useAuth'

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isRecovery, setIsRecovery] = useState(false)
  const [accountDisabled, setAccountDisabled] = useState(false)

  const mountedRef = useRef(false)
  const currentUserIdRef = useRef(null)
  const requestIdRef = useRef(0)

  const fetchProfile = useCallback(async (currentUser) => {
    const requestId = ++requestIdRef.current

    try {
      const { data: existingProfile, error: fetchError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentUser.id)
        .maybeSingle()

      if (fetchError) throw fetchError

      if (existingProfile?.status === 'disabled') {
        if (mountedRef.current) {
          setAccountDisabled(true)
          setProfile(null)
          setUser(null)
          setSession(null)
        }
        await supabase.auth.signOut({ scope: 'local' })
        return null
      }

      if (
        mountedRef.current &&
        currentUserIdRef.current === currentUser.id &&
        requestIdRef.current === requestId
      ) {
        setAccountDisabled(false)
        setProfile(existingProfile ?? null)
      }

      return existingProfile ?? null
    } catch (error) {
      console.error('Lỗi khi tải hồ sơ:', error)
      throw error
    } finally {
      if (
        mountedRef.current &&
        currentUserIdRef.current === currentUser.id &&
        requestIdRef.current === requestId
      ) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    mountedRef.current = true
    let profileTimer

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, nextSession) => {
        const nextUser = nextSession?.user ?? null
        const nextUserId = nextUser?.id ?? null
        const previousUserId = currentUserIdRef.current

        setSession(nextSession ?? null)
        setUser(nextUser)

        if (event === 'PASSWORD_RECOVERY') {
          setIsRecovery(true)
        } else if (event === 'SIGNED_OUT') {
          setIsRecovery(false)
        } else if (event === 'SIGNED_IN' && nextUserId !== previousUserId) {
          setIsRecovery(false)
        }

        // Cập nhật lại profile khi user metadata / email thay đổi
        if (event === 'USER_UPDATED' && nextUser) {
          currentUserIdRef.current = nextUserId
          if (profileTimer) clearTimeout(profileTimer)
          profileTimer = setTimeout(() => {
            fetchProfile(nextUser).catch(() => {})
          }, 0)
          return
        }

        // Với cùng tài khoản, không tải lại hồ sơ ở mỗi sự kiện TOKEN_REFRESHED
        if (nextUserId && nextUserId === previousUserId) {
          if (event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') {
            setLoading(false)
          }
          return
        }

        currentUserIdRef.current = nextUserId
        requestIdRef.current += 1

        if (profileTimer) clearTimeout(profileTimer)

        if (!nextUser) {
          setProfile(null)
          setLoading(false)
          return
        }

        setProfile(null)
        setLoading(true)

        // Trì hoãn truy vấn sang microtask/macrotask kế tiếp để không khóa auth callback
        profileTimer = setTimeout(() => {
          fetchProfile(nextUser).catch(() => {
            // fetchProfile đã ghi lỗi và kết thúc trạng thái loading
          })
        }, 0)
      }
    )

    return () => {
      mountedRef.current = false
      currentUserIdRef.current = null
      requestIdRef.current += 1
      if (profileTimer) clearTimeout(profileTimer)
      subscription.unsubscribe()
    }
  }, [fetchProfile])

  const signOut = async (options = {}) => {
    const scope = options?.scope || 'local'
    const { error } = await supabase.auth.signOut({ scope })

    if (error) throw error
  }

  const refreshProfile = async () => {
    if (!user) return null
    return fetchProfile(user)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        isRecovery,
        accountDisabled,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
