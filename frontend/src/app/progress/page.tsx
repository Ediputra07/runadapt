'use client'

import { useQuery } from '@tanstack/react-query'
import { AppShell } from '@/components/layout/AppShell'
import { Card } from '@/components/ui/Card'
import { StateMessage } from '@/components/ui/StateMessage'
import { WeeklySummary } from '@/components/WeeklySummary'
import { AdaptationNotice } from '@/components/AdaptationNotice'
import { formatDateId } from '@/lib/date'
import { activityService } from '@/services/activity.service'

export default function ProgressPage() {
  const query = useQuery({ queryKey: ['adaptations'], queryFn: activityService.adaptations })
  return (
    <AppShell title="Progres Latihan" subtitle="Pantau sesi minggu ini dan alasan perubahan rencana.">
      <div className="space-y-6">
        <WeeklySummary showLatest={false} />
        <Card className="space-y-4">
          <h2 className="font-bold">Riwayat adaptasi</h2>
          {query.isPending ? (
            <p role="status">Memuat riwayat...</p>
          ) : query.isError ? (
            <StateMessage variant="error" title="Gagal memuat riwayat"
              description="Periksa koneksi Anda." onRetry={() => void query.refetch()} />
          ) : query.data.length === 0 ? (
            <p className="text-sm">Belum ada penyesuaian latihan.</p>
          ) : (
            <ol className="space-y-4 text-sm">
              {query.data.map(event => (
                <li key={event.id}>
                  <p className="mb-1 text-xs text-[#5C6660]">{formatDateId(event.created_at, 'long')}</p>
                  <AdaptationNotice adaptation={event} />
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </AppShell>
  )
}
