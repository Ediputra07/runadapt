'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Trophy,
  HeartPulse,
  RefreshCw,
  Check,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  AlertCircle,
} from 'lucide-react'
import { useOnboardingStore } from '@/store/useOnboardingStore'
import { useAuthStore, type RunnerProfile } from '@/store/useAuthStore'
import { profileService } from '@/services/profile.service'
import { planService } from '@/services/plan.service'
import { parseLaravelApiError } from '@/lib/api'
import { getToken } from '@/lib/auth'
import type { ExperienceLevel, RunningPath, UpdateProfilePayload } from '@/types'
import { BrandLogo } from '@/components/ui/BrandLogo'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { StateMessage } from '@/components/ui/StateMessage'

const TRACK_OPTIONS: Array<{
  value: RunningPath
  label: string
  subtitle: string
  description: string
  icon: React.ElementType
}> = [
  {
    value: 'kompetisi',
    label: 'Kompetisi',
    subtitle: 'Performa & Persiapan Lomba',
    description:
      'Untuk pelari yang menargetkan peningkatan pace, daya tahan terstruktur, dan kesiapan menghadapi lomba.',
    icon: Trophy,
  },
  {
    value: 'health',
    label: 'Health',
    subtitle: 'Kebiasaan & Kebugaran',
    description:
      'Untuk membangun rutinitas berlari secara konsisten, menjaga kebugaran kardiovaskular, dan meningkatkan volume bertahap.',
    icon: HeartPulse,
  },
  {
    value: 'recovery',
    label: 'Recovery',
    subtitle: 'Pemulihan Bertahap',
    description:
      'Untuk kembali berlatih secara bertahap dengan intensitas rendah setelah jeda panjang atau masa pemulihan. Memerlukan konfirmasi izin yang sesuai sebelum rencana latihan dibuat.',
    icon: RefreshCw,
  },
]

const LEVEL_OPTIONS: Array<{
  value: ExperienceLevel
  label: string
  description: string
}> = [
  {
    value: 'pemula',
    label: 'Pemula',
    description: 'Baru memulai berlari atau sedang membangun kebiasaan dasar secara bertahap.',
  },
  {
    value: 'menengah',
    label: 'Menengah',
    description: 'Sudah berlari rutin dan terbiasa menyelesaikan sesi lari jarak menengah.',
  },
  {
    value: 'lanjut',
    label: 'Lanjutan',
    description: 'Berpengalaman dengan volume latihan lebih tinggi dan variasi intensitas terstruktur.',
  },
]

const FREQUENCY_OPTIONS = [2, 3, 4, 5, 6] as const

const TRACK_LABELS: Record<RunningPath, string> = {
  kompetisi: 'Kompetisi',
  health: 'Health',
  recovery: 'Recovery',
}

const LEVEL_LABELS: Record<ExperienceLevel, string> = {
  pemula: 'Pemula',
  menengah: 'Menengah',
  lanjut: 'Lanjutan',
}

function RecoveryDisclaimer() {
  return (
    <div className="p-4 bg-amber-50 border border-amber-200 rounded-sm flex items-start gap-3">
      <ShieldAlert size={18} className="text-[#B45309] shrink-0 mt-0.5" />
      <div className="text-xs text-[#78350F] leading-relaxed space-y-1">
        <p className="font-bold text-[#132620]">Disclaimer Medis Jalur Recovery</p>
        <p>
          RunAdapt bukan layanan atau alat medis, dan tidak menggantikan konsultasi maupun
          penanganan tenaga medis. Program Recovery hanya dapat dibuat setelah izin yang sesuai
          dikonfirmasi.
        </p>
      </div>
    </div>
  )
}

