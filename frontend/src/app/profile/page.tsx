'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { AppSidebar } from '@/components/layout/AppSidebar'
import {
  User,
  Trophy,
  HeartPulse,
  RefreshCw,
  Lock,
  ShieldAlert,
  CheckCircle2,
  Calendar,
} from 'lucide-react'
import { StateMessage } from '@/components/ui/StateMessage'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { parseLaravelApiError } from '@/lib/api'
import { formatDateId } from '@/lib/date'
import { authService } from '@/services/auth.service'
import { profileService } from '@/services/profile.service'
import { planService } from '@/services/plan.service'
import { useAuthStore, type AuthUser, type RunnerProfile } from '@/store/useAuthStore'
import type { ExperienceLevel, RunningPath, TrainingPlan } from '@/types'

const TRACK_CONFIG: Record<
  RunningPath,
  { label: string; icon: React.ElementType; note: string }
> = {
  kompetisi: {
    label: 'Kompetisi',
    icon: Trophy,
    note: 'Program latihan berfokus pada peningkatan pace, daya tahan, dan persiapan lomba.',
  },
  health: {
    label: 'Health',
    icon: HeartPulse,
    note: 'Program latihan berfokus pada membangun kebiasaan berlari dan kebugaran kardiovaskular.',
  },
  recovery: {
    label: 'Recovery',
    icon: RefreshCw,
    note: 'Program latihan berfokus pada pemulihan bertahap dengan intensitas rendah.',
  },
}

const LEVEL_LABELS: Record<ExperienceLevel, string> = {
  pemula: 'Pemula',
  menengah: 'Menengah',
  lanjut: 'Lanjutan',
}

