import api from '@/lib/api'
import type {
  CreateDailyCheckinPayload,
  CreateDailyCheckinResponse,
  DailyCheckin,
  DailyCheckinListResponse,
  TodayCheckinResponse,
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

  getToday: async (): Promise<DailyCheckin | null> => {
    const res = await api.get<TodayCheckinResponse>('/checkins/today')
    return res.data.data
  },
}
