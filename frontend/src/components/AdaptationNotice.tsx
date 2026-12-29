import { formatDateId } from '@/lib/date'
import type { AdaptationEvent, AdaptationSession } from '@/types'

function sessionTarget(session: AdaptationSession): string {
  if (session.type === 'rest') return 'Istirahat'
  const targets = []
  if (session.target_distance_km != null) {
    targets.push(`${Number(session.target_distance_km).toLocaleString('id-ID')} km`)
  }
  if (session.target_duration_min != null) targets.push(`${session.target_duration_min} menit`)
  return targets.join(' / ') || 'Tanpa target'
}

export function AdaptationNotice({ adaptation }: { adaptation: AdaptationEvent }) {
  return (
    <div className="space-y-2 rounded-sm bg-[#F7F8F5] p-3">
      <h3 className="font-semibold">Rencana latihan disesuaikan · {adaptation.rule_code}</h3>
      <p>{adaptation.reason}</p>
      {adaptation.after.map((session) => {
        const previous = adaptation.before.find((s) => s.id === session.id)
        return (
          <p key={session.id} className="text-xs">
            {formatDateId(session.scheduled_date)}{' · '}
            {previous && <>{sessionTarget(previous)} → </>}
            <strong>{sessionTarget(session)}</strong>
          </p>
        )
      })}
    </div>
  )
}