export default function ProfilePage() {
  const queryClient = useQueryClient()
  const { user, runnerProfile, setUser, setRunnerProfile } = useAuthStore()

  const [showClearanceConfirm, setShowClearanceConfirm] = useState(false)
  const [isUpdatingClearance, setIsUpdatingClearance] = useState(false)
  const [clearanceError, setClearanceError] = useState<string | null>(null)
  const [clearanceSuccess, setClearanceSuccess] = useState<string | null>(null)

  const [isCreatingPlan, setIsCreatingPlan] = useState(false)
  const [createPlanError, setCreatePlanError] = useState<string | null>(null)
  const [createPlanSuccess, setCreatePlanSuccess] = useState<string | null>(null)

  const {
    data: accountData,
    isLoading: loadingAccount,
    error: accountError,
    refetch: refetchAccount,
  } = useQuery<AuthUser>({
    queryKey: ['me'],
    queryFn: () => authService.me(),
  })

  const {
    data: profileData,
    isLoading: loadingProfile,
    error: profileError,
    refetch: refetchProfile,
  } = useQuery<RunnerProfile | null>({
    queryKey: ['runner-profile'],
    queryFn: () => profileService.getProfile(),
  })

  useEffect(() => {
    if (accountData) setUser(accountData)
  }, [accountData, setUser])

  useEffect(() => {
    if (profileData !== undefined) setRunnerProfile(profileData)
  }, [profileData, setRunnerProfile])

  const loading = loadingAccount || loadingProfile
  const queryError = accountError || profileError
  const activeUser = accountData || user
  const activeProfile = profileData !== undefined ? profileData : runnerProfile

  const isRecoveryPendingClearance =
    activeProfile?.track === 'recovery' && activeProfile.recovery_cleared === false

  const isRecoveryCleared =
    activeProfile?.track === 'recovery' && activeProfile.recovery_cleared === true

  const currentPlanQuery = useQuery<TrainingPlan | null>({
    queryKey: ['current-plan'],
    queryFn: () => planService.getCurrentPlan(),
    enabled: Boolean(isRecoveryCleared),
    retry: 1,
  })

  const trackMeta = activeProfile?.track ? TRACK_CONFIG[activeProfile.track] : null

  const handleRetry = () => {
    void refetchAccount()
    void refetchProfile()
  }

  const handleConfirmRecoveryClearance = async () => {
    if (!activeProfile || activeProfile.track !== 'recovery' || isUpdatingClearance) {
      return
    }

    setIsUpdatingClearance(true)
    setClearanceError(null)
    setClearanceSuccess(null)

    try {
      const response = await profileService.updateProfile({
        track: 'recovery',
        level: activeProfile.level,
        sessions_per_week: activeProfile.sessions_per_week,
        recovery_cleared: true,
      })

      setRunnerProfile(response.data)
      queryClient.setQueryData(['runner-profile'], response.data)
      await queryClient.invalidateQueries({ queryKey: ['runner-profile'] })
      await queryClient.invalidateQueries({ queryKey: ['current-plan'] })
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] })

      setShowClearanceConfirm(false)
      setClearanceSuccess('Izin Recovery telah dikonfirmasi.')
    } catch (err: unknown) {
      const parsed = parseLaravelApiError(
        err,
        'Gagal memperbarui status izin Recovery. Silakan coba lagi.'
      )
      setClearanceError(parsed.message)
    } finally {
      setIsUpdatingClearance(false)
    }
  }

  const handleCreatePlan = async () => {
    if (!isRecoveryCleared || isCreatingPlan) {
      return
    }

    setIsCreatingPlan(true)
    setCreatePlanError(null)
    setCreatePlanSuccess(null)

    try {
      const res = await planService.createPlan()
      queryClient.setQueryData(['current-plan'], res.data)
      await queryClient.invalidateQueries({ queryKey: ['current-plan'] })
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      setCreatePlanSuccess('Rencana latihan Recovery berhasil dibuat.')
    } catch (err: unknown) {
      const parsed = parseLaravelApiError(
        err,
        'Gagal membuat rencana latihan Recovery. Silakan coba lagi.'
      )
      setCreatePlanError(parsed.message)
    } finally {
      setIsCreatingPlan(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-[#F7F8F5]">
      <AppSidebar />
      <main className="flex-1 lg:ml-64 pt-14 lg:pt-0 pb-24 lg:pb-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#132620]">
              Profil &amp; Pengaturan
            </h1>
            <p className="text-sm text-[#646E69] mt-1">
              Informasi akun dan jalur latihan RunAdapt kamu.
            </p>
          </div>

          {loading && (
            <div className="animate-pulse flex flex-col gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-white border border-[#E4E7E2] rounded-sm" />
              ))}
            </div>
          )}

          {queryError && !loading && (
            <StateMessage
              variant="error"
              title="Gagal Memuat Profil"
              description={
                parseLaravelApiError(
                  queryError,
                  'Gagal memuat data akun dan profil pelari dari server.'
                ).message
              }
              onRetry={handleRetry}
            />
          )}

          {!loading && !queryError && activeUser && (
            <div className="flex flex-col gap-4">
              {/* Informasi Akun */}
              <div className="border border-[#E4E7E2] rounded-sm bg-white">
                <div className="px-5 py-4 border-b border-[#E4E7E2] flex items-center gap-2">
                  <User size={16} className="text-[#132620]" />
                  <p className="text-sm font-semibold text-[#132620]">Informasi Akun</p>
                </div>
                <div className="px-5 py-4 flex flex-col gap-3">
                  <Row label="Nama" value={activeUser.name} />
                  <Row label="Email" value={activeUser.email} />
                </div>
              </div>

              {/* Jalur Latihan — DIKUNCI setelah onboarding */}
              {activeProfile && trackMeta ? (
                <div className="border border-[#132620] rounded-sm bg-white">
                  <div className="px-5 py-4 border-b border-[#E4E7E2] flex items-center gap-2">
                    <trackMeta.icon size={16} className="text-[#132620]" />
                    <p className="text-sm font-semibold text-[#132620]">Jalur Latihan Utama</p>
                    <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-[#132620] bg-[#F0F2EE] border border-[#E4E7E2] px-2.5 py-0.5 rounded-sm">
                      <Lock size={11} />
                      Terkunci
                    </span>
                  </div>
                  <div className="px-5 py-4 space-y-3">
                    <div>
                      <p className="text-base font-bold text-[#132620]">{trackMeta.label}</p>
                      <p className="text-xs sm:text-sm text-[#646E69] mt-1 leading-relaxed">
                        {trackMeta.note}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#E4E7E2] flex flex-col gap-2.5">
                      <Row
                        label="Tingkat Pengalaman"
                        value={LEVEL_LABELS[activeProfile.level] || activeProfile.level}
                      />
                      <Row
                        label="Frekuensi Latihan"
                        value={`${activeProfile.sessions_per_week} sesi / minggu`}
                      />
                      {activeProfile.track === 'recovery' && (
                        <Row
                          label="Status Izin Recovery"
                          value={
                            activeProfile.recovery_cleared
                              ? 'Izin Recovery telah dikonfirmasi'
                              : 'Belum mendapat izin'
                          }
                        />
                      )}
                    </div>
                    <p className="text-[11px] text-[#646E69] pt-2 border-t border-[#E4E7E2]">
                      Jalur latihan utama dikunci setelah onboarding selesai dan tidak dapat
                      diubah dari halaman profil.
                    </p>
                  </div>
                </div>
              ) : (
                <StateMessage
                  variant="empty"
                  title="Profil Latihan Belum Diatur"
                  description="Selesaikan proses onboarding untuk menetapkan jalur latihanmu."
                />
              )}

              {/* Konfirmasi Izin Recovery — hanya untuk track === 'recovery' && recovery_cleared === false */}
              {isRecoveryPendingClearance && (
                <div className="border border-amber-300 bg-amber-50/60 rounded-sm">
                  <div className="px-5 py-4 border-b border-amber-200 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldAlert size={18} className="text-[#B45309] shrink-0" />
                      <h2 className="text-sm font-semibold text-[#132620]">
                        Konfirmasi Izin Recovery
                      </h2>
                    </div>
                    <Badge variant="warning">Belum Mendapat Izin</Badge>
                  </div>

                  <div className="px-5 py-4 space-y-4">
                    <p className="text-xs sm:text-sm text-[#1E2421] leading-relaxed">
                      Apabila kamu telah memperoleh izin dari tenaga medis atau fisioterapis yang
                      berwenang untuk mulai menjalani pemulihan lari, kamu dapat memperbarui status
                      izin Recovery di sini tanpa mengubah jalur, tingkat pengalaman, maupun
                      frekuensi sesi mingguan.
                    </p>

                    <div className="p-3.5 bg-white border border-amber-200 rounded-sm">
                      <p className="text-xs font-semibold text-[#132620] mb-1">
                        Disclaimer Non-Medis
                      </p>
                      <p className="text-xs text-[#646E69] leading-relaxed">
                        RunAdapt bukan layanan atau alat medis dan tidak menggantikan konsultasi,
                        evaluasi, maupun penanganan tenaga medis profesional.
                      </p>
                    </div>

                    {clearanceError && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-sm text-xs text-red-700">
                        {clearanceError}
                      </div>
                    )}

                    {!showClearanceConfirm ? (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          setClearanceError(null)
                          setShowClearanceConfirm(true)
                        }}
                      >
                        Saya Sudah Mendapat Izin
                      </Button>
                    ) : (
                      <div className="p-4 bg-white border border-[#132620] rounded-sm space-y-3">
                        <p className="text-xs sm:text-sm font-medium text-[#132620]">
                          Konfirmasikan bahwa kamu sudah mendapatkan izin dari tenaga medis yang
                          berwenang untuk memperbarui status izin Recovery.
                        </p>
                        <div className="flex flex-wrap gap-2.5">
                          <Button
                            variant="primary"
                            size="sm"
                            isLoading={isUpdatingClearance}
                            disabled={isUpdatingClearance}
                            onClick={() => void handleConfirmRecoveryClearance()}
                          >
                            Ya, Konfirmasi Izin
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={isUpdatingClearance}
                            onClick={() => setShowClearanceConfirm(false)}
                          >
                            Batal
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Status setelah Izin Recovery dikonfirmasi + pengecekan GET /api/plans/current */}
              {isRecoveryCleared && (
                <div className="border border-[#E4E7E2] rounded-sm bg-white">
                  <div className="px-5 py-4 border-b border-[#E4E7E2] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={18} className="text-[#132620] shrink-0" />
                      <h2 className="text-sm font-semibold text-[#132620]">
                        Izin Recovery telah dikonfirmasi
                      </h2>
                    </div>
                    <Badge variant="success">Siap Berlatih</Badge>
                  </div>

                  <div className="px-5 py-4 space-y-4">
                    {clearanceSuccess && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-sm text-xs text-emerald-800">
                        {clearanceSuccess}
                      </div>
                    )}

                    <div className="p-3.5 bg-[#F7F8F5] border border-[#E4E7E2] rounded-sm text-xs text-[#646E69] leading-relaxed">
                      RunAdapt bukan layanan atau alat medis. Tetap perhatikan kondisi tubuh dan
                      ikuti arahan tenaga medis yang berwenang selama menjalani program pemulihan.
                    </div>

                    {currentPlanQuery.isLoading ? (
                      <div className="h-16 animate-pulse rounded-sm bg-[#F7F8F5] border border-[#E4E7E2]" />
                    ) : currentPlanQuery.isError ? (
                      <StateMessage
                        variant="error"
                        title="Gagal Memeriksa Rencana Latihan"
                        description={
                          parseLaravelApiError(
                            currentPlanQuery.error,
                            'Terjadi kendala saat memeriksa rencana latihan aktif.'
                          ).message
                        }
                        onRetry={() => void currentPlanQuery.refetch()}
                        retryLabel="Coba Lagi"
                      />
                    ) : currentPlanQuery.data ? (
                      <div className="p-4 bg-[#F7F8F5] border border-[#E4E7E2] rounded-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <Calendar size={16} className="text-[#132620] mt-0.5 shrink-0" />
                          <div>
                            <p className="text-sm font-semibold text-[#132620]">
                              Rencana Latihan Aktif Tersedia
                            </p>
                            <p className="text-xs text-[#646E69] mt-0.5">
                              Durasi {currentPlanQuery.data.weeks} minggu · Mulai{' '}
                              {formatDateId(currentPlanQuery.data.start_date)}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Link href="/training">
                            <Button variant="primary" size="sm">
                              Lihat Rencana Latihan
                            </Button>
                          </Link>
                          <Link href="/dashboard">
                            <Button variant="secondary" size="sm">
                              Buka Dashboard
                            </Button>
                          </Link>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <p className="text-xs sm:text-sm text-[#646E69]">
                          Belum ada rencana latihan Recovery aktif. Kamu dapat membuat rencana
                          latihan sekarang atau membukanya melalui Dashboard dan halaman Latihan.
                        </p>

                        {createPlanError && (
                          <div className="p-3 bg-red-50 border border-red-200 rounded-sm text-xs text-red-700">
                            {createPlanError}
                          </div>
                        )}

                        {createPlanSuccess && (
                          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-sm text-xs text-emerald-800">
                            {createPlanSuccess}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2.5">
                          <Button
                            variant="primary"
                            size="sm"
                            isLoading={isCreatingPlan}
                            disabled={isCreatingPlan}
                            onClick={() => void handleCreatePlan()}
                          >
                            Buat Rencana Latihan
                          </Button>
                          <Link href="/dashboard">
                            <Button variant="secondary" size="sm">
                              Buka Dashboard
                            </Button>
                          </Link>
                          <Link href="/training">
                            <Button variant="secondary" size="sm">
                              Buka Halaman Latihan
                            </Button>
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-xs sm:text-sm text-[#646E69]">{label}</span>
      <span className="text-xs sm:text-sm font-medium text-[#181D1B] text-right">{value}</span>
    </div>
  )
}
