'use client';

import Link from 'next/link';
import { TrendingUp } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function ProgressPage() {
  return (
    <AppShell
      title="Progres Latihan"
      subtitle="Pemantauan perkembangan dan konsistensi berlari"
    >
      <Card>
        <CardHeader className="border-b border-[#E6EAE4] pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#132620] text-[#A8D63B]">
                <TrendingUp className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-base">Pemantauan Progres</CardTitle>
                <p className="text-xs text-[#5C6660]">
                  Ringkasan tren jarak, frekuensi, dan konsistensi latihan
                </p>
              </div>
            </div>
            <Badge variant="neutral">Belum tersedia</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-5">
          <div className="rounded-lg border border-[#E6EAE4] bg-[#F7F8F5] p-5">
            <h2 className="text-sm font-semibold text-[#132620]">
              Pemantauan Progres Belum Tersedia
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5C6660]">
              Pemantauan progres belum tersedia pada tahap ini karena layanan statistik
              dan agregasi aktivitas backend belum tersedia. Tidak ada grafik, persentase,
              atau angka perkembangan buatan yang ditampilkan.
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
