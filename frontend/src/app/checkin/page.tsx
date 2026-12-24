'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Calendar, CheckCircle2, ClipboardCheck, Clock, Moon, Activity } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { StateMessage } from '@/components/ui/StateMessage'
import { parseLaravelApiError } from '@/lib/api'
import { checkinService } from '@/services/checkin.service'
import type { DailyCheckin, LaravelPaginatedResponse } from '@/types'

function getLocalTodayString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatCheckinDate(dateValue: string): string {
  const datePart = dateValue.slice(0, 10)
  const parsed = new Date(`${datePart}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) {
    return dateValue
  }
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

const checkinSchema = z.object({
  checkin_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal harus YYYY-MM-DD')
    .refine((val) => val <= getLocalTodayString(), {
      message: 'Tanggal check-in tidak boleh melebihi hari ini',
    }),
  sleep_hours: z
    .number({ message: 'Durasi tidur harus berupa angka' })
    .min(0, 'Durasi tidur minimal 0 jam')
    .max(24, 'Durasi tidur maksimal 24 jam'),
  fatigue: z
    .number({ message: 'Tingkat kelelahan harus berupa angka' })
    .int('Tingkat kelelahan harus bilangan bulat')
    .min(1, 'Tingkat kelelahan minimal 1')
    .max(5, 'Tingkat kelelahan maksimal 5'),
  pain: z
    .number({ message: 'Tingkat nyeri harus berupa angka' })
    .int('Tingkat nyeri harus bilangan bulat')
    .min(0, 'Tingkat nyeri minimal 0')
    .max(10, 'Tingkat nyeri maksimal 10'),
  available_minutes: z
    .number({ message: 'Waktu tersedia harus berupa angka' })
    .int('Waktu tersedia harus bilangan bulat')
    .min(0, 'Waktu tersedia minimal 0 menit')
    .max(1440, 'Waktu tersedia maksimal 1440 menit'),
})

type CheckinFormData = z.infer<typeof checkinSchema>

export default function CheckinPage() {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null)

  const todayStr = getLocalTodayString()

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CheckinFormData>({
    resolver: zodResolver(checkinSchema),
    defaultValues: {
      checkin_date: todayStr,
      sleep_hours: 7,
      fatigue: 2,
      pain: 0,
      available_minutes: 45,
    },
  })

  const checkinsQuery = useQuery<LaravelPaginatedResponse<DailyCheckin>>({
    queryKey: ['checkins', page],
    queryFn: () => checkinService.getCheckins(page),
    retry: 1,
  })

  const onSubmit = async (data: CheckinFormData) => {
    setSubmitError(null)
    setSubmitSuccess(null)

    try {
      const response = await checkinService.createCheckin({
        checkin_date: data.checkin_date,
        sleep_hours: data.sleep_hours,
        fatigue: data.fatigue,
        pain: data.pain,
        available_minutes: data.available_minutes,
      })

      setSubmitSuccess(response.message || 'Daily Check-in berhasil disimpan.')
      reset({
        checkin_date: getLocalTodayString(),
        sleep_hours: 7,
        fatigue: 2,
        pain: 0,
        available_minutes: 45,
      })
      setPage(1)
      await queryClient.invalidateQueries({ queryKey: ['checkins'] })
    } catch (err: unknown) {
      const parsed = parseLaravelApiError(
        err,
        'Gagal menyimpan Daily Check-in. Silakan periksa kembali data Anda.'
      )

      const fieldMap: Array<keyof CheckinFormData> = [
        'checkin_date',
        'sleep_hours',
        'fatigue',
        'pain',
        'available_minutes',
      ]
      for (const field of fieldMap) {
        const msg = parsed.fieldErrors[field]?.[0]
        if (msg) {
          setError(field, { message: msg })
        }
      }

      setSubmitError(parsed.message)
    }
  }

  const paginated = checkinsQuery.data
  const items = paginated?.data ?? []

  return (
    <AppShell
      title="Daily Check-in"
      subtitle="Catat kondisi fisik harian Anda sebelum menjalankan sesi latihan"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Daily Check-in */}
        <div className="lg:col-span-5">
          <Card>
            <CardHeader className="border-b border-[#E6EAE4] pb-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#132620] text-[#A8D63B]">
                    <ClipboardCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle className="text-base">Isi Check-in Harian</CardTitle>
                    <p className="text-xs text-[#5C6660]">
                      Satu entri per tanggal untuk setiap akun
                    </p>
                  </div>
                </div>
                <Badge variant="accent">Harian</Badge>
              </div>
            </CardHeader>

            <CardContent className="pt-5">
              {submitSuccess && (
                <div className="mb-4 flex items-start gap-2.5 rounded-sm border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-800">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{submitSuccess}</span>
                </div>
              )}

              {submitError && (
                <div className="mb-4 rounded-sm border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700">
                  {submitError}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <Input
                  {...register('checkin_date')}
                  type="date"
                  max={todayStr}
                  label="Tanggal Check-in"
                  error={errors.checkin_date?.message}
                />

                <Input
                  {...register('sleep_hours', { valueAsNumber: true })}
                  type="number"
                  step="0.5"
                  min={0}
                  max={24}
                  label="Durasi Tidur (jam)"
                  hint="Rentang 0 – 24 jam"
                  error={errors.sleep_hours?.message}
                />

                <Input
                  {...register('fatigue', { valueAsNumber: true })}
                  type="number"
                  step={1}
                  min={1}
                  max={5}
                  label="Tingkat Kelelahan (1–5)"
                  hint="1 = sangat bugar, 5 = sangat lelah"
                  error={errors.fatigue?.message}
                />

                <Input
                  {...register('pain', { valueAsNumber: true })}
                  type="number"
                  step={1}
                  min={0}
                  max={10}
                  label="Tingkat Nyeri (0–10)"
                  hint="0 = tidak nyeri, 10 = nyeri berat"
                  error={errors.pain?.message}
                />

                <Input
                  {...register('available_minutes', { valueAsNumber: true })}
                  type="number"
                  step={5}
                  min={0}
                  max={1440}
                  label="Waktu Tersedia (menit)"
                  hint="Rentang 0 – 1440 menit"
                  error={errors.available_minutes?.message}
                />

                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                  isLoading={isSubmitting}
                  disabled={isSubmitting}
                >
                  Simpan Check-in
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Riwayat Check-in */}
        <div className="lg:col-span-7">
          <Card>
            <CardHeader className="border-b border-[#E6EAE4] pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F7F8F5] text-[#132620]">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle className="text-base">Riwayat Check-in</CardTitle>
                    <p className="text-xs text-[#5C6660]">
                      Catatan check-in harian Anda yang tersimpan
                    </p>
                  </div>
                </div>
                {paginated && (
                  <Badge variant="neutral">Total {paginated.total} entri</Badge>
                )}
              </div>
            </CardHeader>

            <CardContent className="pt-5">
              {checkinsQuery.isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-20 animate-pulse rounded-sm border border-[#E6EAE4] bg-[#F7F8F5]"
                    />
                  ))}
                </div>
              ) : checkinsQuery.isError ? (
                <StateMessage
                  variant="error"
                  title="Gagal Memuat Riwayat Check-in"
                  description={
                    parseLaravelApiError(
                      checkinsQuery.error,
                      'Terjadi kendala saat mengambil riwayat check-in.'
                    ).message
                  }
                  onRetry={() => void checkinsQuery.refetch()}
                  retryLabel="Muat Ulang"
                />
              ) : items.length === 0 ? (
                <StateMessage
                  variant="empty"
                  title="Belum Ada Riwayat Check-in"
                  description="Isi formulir Daily Check-in di samping untuk mencatat kondisi harian pertama Anda."
                />
              ) : (
                <div className="space-y-4">
                  <div className="divide-y divide-[#E6EAE4] rounded-sm border border-[#E6EAE4]">
                    {items.map((item) => (
                      <div key={item.id} className="p-4 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#132620]">
                            {formatCheckinDate(item.checkin_date)}
                          </span>
                          <Badge variant="neutral">
                            {item.checkin_date.slice(0, 10)}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                          <div className="rounded-sm bg-[#F7F8F5] px-3 py-2">
                            <span className="flex items-center gap-1 text-[#5C6660]">
                              <Moon className="h-3 w-3" />
                              Tidur
                            </span>
                            <p className="mt-1 font-semibold text-[#132620]">
                              {item.sleep_hours} jam
                            </p>
                          </div>
                          <div className="rounded-sm bg-[#F7F8F5] px-3 py-2">
                            <span className="flex items-center gap-1 text-[#5C6660]">
                              <Activity className="h-3 w-3" />
                              Kelelahan
                            </span>
                            <p className="mt-1 font-semibold text-[#132620]">
                              {item.fatigue} / 5
                            </p>
                          </div>
                          <div className="rounded-sm bg-[#F7F8F5] px-3 py-2">
                            <span className="text-[#5C6660]">Nyeri</span>
                            <p className="mt-1 font-semibold text-[#132620]">
                              {item.pain} / 10
                            </p>
                          </div>
                          <div className="rounded-sm bg-[#F7F8F5] px-3 py-2">
                            <span className="flex items-center gap-1 text-[#5C6660]">
                              <Clock className="h-3 w-3" />
                              Waktu
                            </span>
                            <p className="mt-1 font-semibold text-[#132620]">
                              {item.available_minutes} mnt
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {paginated && paginated.last_page > 1 && (
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs text-[#5C6660]">
                        Halaman {paginated.current_page} dari {paginated.last_page}
                      </span>
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={!paginated.prev_page_url || checkinsQuery.isFetching}
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                        >
                          Sebelumnya
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={!paginated.next_page_url || checkinsQuery.isFetching}
                          onClick={() => setPage((p) => p + 1)}
                        >
                          Berikutnya
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  )
}
