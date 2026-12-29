import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { Card } from '@/components/ui/Card'
import { AdaptationNotice } from '@/components/AdaptationNotice'
import { StateMessage } from '@/components/ui/StateMessage'
import { activityService } from '@/services/activity.service'
import { formatDateId } from '@/lib/date'
import { SESSION_TYPE_LABELS, STATUS_LABELS } from '@/lib/sessions'

export function WeeklySummary({ showLatest = true }: { showLatest?: boolean }) {
  const query = useQuery({ queryKey: ['dashboard'], queryFn: activityService.dashboard })
  if (query.isPending) return <p role="status">Memuat ringkasan minggu ini...</p>
  if (query.isError) return <StateMessage variant="error" title="Ringkasan belum tersedia"
    description="Gagal memuat data mingguan." onRetry={() => void query.refetch()} />

  const data = query.data
  return (
    <Card className="space-y-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{data.week === null ? 'Belum ada rencana aktif' : `Minggu ${data.week} dari ${data.weeks_total}`}</h2>
        <Link href="/checkin" className="underline">{data.checkin_today ? 'Lihat check-in hari ini' : 'Isi check-in hari ini'}</Link>
      </div>
      {data.week !== null && (
        <p>{data.compliance_percent === null ? 'Belum ada sesi lari yang jatuh tempo.'
          : `Kepatuhan minggu ini: ${data.compliance_percent}% dari sesi lari yang sudah jatuh tempo.`}</p>
      )}
      <ul className="divide-y divide-[#E6EAE4]">
        {data.sessions_this_week.map(session => (
          <li key={session.id} className="flex flex-wrap justify-between gap-2 py-2">
            <span>{formatDateId(session.scheduled_date)} · {SESSION_TYPE_LABELS[session.type]}</span>
            <strong>{STATUS_LABELS[session.status]}</strong>
          </li>
        ))}
      </ul>
      {showLatest && data.last_adaptation && <AdaptationNotice adaptation={data.last_adaptation} />}
      <div className="flex flex-wrap gap-5 font-semibold underline">
        <Link href="/history">Catat lari</Link>
        <Link href="/training">Buka rencana</Link>
        {showLatest && <Link href="/progress">Riwayat adaptasi</Link>}
      </div>
    </Card>
  )
}
