import api from '@/lib/api'
import type {
  CreateDailyCheckinPayload,
  CreateDailyCheckinResponse,
  DailyCheckin,
  DailyCheckinListResponse,
  DailyCheckinShowResponse,
  LaravelPaginatedResponse,
} from '@/types'

export const checkinService = {
  createCheckin: async (
    payload: CreateDailyCheckinPayload
  ): Promise<CreateDailyCheckinResponse> => {
    const res = await api.post<CreateDailyCheckinResponse>('/checkins', payload)
    return res.data
  },

  getCheckins: async (page = 1): Promise<LaravelPaginatedResponse<DailyCheckin>> => {
    const res = await api.get<DailyCheckinListResponse>('/checkins', {
      params: page > 1 ? { page } : undefined,
    })
    return res.data.data
  },

  getCheckinById: async (id: number): Promise<DailyCheckin> => {
    const res = await api.get<DailyCheckinShowResponse>(`/checkins/${id}`)
    return res.data.data
  },
}
