import type { Metadata, Viewport } from 'next'
import './globals.css'
import { QueryProvider } from '@/providers/QueryProvider'
import { AuthGuard } from '@/providers/AuthGuard'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#102a21',
}

export const metadata: Metadata = {
  title: 'RunAdapt – Pelatih Lari Adaptif Berbasis Web',
  description:
    'Sistem pelatih lari adaptif berbasis aturan yang menyusun program latihan sesuai tujuan dan menyesuaikannya berdasarkan aktivitas lari serta check-in harian.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id">
      <body className="font-sans bg-[#F7F8F5] text-[#181D1B] antialiased">
        <QueryProvider>
          <AuthGuard>{children}</AuthGuard>
        </QueryProvider>
      </body>
    </html>
  )
}
