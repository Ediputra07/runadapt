import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { AdaptationNotice } from '@/components/AdaptationNotice'
import { parseLaravelApiError } from '@/lib/api'
import { dateInJakarta, formatDateId } from '@/lib/date'
import { canRecord } from '@/lib/sessions'
import { activityService } from '@/services/activity.service'
import type { ManualRunPayload, PlanSession } from '@/types'

type Action = { run: ManualRunPayload } | { skip: number }

export function SessionActions({ session }: { session?: PlanSession }) {
  const client = useQueryClient()
  const [mode, setMode] = useState<'run' | 'skip' | null>(session ? null : 'run')
  const today = dateInJakarta(new Date())
  const actionPanel = useRef<HTMLDivElement>(null)
  const sessionId = session?.id

  useEffect(() => {
    if (!sessionId || !mode) return
    const panel = actionPanel.current
    if (!panel) return
    // Pertahankan keyboard tertutup sampai pelari memilih isian.
    panel.focus({ preventScroll: true })
    panel.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [mode, sessionId])
  const mutation = useMutation({
    mutationFn: async (action: Action) => {
      if ('skip' in action) return activityService.skip(action.skip)
      return activityService.logRun(action.run)
    },
    retry: false,
    onSuccess: () => Promise.all(['runs', 'current-plan', 'adaptations', 'dashboard'].map(
      key => client.invalidateQueries({ queryKey: [key] })
    )),
  })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    mutation.mutate({ run: {
      run_date: session ? dateInJakarta(session.scheduled_date) : String(fields.get('run_date')),
      distance_km: Number(fields.get('distance_km')),
      duration_min: Number(fields.get('duration_min')),
      rpe: Number(fields.get('rpe')),
      ...(session && { plan_session_id: session.id }),
    } })
  }

  if (mutation.isSuccess) {
    return (
      <div role="status" className="space-y-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
        <p>{mutation.variables && 'skip' in mutation.variables ? 'Sesi dilewati.' : 'Aktivitas tersimpan.'}</p>
        {mutation.data.adaptation && <AdaptationNotice adaptation={mutation.data.adaptation} />}
        {!session && <Button size="sm" variant="secondary" onClick={() => mutation.reset()}>Catat lari lagi</Button>}
      </div>
    )
  }

  if (session && !canRecord(session, today)) return null
  if (!mode) {
    return (
      <div className="session-buttons">
        <Button size="sm" onClick={() => setMode('run')}>Catat lari</Button>
        <Button size="sm" variant="secondary" onClick={() => setMode('skip')}>Lewati sesi</Button>
      </div>
    )
  }

  const busy = mutation.isPending
  const cancel = session && (
    <Button type="button" size="sm" variant="secondary" disabled={busy}
      onClick={() => { mutation.reset(); setMode(null) }}>Batal</Button>
  )
  return (
    <div ref={actionPanel} tabIndex={-1} role="group"
      aria-label={mode === 'skip' ? 'Konfirmasi lewati sesi' : 'Hasil lari'}
      className="min-w-0 space-y-3 scroll-mb-4 rounded-lg text-sm">
      {mode === 'skip' && session ? (
        <>
          <p>Lewati sesi {formatDateId(session.scheduled_date)}? Rencana bisa berubah.</p>
          <div className="session-buttons">
            {cancel}
            <Button variant="danger" size="sm" isLoading={busy} onClick={() => mutation.mutate({ skip: session.id })}>
              Ya, lewati
            </Button>
          </div>
        </>
      ) : (
        <form onSubmit={submit} className="activity-form space-y-4">
          <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
            {session ? (
              <p className="self-center">Sesi {formatDateId(session.scheduled_date)}</p>
            ) : (
              <Input label="Tanggal lari" type="date" name="run_date" defaultValue={today} max={today} required
                hint="Otomatis terhubung ke sesi terbuka pada tanggal ini." />
            )}
            <Input label="Jarak (km)" name="distance_km" type="number" inputMode="decimal" min={0.1} max={100} step="0.01" required />
            <Input label="Durasi (menit)" name="duration_min" type="number" inputMode="numeric" min={1} max={600} required />
            <Input label="RPE (1-10)" name="rpe" type="number" inputMode="numeric" min={1} max={10} required
              hint="1 sangat ringan, 10 sangat berat." />
          </fieldset>
          <div className="session-buttons">
            <Button type="submit" isLoading={busy}>Simpan lari</Button>
            {cancel}
          </div>
        </form>
      )}
      {mutation.isError && (
        <p role="alert" className="text-red-700">
          {parseLaravelApiError(mutation.error, 'Gagal menyimpan. Periksa riwayat sebelum mencoba lagi.').message}
        </p>
      )}
    </div>
  )
}
