import api from '@/lib/api'
import type { AuthUser, RunnerProfile } from '@/store/useAuthStore'

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  password_confirmation: string
}

export interface AuthResponse {
  user: AuthUser
  token: string
}

export interface MeResponse {
  user: AuthUser
}

export interface ProfileResponse {
  data: RunnerProfile | null
}

export const authService = {
  register: async (payload: RegisterPayload): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/auth/register', payload)
    return res.data
  },

  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/auth/login', payload)
    return res.data
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout')
  },

  me: async (): Promise<AuthUser> => {
    const res = await api.get<MeResponse>('/me')
    return res.data.user
  },

  getProfile: async (): Promise<RunnerProfile | null> => {
    const res = await api.get<ProfileResponse>('/profile')
    return res.data.data
  },
}
