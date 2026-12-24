'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ClipboardCheck } from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

export default function FeedbackPage() {
  const router = useRouter()

  useEffect(() => {
    router.replace('/checkin')
  }, [router])

  return (
    <AppShell
      title="Daily Check-in"
      subtitle="Mengalihkan ke halaman Daily Check-in RunAdapt"
    >
      <Card>
        <CardHeader className="border-b border-[#E6EAE4] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#132620] text-[#A8D63B]">
              <ClipboardCheck className="h-4 w-4" />
            </div>
            <CardTitle className="text-base">Halaman Dipindahkan</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-5">
          <p className="text-sm text-[#5C6660]">
            Fitur Daily Check-in kini tersedia di halaman <code>/checkin</code>.
          </p>
          <Link href="/checkin">
            <Button variant="primary" size="sm">
              Buka Daily Check-in
            </Button>
          </Link>
        </CardContent>
      </Card>
    </AppShell>
  )
}
