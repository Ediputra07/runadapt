'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  Calendar,
  ShieldAlert,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { StateMessage } from '@/components/ui/StateMessage';
import { useAuthStore } from '@/store/useAuthStore';
import { profileService } from '@/services/profile.service';
import { planService } from '@/services/plan.service';
import { SessionActions } from '@/components/SessionActions';
import { groupByPlanWeek, SESSION_TYPE_LABELS, STATUS_LABELS } from '@/lib/sessions';
import { dateInJakarta, formatDateId } from '@/lib/date';
import { parseLaravelApiError } from '@/lib/api';
import type {
  ExperienceLevel,
  PlanSessionIntensity,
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

const INTENSITY_LABELS: Record<PlanSessionIntensity, string> = {
  low: 'Rendah',
  moderate: 'Sedang',
  high: 'Tinggi',
};

export default function TrainingPage() {
  const queryClient = useQueryClient();
  const { setRunnerProfile } = useAuthStore();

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
        title="Rencana Latihan"
        subtitle="Jadwal latihan lari Anda"
      >
        <div className="space-y-4">
          <div className="h-28 animate-pulse rounded-xl border border-[#E6EAE4] bg-white" />
          <div className="h-64 animate-pulse rounded-xl border border-[#E6EAE4] bg-white" />
        </div>
      </AppShell>
    );
  }

  if (profileQuery.isError) {
    const parsedError = parseLaravelApiError(
      profileQuery.error,
      'Gagal memuat profil pelari.'
    );
    return (
      <AppShell
        title="Rencana Latihan"
        subtitle="Jadwal latihan lari Anda"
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
        title="Rencana Latihan"
        subtitle="Lengkapi profil terlebih dahulu untuk melihat rencana latihan"
      >
        <Card>
          <CardContent className="flex flex-col items-start justify-between gap-4 py-8 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[#132620]">
                Profil Pelari Belum Lengkap
              </h2>
              <p className="text-sm text-[#5C6660]">
                Selesaikan onboarding untuk menentukan jalur latihan, tingkat pengalaman,
                dan frekuensi mingguan Anda.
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

  if (isRecoveryPendingClearance) {
    return (
      <AppShell
        title="Rencana Latihan"
        subtitle="Jalur Recovery"
      >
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
                    Program latihan Recovery belum dapat ditampilkan atau dijalankan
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
                    Recovery hanya dapat dibuat setelah izin yang sesuai dikonfirmasi.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-[#5C6660]">
                Perbarui status izin medis pada halaman profil bila Anda sudah
                mendapatkannya.
              </p>
              <Link href="/profile">
                <Button variant="secondary" size="sm">
                  Buka Profil
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  const plan = planQuery.data;
  const today = dateInJakarta(new Date());

  return (
    <AppShell
      title="Rencana Latihan"
      subtitle="Jadwal latihan aktif yang disusun sesuai profil Anda"
    >
      {planQuery.isLoading ? (
        <div className="space-y-4">
          <div className="h-28 animate-pulse rounded-xl border border-[#E6EAE4] bg-white" />
          <div className="h-72 animate-pulse rounded-xl border border-[#E6EAE4] bg-white" />
        </div>
      ) : planQuery.isError ? (
        <StateMessage
          variant="error"
          title="Gagal Memuat Rencana Latihan"
          description={
            parseLaravelApiError(
              planQuery.error,
              'Terjadi kesalahan saat mengambil rencana latihan aktif.'
            ).message
          }
          onRetry={() => void planQuery.refetch()}
          retryLabel="Coba Lagi"
        />
      ) : plan === null || plan === undefined ? (
        <Card>
          <CardContent className="space-y-4 py-8">
            <StateMessage
              variant="empty"
              title="Belum Ada Rencana Latihan Aktif"
              description="Anda belum memiliki rencana latihan aktif. Buat rencana latihan berdasarkan profil Anda saat ini."
            />
            {createPlanError && (
              <div className="mx-auto max-w-lg rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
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
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader className="border-b border-[#E6EAE4] pb-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#132620] text-[#A8D63B]">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle className="text-base">
                      Rencana {TRACK_LABELS[plan.track]} — {LEVEL_LABELS[plan.level]}
                    </CardTitle>
                    <p className="text-xs text-[#5C6660]">
                      Mulai {formatDateId(plan.start_date, 'long')} · Durasi {plan.weeks} minggu
                    </p>
                  </div>
                </div>
                <Badge variant={plan.status === 'active' ? 'success' : 'neutral'}>
                  {plan.status === 'active' ? 'Aktif' : 'Diarsipkan'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-5">
              {plan.sessions.length === 0 ? (
                <StateMessage
                  variant="empty"
                  title="Belum Ada Sesi Latihan"
                  description="Rencana aktif sudah dibuat, tetapi belum ada sesi terjadwal yang tercatat."
                />
              ) : (
                groupByPlanWeek(plan.start_date, plan.sessions).map(([week, sessions]) => (
                  <section key={week} className="mb-6 last:mb-0">
                    <h2 className="mb-2 font-semibold">Minggu {week}</h2>
                    <div className="divide-y divide-[#E6EAE4] rounded-lg border border-[#E6EAE4]">
                      {sessions.map((session) => (
                        <div
                          key={session.id}
                          aria-current={dateInJakarta(session.scheduled_date) === today ? 'date' : undefined}
                          className="flex flex-col gap-3 px-4 py-4 aria-[current=date]:bg-[#F2F8E3] lg:flex-row lg:items-center lg:justify-between"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-[#132620]">
                                {SESSION_TYPE_LABELS[session.type]}
                              </span>
                              <Badge variant="neutral">
                                Intensitas {INTENSITY_LABELS[session.intensity]}
                              </Badge>
                            </div>
                            <p className="text-xs text-[#5C6660]">
                              {dateInJakarta(session.scheduled_date) === today && <strong>Hari ini · </strong>}
                              {formatDateId(session.scheduled_date, 'long')}
                            </p>
                            <div className="flex flex-wrap items-center gap-3 text-xs text-[#1E2421]">
                              {session.target_distance_km !== null && (
                                <span>Target jarak: {session.target_distance_km} km</span>
                              )}
                              {session.target_duration_min !== null && (
                                <span>Target durasi: {session.target_duration_min} menit</span>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-start gap-2">
                            <SessionActions session={session} />
                            <Badge
                              variant={
                                session.status === 'done'
                                  ? 'success'
                                  : session.status === 'adjusted'
                                  ? 'info'
                                  : session.status === 'skipped'
                                  ? 'warning'
                                  : 'neutral'
                              }
                            >
                              {STATUS_LABELS[session.status]}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
