// Domain & API Types aligned with RunAdapt SRS v0.1 & Laravel Backend

export type UserRole = 'runner' | 'admin'

export type RunningPath = 'kompetisi' | 'health' | 'recovery'

export type ExperienceLevel = 'pemula' | 'menengah' | 'lanjut'

export type AdaptationAction = 'rest' | 'deload' | 'hold' | 'progress'

export type ActivitySource = 'strava' | 'manual'

export interface User {
  id: number
  name: string
  email: string
  role?: UserRole
  email_verified_at?: string | null
  created_at?: string
  updated_at?: string
}

export type UpdateProfilePayload =
  | {
      track: 'kompetisi' | 'health'
      level: ExperienceLevel
      sessions_per_week: number
    }
  | {
      track: 'recovery'
      level: ExperienceLevel
      sessions_per_week: number
      recovery_cleared: boolean
    }

export type PlanSessionType = 'easy' | 'interval' | 'long' | 'recovery' | 'rest'
export type PlanSessionIntensity = 'low' | 'moderate' | 'high'
export type PlanSessionStatus = 'planned' | 'done' | 'skipped' | 'adjusted'

export interface PlanSession {
  id: number
  training_plan_id: number
  scheduled_date: string
  type: PlanSessionType
  target_distance_km: string | number | null
  target_duration_min: number | null
  intensity: PlanSessionIntensity
  status: PlanSessionStatus
  created_at?: string
  updated_at?: string
}

export interface TrainingPlan {
  id: number
  user_id: number
  track: RunningPath
  level: ExperienceLevel
  start_date: string
  weeks: number
  status: 'active' | 'archived'
  sessions: PlanSession[]
  created_at?: string
  updated_at?: string
}

export interface ApiErrorResponse {
  message: string
  code?: string
  errors?: Record<string, string[]>
}

export interface DailyCheckin {
  id: number
  user_id: number
  checkin_date: string
  sleep_hours: string | number
  fatigue: number
  pain: number
  available_minutes: number
  created_at?: string
  updated_at?: string
}

export interface CreateDailyCheckinPayload {
  sleep_hours: number
  fatigue: number
  pain: number
  available_minutes: number
}

export interface LaravelPaginatedResponse<T> {
  current_page: number
  data: T[]
  first_page_url?: string
  from: number | null
  last_page: number
  last_page_url?: string
  next_page_url: string | null
  path?: string
  per_page: number
  prev_page_url: string | null
  to: number | null
  total: number
}

export interface CreateDailyCheckinResponse {
  status: 'success'
  message: string
  data: DailyCheckin
  adaptation: AdaptationEvent | null
}

export interface DailyCheckinListResponse {
  status: 'success'
  message: string
  data: LaravelPaginatedResponse<DailyCheckin>
}

export interface TodayCheckinResponse {
  data: DailyCheckin | null
}

export interface ManualRunPayload {
  run_date: string
  distance_km: number
  duration_min: number
  rpe: number // 1-10
  plan_session_id?: number
}

export interface RunLog extends Omit<ManualRunPayload, 'distance_km' | 'plan_session_id'> {
  id: number
  distance_km: string | number
  plan_session_id: number | null
}

export interface DashboardSummary {
  week: number | null
  weeks_total: number | null
  sessions_this_week: PlanSession[]
  compliance_percent: number | null
  checkin_today: boolean
  last_adaptation: AdaptationEvent | null
}

export type AdaptationSession = Pick<
  PlanSession,
  'id' | 'scheduled_date' | 'type' | 'target_distance_km' | 'target_duration_min' | 'intensity'
>

export interface AdaptationEvent {
  id: number
  rule_code: 'R1' | 'R2' | 'R3' | 'R4'
  action: AdaptationAction
  reason: string
  before: AdaptationSession[]
  after: AdaptationSession[]
  created_at: string
}
