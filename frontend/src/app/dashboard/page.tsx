'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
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
import { parseLaravelApiError } from '@/lib/api';
import type { ExperienceLevel, RunningPath } from '@/types';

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
        title="Dasbor"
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
        title="Dasbor"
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
        title="Dasbor"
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
      title={user?.name ? `Halo, ${user.name.split(" ")[0]}` : 'Dasbor'}
      subtitle="Lihat sesi terdekat dan catat latihanmu hari ini."
    >
      <div className="space-y-6">
        {!isRecoveryPendingClearance && plan && <WeeklySummary />}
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
        ) : planQuery.isLoading ? (
          <p role="status">Memuat rencana latihan...</p>
        ) : planQuery.isError ? (
          <StateMessage variant="error" title="Gagal memuat rencana latihan"
            description={parseLaravelApiError(planQuery.error, 'Gagal memuat rencana.').message}
            onRetry={() => void planQuery.refetch()} />
        ) : !plan ? (
          <Card>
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
          </Card>
        ) : null}
        <Card className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <UserCheck size={22} aria-hidden />
            <div>
              <h2 className="font-bold">Profil latihan</h2>
              <p className="text-sm text-text-secondary">
                {TRACK_LABELS[profile.track]} &middot; {LEVEL_LABELS[profile.level]} &middot; {profile.sessions_per_week} sesi per minggu
              </p>
            </div>
          </div>
          <Link href="/profile" className="app-text-link">
            Lihat profil <ChevronRight size={16} aria-hidden />
          </Link>
        </Card>
      </div>
    </AppShell>
  );
}
