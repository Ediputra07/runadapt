import api from '@/lib/api'
import type { RunnerProfile } from '@/store/useAuthStore'
import type { UpdateProfilePayload } from '@/types'

export interface ProfileShowResponse {
  data: RunnerProfile | null
}

export interface ProfileUpdateResponse {
  message: string
  data: RunnerProfile
}

export const profileService = {
  getProfile: async (): Promise<RunnerProfile | null> => {
    const res = await api.get<ProfileShowResponse>('/profile')
    return res.data.data
  },

  updateProfile: async (payload: UpdateProfilePayload): Promise<ProfileUpdateResponse> => {
    const res = await api.put<ProfileUpdateResponse>('/profile', payload)
    return res.data
  },
}
