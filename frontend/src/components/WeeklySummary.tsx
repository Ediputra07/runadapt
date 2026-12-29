import Link from 'next/link'
import { ArrowRight, ClipboardCheck } from 'lucide-react'
import { SessionStatus } from '@/components/SessionStatus'
import { useQuery } from '@tanstack/react-query'
import { Card } from '@/components/ui/Card'
import { AdaptationNotice } from '@/components/AdaptationNotice'
import { StateMessage } from '@/components/ui/StateMessage'
import { activityService } from '@/services/activity.service'
import { dateInJakarta, formatDateId } from '@/lib/date'
import { SESSION_TYPE_LABELS, STATUS_LABELS } from '@/lib/sessions'

export function WeeklySummary({ showLatest = true }: { showLatest?: boolean }) {
  const query = useQuery({ queryKey: ['dashboard'], queryFn: activityService.dashboard })
  if (query.isPending) return (
    <div role="status" className="skeleton-week motion-safe:animate-pulse">
      <span className="sr-only">Memuat ringkasan minggu ini...</span>
    </div>
  )
  if (query.isError) {
    return (
      <StateMessage variant="error" title="Ringkasan belum tersedia"
        description="Gagal memuat data mingguan." onRetry={() => void query.refetch()} />
    )
  }

  const data = query.data
  const today = dateInJakarta(new Date())
  const sessions = data.sessions_this_week
  const current = sessions.find(item => dateInJakarta(item.scheduled_date) === today)
  const next = current ?? sessions.find(item =>
    dateInJakarta(item.scheduled_date) > today && (item.status === 'planned' || item.status === 'adjusted')
  )
  const compliance = data.compliance_percent
  const hasPlan = data.week !== null
  const checked = data.checkin_today

  return (
    <div className="grid min-w-0 gap-5 sm:gap-6">
      {showLatest && (
        <section className="session-hero" aria-labelledby="next-session">
          <div className="relative z-10 min-w-0">
            <p className="sport-kicker">{current ? 'Sesi hari ini' : next ? 'Sesi berikutnya' : 'Hari ini'}</p>
            <h2 id="next-session">{next ? SESSION_TYPE_LABELS[next.type] : hasPlan ? 'Jeda latihan' : 'Mulai rencana'}</h2>
            <p className="mb-4 text-sm font-semibold text-white/85">
              {next ? formatDateId(next.scheduled_date, 'long') : hasPlan
                ? 'Tidak ada sesi lain yang dijadwalkan minggu ini.' : 'Buat jadwal sesuai profil larimu.'}
            </p>
            {next && (
              <div className="session-metrics">
                {next.target_distance_km != null && (
                  <span><strong>{Number(next.target_distance_km).toLocaleString('id-ID')}</strong> km</span>
                )}
                {next.target_duration_min != null && (
                  <span><strong>{next.target_duration_min}</strong> menit</span>
                )}
                <span>{STATUS_LABELS[next.status]}</span>
              </div>
            )}
            <div className="hero-buttons mt-5 flex flex-wrap gap-3">
              <Link href="/checkin" className="site-cta">
                <ClipboardCheck size={18} aria-hidden /> {checked ? 'Lihat check-in' : 'Isi check-in'}
              </Link>
              <Link href={hasPlan ? '/history' : '/training'} className="site-cta site-ghost">
                {hasPlan ? 'Catat lari' : 'Buat rencana'} <ArrowRight size={17} aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      )}
      {showLatest && data.last_adaptation && <AdaptationNotice adaptation={data.last_adaptation} />}
      <Card className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight">{hasPlan ? 'Latihan minggu ini' : 'Belum ada rencana aktif'}</h2>
            {hasPlan && <p className="mt-1 text-sm text-text-secondary">Minggu {data.week} dari {data.weeks_total}</p>}
          </div>
          <Link href="/training" className="app-text-link">Lihat rencana <ArrowRight size={17} aria-hidden /></Link>
        </div>
        {hasPlan && (
          <div className="grid gap-2">
            <div className="flex justify-between gap-2 text-sm">
              <span>Sesi selesai hingga hari ini</span>
              <strong className="shrink-0">{compliance == null ? 'Belum ada sesi' : compliance + '%'}</strong>
            </div>
            {compliance != null && <progress aria-label="Kepatuhan minggu ini" className="week-progress" max={100} value={compliance} />}
          </div>
        )}
        {sessions.length > 0 && (
          <ul className="divide-y divide-border">
            {sessions.map(session => (
              <li key={session.id} className="week-row" aria-current={session.id === current?.id ? 'date' : undefined}>
                <span className="grid gap-1">
                  <strong>{SESSION_TYPE_LABELS[session.type]}</strong>
                  <span className="text-sm text-text-secondary">
                    {session.id === current?.id && <b>Hari ini · </b>}{formatDateId(session.scheduled_date)}
                  </span>
                </span>
                <SessionStatus status={session.status} />
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {showLatest
            ? <Link className="app-text-link" href="/progress">Lihat progres <ArrowRight size={16} aria-hidden /></Link>
            : <Link className="app-text-link" href="/checkin">{checked ? 'Lihat check-in hari ini' : 'Isi check-in hari ini'}</Link>}
          <Link className="app-text-link" href="/history">Catat lari <ArrowRight size={16} aria-hidden /></Link>
        </div>
      </Card>
    </div>
  )
}
