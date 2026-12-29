import api from '@/lib/api'
import type { AdaptationEvent, DashboardSummary, ManualRunPayload, PlanSession, RunLog } from '@/types'

interface ActivityResponse<T> {
  data: T
  adaptation: AdaptationEvent | null
}

export const activityService = {
  async runs() {
    return (await api.get<{ data: RunLog[] }>('/runs')).data.data
  },
  async logRun(payload: ManualRunPayload) {
    return (await api.post<ActivityResponse<RunLog>>('/runs', payload)).data
  },
  async skip(id: number) {
    return (await api.patch<ActivityResponse<PlanSession>>(`/sessions/${id}`, { status: 'skipped' })).data
  },
  async adaptations() {
    return (await api.get<{ data: AdaptationEvent[] }>('/adaptations')).data.data
  },
  async dashboard() {
    return (await api.get<{ data: DashboardSummary }>('/dashboard')).data.data
  },
}
