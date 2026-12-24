'use client';

import Link from 'next/link';
import { History } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function HistoryPage() {
  return (
    <AppShell
      title="Riwayat Aktivitas"
      subtitle="Catatan sesi lari dari Strava dan pencatatan manual"
    >
      <Card>
        <CardHeader className="border-b border-[#E6EAE4] pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#132620] text-[#A8D63B]">
                <History className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-base">Daftar Aktivitas Lari</CardTitle>
                <p className="text-xs text-[#5C6660]">
                  Riwayat jarak, durasi, dan pace latihan Anda
                </p>
              </div>
            </div>
            <Badge variant="neutral">Belum tersedia</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-5">
          <div className="rounded-lg border border-[#E6EAE4] bg-[#F7F8F5] p-5">
            <h2 className="text-sm font-semibold text-[#132620]">
              Riwayat Aktivitas Belum Tersedia
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5C6660]">
              Riwayat aktivitas lari belum tersedia karena integrasi backend untuk
              sinkronisasi Strava dan pencatatan aktivitas manual belum selesai. Tidak ada
              data aktivitas atau statistik buatan yang ditampilkan.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard">
              <Button variant="primary" size="sm">
                Kembali ke Dashboard
              </Button>
            </Link>
            <Link href="/training">
              <Button variant="secondary" size="sm">
                Lihat Rencana Latihan
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
}