export default function OnboardingPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { setRunnerProfile } = useAuthStore()
  const {
    currentStep,
    track,
    level,
    sessions_per_week,
    recovery_cleared,
    setStep,
    setTrack,
    setLevel,
    setSessionsPerWeek,
    setRecoveryCleared,
    reset,
  } = useOnboardingStore()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [profileSaved, setProfileSaved] = useState(false)
  const [planError, setPlanError] = useState('')

  // Bersihkan sisa key penyimpanan lama jika masih ada di browser
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('fitskill-onboarding')
      if (!getToken()) {
        router.replace('/signin')
      }
    }
  }, [router])

  // Sumber kebenaran status onboarding adalah GET /api/profile dari backend
  const {
    data: existingProfile,
    isLoading: checkingProfile,
    error: profileCheckError,
    refetch: refetchProfile,
  } = useQuery<RunnerProfile | null>({
    queryKey: ['runner-profile'],
    queryFn: () => profileService.getProfile(),
    retry: false,
    enabled: typeof window !== 'undefined' && !!getToken(),
  })

  // Profil yang baru disimpan belum berarti pembuatan rencana sudah selesai.
  const previousProfile = isSubmitting || profileSaved ? null : existingProfile
  useEffect(() => {
    if (previousProfile) {
      setRunnerProfile(previousProfile)
      router.replace('/dashboard')
    }
  }, [previousProfile, router, setRunnerProfile])

  const isRecovery = track === 'recovery'
  const totalDisplaySteps = isRecovery ? 5 : 4
  const displayStepNumber =
    !isRecovery && currentStep === 5 ? 4 : Math.min(currentStep, totalDisplaySteps)

  const goNext = () => {
    setSubmitError('')
    if (currentStep === 3 && !isRecovery) {
      setStep(5)
      return
    }
    setStep(Math.min(currentStep + 1, 5))
  }

  const goBack = () => {
    setSubmitError('')
    if (currentStep === 5 && !isRecovery) {
      setStep(3)
      return
    }
    setStep(Math.max(currentStep - 1, 1))
  }

  const canProceedStep = (() => {
    if (currentStep === 1) return track === 'kompetisi' || track === 'health' || track === 'recovery'
    if (currentStep === 2) return level === 'pemula' || level === 'menengah' || level === 'lanjut'
    if (currentStep === 3) {
      return (
        typeof sessions_per_week === 'number' &&
        Number.isInteger(sessions_per_week) &&
        sessions_per_week >= 2 &&
        sessions_per_week <= 6
      )
    }
    if (currentStep === 4) return isRecovery && typeof recovery_cleared === 'boolean'
    return true
  })()

  const createPlanAndContinue = async () => {
    const { data } = await planService.createPlan()
    queryClient.setQueryData(['current-plan'], data)
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    reset()
    router.replace('/training')
  }

  const handleConfirmSubmit = async () => {
    if (isSubmitting) return
    if (!track || !level || typeof sessions_per_week !== 'number') return
    if (track === 'recovery' && typeof recovery_cleared !== 'boolean') return

    setSubmitError('')
    setPlanError('')
    setIsSubmitting(true)

    const payload: UpdateProfilePayload =
      track === 'recovery'
        ? {
            track: 'recovery',
            level,
            sessions_per_week,
            recovery_cleared: recovery_cleared as boolean,
          }
        : {
            track,
            level,
            sessions_per_week,
          }

    try {
      const profileRes = await profileService.updateProfile(payload)
      setRunnerProfile(profileRes.data)
      queryClient.setQueryData(['runner-profile'], profileRes.data)
      setProfileSaved(true)

      // Recovery tanpa izin: jangan panggil POST /api/plans, langsung arahkan ke dashboard
      if (track === 'recovery' && recovery_cleared === false) {
        reset()
        router.replace('/dashboard')
        return
      }

      try {
        await createPlanAndContinue()
      } catch (err: unknown) {
        const parsedPlanErr = parseLaravelApiError(
          err,
          'Profil kamu sudah tersimpan, namun rencana latihan awal gagal dibuat.'
        )
        setPlanError(parsedPlanErr.message)
      }
    } catch (err: unknown) {
      const parsedProfileErr = parseLaravelApiError(
        err,
        'Gagal menyimpan profil onboarding. Silakan coba kembali.'
      )
      setSubmitError(parsedProfileErr.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRetryCreatePlan = async () => {
    if (isSubmitting) return
    setPlanError('')
    setIsSubmitting(true)
    try {
      await createPlanAndContinue()
    } catch (err: unknown) {
      const parsedPlanErr = parseLaravelApiError(
        err,
        'Rencana latihan awal masih gagal dibuat. Silakan coba beberapa saat lagi.'
      )
      setPlanError(parsedPlanErr.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleGoDashboardAfterPlanFailure = () => {
    reset()
    router.replace('/dashboard')
  }

  if (checkingProfile || previousProfile || (profileSaved && !planError)) {
    return (
      <div className="min-h-screen bg-[#F7F8F5] flex flex-col">
        <header className="bg-[#132620] border-b border-[#1F3A31] px-6 h-16 flex items-center justify-between">
          <BrandLogo href="/" theme="dark" size="md" />
        </header>
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-[#132620] border-t-[#A8D63B] rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm font-medium text-[#132620]">
              {profileSaved ? 'Profil tersimpan. Membuka dasbor setelah proses selesai…' : 'Memeriksa status profil pelari…'}
            </p>
          </div>
        </main>
      </div>
    )
  }

  if (profileCheckError) {
    const parsedErr = parseLaravelApiError(
      profileCheckError,
      'Gagal memeriksa status profil pelari dari server.'
    )
    return (
      <div className="min-h-screen bg-[#F7F8F5] flex flex-col">
        <header className="bg-[#132620] border-b border-[#1F3A31] px-6 h-16 flex items-center justify-between">
          <BrandLogo href="/" theme="dark" size="md" />
        </header>
        <main className="flex-1 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-lg">
            <StateMessage
              variant="error"
              title="Tidak Dapat Memuat Status Onboarding"
              description={parsedErr.message}
              onRetry={() => void refetchProfile()}
            />
          </div>
        </main>
      </div>
    )
  }

  const progressPercent = (displayStepNumber / totalDisplaySteps) * 100

  return (
    <div className="min-h-screen bg-[#F7F8F5] flex flex-col text-[#181D1B]">
      {/* Header */}
      <header className="bg-[#132620] border-b border-[#1F3A31] px-4 sm:px-6 h-16 flex items-center justify-between">
        <BrandLogo href="/" theme="dark" size="md" />
        <span className="text-xs font-semibold text-[#C8D3CE] tabular-nums">
          Tahap {displayStepNumber} dari {totalDisplaySteps}
        </span>
      </header>

      {/* Progress Bar */}
      <div className="h-1.5 bg-[#E4E7E2]">
        <div
          className="h-full bg-[#A8D63B] transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Main Content */}
      <main className="flex-1 flex items-start justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-2xl">
          {submitError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-sm flex items-start gap-3 text-xs text-[#B91C1C]">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <p className="font-bold mb-0.5">Gagal Menyimpan Profil</p>
                <p>{submitError}</p>
              </div>
            </div>
          )}

          {profileSaved && planError && (
            <Card className="mb-6 border-amber-300 bg-amber-50">
              <div className="flex items-start gap-3">
                <AlertCircle size={18} className="text-[#B45309] shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-[#132620] mb-1">
                    Profil Tersimpan, Pembuatan Rencana Latihan Gagal
                  </p>
                  <p className="text-xs text-[#78350F] leading-relaxed mb-4">
                    {planError} Profil pelari kamu sudah aman tersimpan dan tidak dihapus.
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      isLoading={isSubmitting}
                      onClick={handleRetryCreatePlan}
                    >
                      Coba Buat Rencana Lagi
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={handleGoDashboardAfterPlanFailure}
                    >
                      Lanjut ke Dasbor
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* TAHAP 1 — PILIH JALUR LATIHAN */}
          {currentStep === 1 && (
            <div className="flex flex-col gap-6">
              <div>
                <Badge variant="neutral" className="mb-2">
                  Tahap 1
                </Badge>
                <h1 className="text-2xl font-bold text-[#132620] tracking-tight">
                  Pilih Jalur Latihan
                </h1>
                <p className="text-sm text-[#646E69] mt-1">
                  Pilih satu jalur utama sesuai tujuan larimu. Pilihan ini menjadi dasar penyusunan
                  program dan akan dikunci setelah onboarding selesai.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {TRACK_OPTIONS.map((option) => {
                  const Icon = option.icon
                  const selected = track === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setTrack(option.value)}
                      className={`text-left p-5 border rounded-sm transition-colors flex items-start gap-4 ${
                        selected
                          ? 'bg-[#132620] border-[#132620] text-white'
                          : 'bg-white border-[#E4E7E2] text-[#181D1B] hover:border-[#132620]'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-sm flex items-center justify-center shrink-0 ${
                          selected ? 'bg-[#A8D63B] text-[#132620]' : 'bg-[#F0F2EE] text-[#132620]'
                        }`}
                      >
                        <Icon size={19} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-bold text-base">{option.label}</span>
                          <span
                            className={`text-[11px] font-semibold uppercase tracking-wider ${
                              selected ? 'text-[#A8D63B]' : 'text-[#646E69]'
                            }`}
                          >
                            {option.subtitle}
                          </span>
                        </div>
                        <p
                          className={`text-xs sm:text-sm leading-relaxed ${
                            selected ? 'text-[#C8D3CE]' : 'text-[#646E69]'
                          }`}
                        >
                          {option.description}
                        </p>
                      </div>
                      {selected && <Check size={18} className="text-[#A8D63B] shrink-0 mt-1" />}
                    </button>
                  )
                })}
              </div>

              {track === 'recovery' && <RecoveryDisclaimer />}

              <div className="flex justify-end pt-2">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled={!canProceedStep}
                  onClick={goNext}
                >
                  Lanjutkan
                  <ChevronRight size={16} />
                </Button>
              </div>
            </div>
          )}

          {/* TAHAP 2 — TINGKAT PENGALAMAN */}
          {currentStep === 2 && (
            <div className="flex flex-col gap-6">
              <div>
                <Badge variant="neutral" className="mb-2">
                  Tahap 2
                </Badge>
                <h1 className="text-2xl font-bold text-[#132620] tracking-tight">
                  Tingkat Pengalaman
                </h1>
                <p className="text-sm text-[#646E69] mt-1">
                  Pilih tingkat pengalaman berlari yang paling sesuai dengan kondisimu saat ini.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                {LEVEL_OPTIONS.map((option) => {
                  const selected = level === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setLevel(option.value)}
                      className={`text-left p-5 border rounded-sm transition-colors flex items-center justify-between gap-4 ${
                        selected
                          ? 'bg-[#132620] border-[#132620] text-white'
                          : 'bg-white border-[#E4E7E2] text-[#181D1B] hover:border-[#132620]'
                      }`}
                    >
                      <div>
                        <p className="font-bold text-base mb-1">{option.label}</p>
                        <p
                          className={`text-xs sm:text-sm leading-relaxed ${
                            selected ? 'text-[#C8D3CE]' : 'text-[#646E69]'
                          }`}
                        >
                          {option.description}
                        </p>
                      </div>
                      {selected && <Check size={18} className="text-[#A8D63B] shrink-0" />}
                    </button>
                  )
                })}
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="button" variant="secondary" size="lg" onClick={goBack}>
                  <ChevronLeft size={16} />
                  Kembali
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled={!canProceedStep}
                  onClick={goNext}
                >
                  Lanjutkan
                  <ChevronRight size={16} />
                </Button>
              </div>
            </div>
          )}

          {/* TAHAP 3 — FREKUENSI LATIHAN */}
          {currentStep === 3 && (
            <div className="flex flex-col gap-6">
              <div>
                <Badge variant="neutral" className="mb-2">
                  Tahap 3
                </Badge>
                <h1 className="text-2xl font-bold text-[#132620] tracking-tight">
                  Frekuensi Latihan Mingguan
                </h1>
                <p className="text-sm text-[#646E69] mt-1">
                  Tentukan jumlah sesi latihan lari per minggu (antara 2 hingga 6 sesi).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {FREQUENCY_OPTIONS.map((count) => {
                  const selected = sessions_per_week === count
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setSessionsPerWeek(count)}
                      className={`p-4 border rounded-sm text-center transition-colors ${
                        selected
                          ? 'bg-[#132620] border-[#132620] text-white'
                          : 'bg-white border-[#E4E7E2] text-[#181D1B] hover:border-[#132620]'
                      }`}
                    >
                      <p className="text-2xl font-extrabold tabular-nums">{count}</p>
                      <p
                        className={`text-xs mt-1 ${
                          selected ? 'text-[#A8D63B] font-semibold' : 'text-[#646E69]'
                        }`}
                      >
                        sesi / minggu
                      </p>
                    </button>
                  )
                })}
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="button" variant="secondary" size="lg" onClick={goBack}>
                  <ChevronLeft size={16} />
                  Kembali
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled={!canProceedStep}
                  onClick={goNext}
                >
                  Lanjutkan
                  <ChevronRight size={16} />
                </Button>
              </div>
            </div>
          )}

          {/* TAHAP 4 — IZIN RECOVERY (KHUSUS JALUR RECOVERY) */}
          {currentStep === 4 && isRecovery && (
            <div className="flex flex-col gap-6">
              <div>
                <Badge variant="warning" className="mb-2">
                  Tahap 4 — Khusus Recovery
                </Badge>
                <h1 className="text-2xl font-bold text-[#132620] tracking-tight">
                  Konfirmasi Izin Program Recovery
                </h1>
                <p className="text-sm text-[#646E69] mt-1">
                  Apakah kamu sudah mendapat izin yang sesuai dari tenaga medis atau fisioterapis
                  untuk menjalani program Recovery?
                </p>
              </div>

              <RecoveryDisclaimer />

              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => setRecoveryCleared(true)}
                  className={`text-left p-5 border rounded-sm transition-colors flex items-start justify-between gap-4 ${
                    recovery_cleared === true
                      ? 'bg-[#132620] border-[#132620] text-white'
                      : 'bg-white border-[#E4E7E2] text-[#181D1B] hover:border-[#132620]'
                  }`}
                >
                  <div>
                    <p className="font-bold text-sm sm:text-base mb-1">Sudah mendapat izin</p>
                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${
                        recovery_cleared === true ? 'text-[#C8D3CE]' : 'text-[#646E69]'
                      }`}
                    >
                      Saya telah berkonsultasi dan mendapat izin yang sesuai untuk memulai latihan
                      Recovery secara bertahap.
                    </p>
                  </div>
                  {recovery_cleared === true && (
                    <Check size={18} className="text-[#A8D63B] shrink-0 mt-0.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setRecoveryCleared(false)}
                  className={`text-left p-5 border rounded-sm transition-colors flex items-start justify-between gap-4 ${
                    recovery_cleared === false
                      ? 'bg-[#132620] border-[#132620] text-white'
                      : 'bg-white border-[#E4E7E2] text-[#181D1B] hover:border-[#132620]'
                  }`}
                >
                  <div>
                    <p className="font-bold text-sm sm:text-base mb-1">Belum mendapat izin</p>
                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${
                        recovery_cleared === false ? 'text-[#C8D3CE]' : 'text-[#646E69]'
                      }`}
                    >
                      Profil tetap akan disimpan, namun rencana latihan belum dapat dibuat sampai
                      izin yang sesuai dikonfirmasi.
                    </p>
                  </div>
                  {recovery_cleared === false && (
                    <Check size={18} className="text-[#A8D63B] shrink-0 mt-0.5" />
                  )}
                </button>
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="button" variant="secondary" size="lg" onClick={goBack}>
                  <ChevronLeft size={16} />
                  Kembali
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled={!canProceedStep}
                  onClick={goNext}
                >
                  Lanjutkan
                  <ChevronRight size={16} />
                </Button>
              </div>
            </div>
          )}

          {/* TAHAP 5 — RINGKASAN */}
          {currentStep === 5 && (
            <div className="flex flex-col gap-6">
              <div>
                <Badge variant="accent" className="mb-2">
                  Tahap {totalDisplaySteps}
                </Badge>
                <h1 className="text-2xl font-bold text-[#132620] tracking-tight">
                  Ringkasan Profil Latihan
                </h1>
                <p className="text-sm text-[#646E69] mt-1">
                  Periksa kembali pilihanmu sebelum menyimpan profil. Jalur latihan tidak dapat
                  diubah setelah onboarding selesai.
                </p>
              </div>

              <Card padded={false} className="divide-y divide-[#E4E7E2]">
                <div className="px-5 py-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#646E69]">Jalur Latihan</p>
                    <p className="text-sm font-bold text-[#132620] mt-0.5">
                      {track ? TRACK_LABELS[track] : '—'}
                    </p>
                  </div>
                  {!profileSaved && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setStep(1)}
                      className="text-xs font-semibold text-[#132620] hover:underline disabled:opacity-50"
                    >
                      Ubah
                    </button>
                  )}
                </div>

                <div className="px-5 py-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#646E69]">Tingkat Pengalaman</p>
                    <p className="text-sm font-bold text-[#132620] mt-0.5">
                      {level ? LEVEL_LABELS[level] : '—'}
                    </p>
                  </div>
                  {!profileSaved && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setStep(2)}
                      className="text-xs font-semibold text-[#132620] hover:underline disabled:opacity-50"
                    >
                      Ubah
                    </button>
                  )}
                </div>

                <div className="px-5 py-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#646E69]">Frekuensi Latihan</p>
                    <p className="text-sm font-bold text-[#132620] tabular-nums mt-0.5">
                      {sessions_per_week ? `${sessions_per_week} sesi / minggu` : '—'}
                    </p>
                  </div>
                  {!profileSaved && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setStep(3)}
                      className="text-xs font-semibold text-[#132620] hover:underline disabled:opacity-50"
                    >
                      Ubah
                    </button>
                  )}
                </div>

                {isRecovery && (
                  <div className="px-5 py-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#646E69]">Status Izin Recovery</p>
                      <p className="text-sm font-bold text-[#132620] mt-0.5">
                        {recovery_cleared === true
                          ? 'Sudah mendapat izin'
                          : recovery_cleared === false
                            ? 'Belum mendapat izin'
                            : '—'}
                      </p>
                    </div>
                    {!profileSaved && (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => setStep(4)}
                        className="text-xs font-semibold text-[#132620] hover:underline disabled:opacity-50"
                      >
                        Ubah
                      </button>
                    )}
                  </div>
                )}
              </Card>

              {isRecovery && <RecoveryDisclaimer />}

              {!profileSaved && (
                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    disabled={isSubmitting}
                    onClick={goBack}
                  >
                    <ChevronLeft size={16} />
                    Kembali
                  </Button>
                  <Button
                    type="button"
                    variant="accent"
                    size="lg"
                    fullWidth
                    isLoading={isSubmitting}
                    disabled={
                      isSubmitting ||
                      !track ||
                      !level ||
                      typeof sessions_per_week !== 'number' ||
                      (isRecovery && typeof recovery_cleared !== 'boolean')
                    }
                    onClick={handleConfirmSubmit}
                  >
                    {isRecovery && recovery_cleared === false
                      ? 'Simpan Profil'
                      : 'Simpan & Buat Rencana'}
                    <ChevronRight size={16} />
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
