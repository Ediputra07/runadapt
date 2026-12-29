'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Calendar,
  Activity,
  ClipboardCheck,
  TrendingUp,
  Settings,
  Shield,
  LogOut,
} from 'lucide-react'
import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/store/useAuthStore'
import { useOnboardingStore } from '@/store/useOnboardingStore'
import { authService } from '@/services/auth.service'
import { logout } from '@/lib/auth'
import { BrandLogo } from '@/components/ui/BrandLogo'


const runnerNavItems = [
  { label: 'Dasbor', shortLabel: 'Dasbor', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Rencana Latihan', shortLabel: 'Rencana', href: '/training', icon: Calendar },
  { label: 'Aktivitas Lari', shortLabel: 'Lari', href: '/history', icon: Activity },
  { label: 'Check-in Harian', shortLabel: 'Check-in', href: '/checkin', icon: ClipboardCheck },
  { label: 'Progres', shortLabel: 'Progres', href: '/progress', icon: TrendingUp },
  { label: 'Profil dan pengaturan', shortLabel: 'Profil', href: '/profile', icon: Settings },
]

// Letakkan check-in harian di tengah agar mudah dijangkau oleh kedua ibu jari.
const [dashboard, training, history, checkin, progress] = runnerNavItems
const mobileItems = [dashboard, training, checkin, history, progress]

const adminNavItems = [
  { label: 'Administrasi Akun', href: '/admin/accounts', icon: Shield },
]

const pathLabels: Record<string, string> = {
  kompetisi: 'Kompetisi',
  health: 'Health',
  recovery: 'Recovery',
}

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const queryClient = useQueryClient()
  const { user, runnerProfile, clearAuth } = useAuthStore()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = async () => {
    if (isLoggingOut) return
    setIsLoggingOut(true)
    try {
      await authService.logout()
    } catch {
      // Tetap bersihkan sesi lokal apabila token sudah tidak valid atau server tidak terjangkau
    } finally {
      logout()
      clearAuth()
      useOnboardingStore.getState().reset()
      queryClient.clear()
      setIsLoggingOut(false)
      router.push('/signin')
    }
  }

  const runningPath = runnerProfile?.track || ''
  const pathLabel = runningPath ? pathLabels[runningPath] || runningPath : 'Belum Diatur'
  const isAdmin = user?.role === 'admin'


  const selected = (href: string) => pathname === href || pathname.startsWith(href + '/')
  const initial = user?.name?.trim().charAt(0).toUpperCase() || 'P'

  const logoutButton = (
    <button onClick={handleLogout} disabled={isLoggingOut} type="button" aria-busy={isLoggingOut}
      aria-label="Keluar dari akun" className="sign-out">
      <LogOut aria-hidden size={19} />
      <span className="hidden lg:inline">{isLoggingOut ? 'Keluar...' : 'Keluar'}</span>
    </button>
  )

  return (
    <>
      <aside className="runner-rail hidden lg:flex">
        <BrandLogo href="/dashboard" theme="dark" size="lg" />
        <nav aria-label="Navigasi utama" className="flex-1 overflow-y-auto">
          <p className="rail-caption">Menu pelari</p>
          {runnerNavItems.map(({ icon: Icon, href, label }) => (
            <Link key={href} href={href} aria-current={selected(href) ? 'page' : undefined}>
              <Icon size={20} aria-hidden /><span>{label}</span>
            </Link>
          ))}
          {isAdmin && adminNavItems.map(({ icon: Icon, href, label }) => (
            <Link key={href} href={href} aria-current={selected(href) ? 'page' : undefined}>
              <Icon size={20} aria-hidden /><span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className="rail-account">
          <Link href="/profile" className="flex min-w-0 items-center gap-3 rounded-xl">
            <span className="runner-avatar">{initial}</span>
            <span className="grid min-w-0">
              <strong className="truncate text-sm">{user?.name || 'Pelari'}</strong>
              <span className="truncate text-xs text-white/75">{pathLabel}</span>
            </span>
          </Link>
          {logoutButton}
        </div>
      </aside>

      <header className="runner-bar lg:hidden">
        <BrandLogo href="/dashboard" size="md" />
        <div className="flex items-center gap-2">
          <Link href="/profile" className="runner-avatar" aria-label="Buka profil"
            aria-current={selected('/profile') ? 'page' : undefined}>{initial}</Link>
          {logoutButton}
        </div>
      </header>

      <nav className="runner-dock lg:hidden" aria-label="Navigasi ponsel">
        {mobileItems.map(({ icon: Icon, href, shortLabel }) => (
          <Link key={href} href={href} aria-label={shortLabel} aria-current={selected(href) ? 'page' : undefined}>
            <span><Icon size={22} aria-hidden /></span>
            <span className="dock-label">{shortLabel}</span>
          </Link>
        ))}
      </nav>
    </>
  )
}
