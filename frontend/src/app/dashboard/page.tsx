'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  Calendar,
  ChevronRight,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { WeeklySummary } from '@/components/WeeklySummary';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { StateMessage } from '@/components/ui/StateMessage';
import { useAuthStore } from '@/store/useAuthStore';
import { profileService } from '@/services/profile.service';
import { planService } from '@/services/plan.service';
import { formatDateId } from '@/lib/date';
import { parseLaravelApiError } from '@/lib/api';
import type {
  ExperienceLevel,
  RunningPath,
} from '@/types';

const TRACK_LABELS: Record<RunningPath, string> = {
  kompetisi: 'Kompetisi',
  health: 'Health',
  recovery: 'Recovery',
};

const LEVEL_LABELS: Record<ExperienceLevel, string> = {
  pemula: 'Pemula',
  menengah: 'Menengah',
  lanjut: 'Lanjutan',
};

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const { user, setRunnerProfile } = useAuthStore();

  const [isCreatingPlan, setIsCreatingPlan] = useState(false);
  const [createPlanError, setCreatePlanError] = useState<string | null>(null);

  const profileQuery = useQuery({
    queryKey: ['runner-profile'],
    queryFn: () => profileService.getProfile(),
    retry: 1,
  });

  const profile = profileQuery.data;

  useEffect(() => {
    if (profile !== undefined) {
      setRunnerProfile(profile);
    }
  }, [profile, setRunnerProfile]);

  const isRecoveryPendingClearance =
    profile?.track === 'recovery' && profile?.recovery_cleared === false;

  const canFetchPlan =
    profile !== undefined &&
    profile !== null &&
    !isRecoveryPendingClearance;

  const planQuery = useQuery({
    queryKey: ['current-plan'],
    queryFn: () => planService.getCurrentPlan(),
    enabled: canFetchPlan,
    retry: 1,
  });

  const handleCreatePlan = async () => {
    if (isCreatingPlan || !canFetchPlan) return;
    setIsCreatingPlan(true);
    setCreatePlanError(null);

    try {
      await planService.createPlan();
      await queryClient.invalidateQueries({ queryKey: ['current-plan'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    } catch (error) {
      const parsed = parseLaravelApiError(
        error,
        'Gagal membuat rencana latihan. Silakan coba lagi.'
      );
      setCreatePlanError(parsed.message);
    } finally {
      setIsCreatingPlan(false);
    }
  };

  if (profileQuery.isLoading) {
    return (
      <AppShell
        title="Dashboard"
        subtitle="Ringkasan profil pelari dan rencana latihan aktif"
      >
        <div className="space-y-6">
          <div className="h-32 animate-pulse rounded-xl border border-[#E6EAE4] bg-white" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="h-64 animate-pulse rounded-xl border border-[#E6EAE4] bg-white" />
            <div className="h-64 animate-pulse rounded-xl border border-[#E6EAE4] bg-white" />
          </div>
        </div>
      </AppShell>
    );
  }

  if (profileQuery.isError) {
    const parsedError = parseLaravelApiError(
      profileQuery.error,
      'Gagal memuat data profil pelari.'
    );
    return (
      <AppShell
        title="Dashboard"
        subtitle="Ringkasan profil pelari dan rencana latihan aktif"
      >
        <StateMessage
          variant="error"
          title="Gagal Memuat Profil"
          description={parsedError.message}
          onRetry={() => void profileQuery.refetch()}
          retryLabel="Muat Ulang"
        />
      </AppShell>
    );
  }

  if (!profile) {
    return (
      <AppShell
        title="Dashboard"
        subtitle="Lengkapi profil untuk memulai program latihan"
      >
        <Card className="border-[#E6EAE4]">
          <CardContent className="flex flex-col items-start justify-between gap-4 py-8 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <h2 className="text-lg font-semibold text-[#132620]">
                Profil Pelari Belum Lengkap
              </h2>
              <p className="text-sm text-[#5C6660]">
                Selesaikan pengaturan onboarding untuk menentukan jalur latihan, tingkat
                pengalaman, dan frekuensi mingguan Anda.
              </p>
            </div>
            <Link href="/onboarding">
              <Button variant="primary">Mulai Onboarding</Button>
            </Link>
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  const plan = planQuery.data;

  return (
    <AppShell
      title={user?.name ? `Halo, ${user.name}` : 'Dashboard'}
      subtitle="Ringkasan profil pelari dan status rencana latihan RunAdapt"
    >
      <div className="space-y-6">
        <WeeklySummary />
        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#E6EAE4] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#132620] text-[#A8D63B]">
                <UserCheck className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-base">Profil Pelari</CardTitle>
                <p className="text-xs text-[#5C6660]">
                  Pengaturan jalur latihan yang aktif saat ini
                </p>
              </div>
            </div>
            <Link
              href="/profile"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#132620] hover:underline"
            >
              Lihat Profil
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="pt-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-[#E6EAE4] bg-[#F7F8F5] p-4">
                <p className="text-xs font-medium text-[#5C6660]">Jalur Latihan</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="text-lg font-bold text-[#132620]">
                    {TRACK_LABELS[profile.track]}
                  </span>
                  <Badge variant="accent">Terkunci</Badge>
                </div>
              </div>
              <div className="rounded-lg border border-[#E6EAE4] bg-[#F7F8F5] p-4">
                <p className="text-xs font-medium text-[#5C6660]">Tingkat Pengalaman</p>
                <p className="mt-1.5 text-lg font-bold text-[#132620]">
                  {LEVEL_LABELS[profile.level]}
                </p>
              </div>
              <div className="rounded-lg border border-[#E6EAE4] bg-[#F7F8F5] p-4">
                <p className="text-xs font-medium text-[#5C6660]">Frekuensi Latihan</p>
                <p className="mt-1.5 text-lg font-bold text-[#132620]">
                  {profile.sessions_per_week} sesi / minggu
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* E. Recovery Tanpa Izin atau B. Rencana Latihan */}
        {isRecoveryPendingClearance ? (
          <Card className="border-amber-200 bg-amber-50/40">
            <CardHeader className="border-b border-amber-200/80 pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
                    <ShieldAlert className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-base text-[#132620]">
                      Menunggu Konfirmasi Izin Recovery
                    </CardTitle>
                    <p className="text-xs text-[#5C6660]">
                      Rencana latihan Recovery belum dapat dibuat atau ditampilkan
                    </p>
                  </div>
                </div>
                <Badge variant="warning">Izin Belum Dikonfirmasi</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-5">
              <div className="rounded-lg border border-amber-200 bg-white p-4 text-sm text-[#1E2421]">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <div className="space-y-1.5">
                    <p className="font-semibold text-[#132620]">
                      Disclaimer Non-Medis
                    </p>
                    <p className="text-[#5C6660]">
                      RunAdapt bukan layanan atau alat medis dan tidak menggantikan
                      konsultasi maupun penanganan tenaga medis profesional. Program
                      Recovery hanya dapat dibuat setelah Anda mengonfirmasi bahwa
                      Anda telah mendapatkan izin yang sesuai untuk berlatih kembali.
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#5C6660]">
                  Jika Anda sudah memperoleh izin medis, perbarui status izin pada halaman
                  profil.
                </p>
                <Link href="/profile">
                  <Button variant="secondary" size="sm">
                    Kelola di Profil
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between border-b border-[#E6EAE4] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#132620] text-[#A8D63B]">
                  <Calendar className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle className="text-base">Rencana Latihan Aktif</CardTitle>
                  <p className="text-xs text-[#5C6660]">
                    Data langsung dari rencana latihan Anda
                  </p>
                </div>
              </div>
              <Link
                href="/training"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#132620] hover:underline"
              >
                Buka Halaman Latihan
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </CardHeader>
            <CardContent className="pt-5">
              {planQuery.isLoading ? (
                <div className="space-y-3">
                  <div className="h-12 animate-pulse rounded-lg bg-[#F7F8F5]" />
                  <div className="h-16 animate-pulse rounded-lg bg-[#F7F8F5]" />
                </div>
              ) : planQuery.isError ? (
                <StateMessage
                  variant="error"
                  title="Gagal Memuat Rencana Latihan"
                  description={
                    parseLaravelApiError(
                      planQuery.error,
                      'Terjadi kendala saat mengambil rencana latihan aktif.'
                    ).message
                  }
                  onRetry={() => void planQuery.refetch()}
                  retryLabel="Coba Lagi"
                />
              ) : plan === null || plan === undefined ? (
                <div className="space-y-4">
                  <StateMessage
                    variant="empty"
                    title="Belum Ada Rencana Latihan Aktif"
                    description="Anda belum memiliki rencana latihan aktif saat ini. Anda dapat membuat rencana latihan sesuai profil yang tersimpan."
                  />
                  {createPlanError && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                      {createPlanError}
                    </div>
                  )}
                  <div className="flex justify-center">
                    <Button
                      variant="primary"
                      onClick={() => void handleCreatePlan()}
                      isLoading={isCreatingPlan}
                      disabled={isCreatingPlan}
                    >
                      Buat Rencana Latihan
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E6EAE4] bg-[#F7F8F5] px-4 py-3 text-sm">
                    <div className="flex flex-wrap items-center gap-4">
                      <span>
                        <span className="text-[#5C6660]">Mulai: </span>
                        <strong className="text-[#132620]">
                          {formatDateId(plan.start_date)}
                        </strong>
                      </span>
                      <span>
                        <span className="text-[#5C6660]">Durasi: </span>
                        <strong className="text-[#132620]">{plan.weeks} minggu</strong>
                      </span>
                    </div>
                    <Badge variant={plan.status === 'active' ? 'success' : 'neutral'}>
                      {plan.status === 'active' ? 'Aktif' : 'Diarsipkan'}
                    </Badge>
                  </div>

                  <Link href="/training" className="inline-block text-sm font-semibold underline">
                    Lihat jadwal dan catat hasil sesi
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
