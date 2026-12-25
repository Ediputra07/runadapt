import type { Metadata } from 'next'
import './globals.css'
import { QueryProvider } from '@/providers/QueryProvider'
import { AuthGuard } from '@/providers/AuthGuard'

export const metadata: Metadata = {
  title: 'RunAdapt – Pelatih Lari Adaptif Berbasis Web',
  description:
    'Sistem pelatih lari adaptif berbasis aturan yang menyusun program latihan sesuai tujuan dan menyesuaikannya berdasarkan aktivitas Strava serta check-in harian.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans bg-[#F7F8F5] text-[#181D1B] antialiased">
        <QueryProvider>
          <AuthGuard>{children}</AuthGuard>
        </QueryProvider>
      </body>
    </html>
  )
}
