'use client'

import { useQuery } from '@tanstack/react-query'
import { AppShell } from '@/components/layout/AppShell'
import { Card } from '@/components/ui/Card'
import { StateMessage } from '@/components/ui/StateMessage'
import { SessionActions } from '@/components/SessionActions'
import { formatDateId } from '@/lib/date'
import { activityService } from '@/services/activity.service'

export default function HistoryPage() {
  const query = useQuery({ queryKey: ['runs'], queryFn: activityService.runs })
  return (
    <AppShell title="Aktivitas Lari" subtitle="Catat hasil lari dari rencana atau latihan mandiri.">
      <div className="activity-layout space-y-6">
        <Card className="space-y-4">
          <h2 className="text-lg font-extrabold tracking-tight">Catat lari</h2>
          <SessionActions />
        </Card>
        <Card className="space-y-4">
          <h2 className="text-lg font-extrabold tracking-tight">Riwayat lari</h2>
          {query.isPending ? (
            <p role="status">Memuat riwayat...</p>
          ) : query.isError ? (
            <StateMessage variant="error" title="Gagal memuat riwayat"
              description="Periksa koneksi Anda." onRetry={() => void query.refetch()} />
          ) : query.data.length === 0 ? (
            <p className="text-sm">Belum ada aktivitas lari.</p>
          ) : (
            <ul className="divide-y divide-[#E6EAE4] text-sm">
              {query.data.map(run => (
                <li className="flex flex-wrap justify-between gap-2 py-3" key={run.id}>
                  <div>
                    <strong>{formatDateId(run.run_date)}</strong>
                    <p className="text-xs text-[#5C6660]">{run.plan_session_id ? 'Sesi rencana' : 'Lari mandiri'}</p>
                  </div>
                  <p>{Number(run.distance_km).toLocaleString('id-ID')} km · {run.duration_min} menit · RPE {run.rpe}/10</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </AppShell>
  )
}
