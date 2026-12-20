import axios from 'axios'
import api from '@/lib/api'
import type { TrainingPlan } from '@/types'

export interface CreatePlanPayload {
  start_date?: string
}

export interface CreatePlanResponse {
  message: string
  data: TrainingPlan
}

export interface CurrentPlanResponse {
  data: TrainingPlan
}

export const planService = {
  createPlan: async (payload?: CreatePlanPayload): Promise<CreatePlanResponse> => {
    const res = await api.post<CreatePlanResponse>('/plans', payload ?? {})
    return res.data
  },

  /**
   * Mengambil rencana latihan aktif melalui GET /api/plans/current.
   * Mengembalikan null jika backend merespons HTTP 404 (Belum ada rencana aktif).
   */
  getCurrentPlan: async (): Promise<TrainingPlan | null> => {
    try {
      const res = await api.get<CurrentPlanResponse>('/plans/current')
      return res.data.data
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        return null
      }
      throw err
    }
  },
}
