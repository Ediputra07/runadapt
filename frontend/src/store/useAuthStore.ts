import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UserRole } from '@/types'

export interface AuthUser {
  id: number
  name: string
  email: string
  role?: UserRole
  email_verified_at?: string | null
  created_at?: string
  updated_at?: string
}

export interface RunnerProfile {
  id: number
  user_id: number
  track: 'kompetisi' | 'health' | 'recovery'
  level: 'pemula' | 'menengah' | 'lanjut'
  sessions_per_week: number
  recovery_cleared: boolean | null
  onboarded_at: string | null
  created_at?: string
  updated_at?: string
}

interface AuthState {
  user: AuthUser | null
  token: string | null
  runnerProfile: RunnerProfile | null
  isLoading: boolean
  setAuth: (user: AuthUser, token: string) => void
  setUser: (user: AuthUser) => void
  setRunnerProfile: (profile: RunnerProfile | null) => void
  setLoading: (loading: boolean) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      runnerProfile: null,
      isLoading: false,
      setAuth: (user, token) => set({ user, token }),
      setUser: (user) => set({ user }),
      setRunnerProfile: (runnerProfile) => set({ runnerProfile }),
      setLoading: (isLoading) => set({ isLoading }),
      clearAuth: () => set({ user: null, token: null, runnerProfile: null }),
    }),
    {
      name: 'runadapt-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        runnerProfile: state.runnerProfile,
      }),
    }
  )
)
