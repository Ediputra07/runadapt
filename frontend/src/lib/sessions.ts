import type { PlanSession, PlanSessionStatus, PlanSessionType } from '@/types'
import { dateInJakarta } from './date'

export const SESSION_TYPE_LABELS: Record<PlanSessionType, string> = {
  easy: 'Easy Run',
  interval: 'Interval',
  long: 'Long Run',
  recovery: 'Recovery Run',
  rest: 'Istirahat',
}

export function canRecord(session: PlanSession, today: string) {
  return (
    session.type !== 'rest' &&
      (session.status === 'planned' || session.status === 'adjusted') &&
      dateInJakarta(session.scheduled_date) <= today
  )
}

export const STATUS_LABELS: Record<PlanSessionStatus, string> = {
  planned: 'Terjadwal',
  done: 'Selesai',
  skipped: 'Dilewati',
  adjusted: 'Disesuaikan',
}

// Ikuti perhitungan minggu API, dimulai dari tanggal pertama rencana.
export function groupByPlanWeek(start: string, sessions: PlanSession[]) {
  const dayOne = Date.parse(dateInJakarta(start))
  const weeks = new Map<number, PlanSession[]>()
  for (const session of sessions) {
    const date = Date.parse(dateInJakarta(session.scheduled_date))
    const week = 1 + Math.floor((date - dayOne) / (7 * 86400000))
    const group = weeks.get(week) ?? []
    group.push(session)
    weeks.set(week, group)
  }
  return Array.from(weeks.entries())
}
