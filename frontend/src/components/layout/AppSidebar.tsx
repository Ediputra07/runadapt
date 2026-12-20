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
import { Badge } from '@/components/ui/Badge'

const runnerNavItems = [
  { label: 'Dasbor', shortLabel: 'Dasbor', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Rencana Latihan', shortLabel: 'Rencana', href: '/training', icon: Calendar },
  { label: 'Aktivitas Lari', shortLabel: 'Aktivitas', href: '/history', icon: Activity },
  { label: 'Check-in Harian', shortLabel: 'Check-in', href: '/checkin', icon: ClipboardCheck },
  { label: 'Progres', shortLabel: 'Progres', href: '/progress', icon: TrendingUp },
  { label: 'Pengaturan', shortLabel: 'Profil', href: '/profile', icon: Settings },
]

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

  return (
    <>
      {/* 1. Desktop & Large Tablet Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 min-h-screen bg-[#132620] text-white fixed left-0 top-0 bottom-0 z-40 border-r border-[#1F3A31]">
        {/* Brand Header */}
        <div className="px-6 h-16 border-b border-[#1F3A31] flex items-center justify-between">
          <BrandLogo href="/dashboard" theme="dark" size="md" />
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-[#1F3A31] text-[#A8D63B]">
            {pathLabel}
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-5 flex flex-col gap-1 overflow-y-auto" aria-label="Navigasi Utama">
          <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#7E8F88]">
            Menu Pelari
          </p>
          {runnerNavItems.map((item) => {
            const Icon = item.icon
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#A8D63B] text-[#132620] font-semibold'
                    : 'text-[#C8D3CE] hover:bg-[#1C362D] hover:text-white'
                }`}
              >
                <Icon size={17} className={active ? 'text-[#132620]' : 'text-[#8FA199]'} />
                <span>{item.label}</span>
              </Link>
            )
          })}

          {isAdmin && (
            <div className="mt-5 pt-4 border-t border-[#1F3A31]">
              <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#7E8F88]">
                Administrator
              </p>
              {adminNavItems.map((item) => {
                const Icon = item.icon
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#A8D63B] text-[#132620] font-semibold'
                        : 'text-[#C8D3CE] hover:bg-[#1C362D] hover:text-white'
                    }`}
                  >
                    <Icon size={17} className={active ? 'text-[#132620]' : 'text-[#8FA199]'} />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </div>
          )}
        </nav>

        {/* User Info & Logout */}
        <div className="px-4 py-4 border-t border-[#1F3A31]">
          <div className="flex items-center gap-3 px-2 py-2 mb-2">
            <div className="w-8 h-8 rounded-sm bg-[#A8D63B] flex items-center justify-center text-[#132620] text-xs font-bold shrink-0">
              {user?.name?.charAt(0)?.toUpperCase() || 'P'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {user?.name || 'Pelari'}
              </p>
              <p className="text-[11px] text-[#8FA199] truncate">
                {user?.email || 'Sesi belum aktif'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center gap-2.5 w-full px-3 py-2 text-xs font-medium text-[#C8D3CE] hover:text-white hover:bg-[#1C362D] rounded-sm transition-colors disabled:opacity-50"
          >
            <LogOut size={15} />
            <span>{isLoggingOut ? 'Keluar...' : 'Keluar'}</span>
          </button>
        </div>
      </aside>

      {/* 2. Mobile & Tablet Top App Bar */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b border-[#E4E7E2] px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <BrandLogo href="/dashboard" theme="light" size="sm" />
          <Badge variant="primary" className="text-[10px] py-0 px-2">
            {pathLabel}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/profile"
            className="w-8 h-8 rounded-sm bg-[#132620] flex items-center justify-center text-[#A8D63B] text-xs font-bold"
            title="Pengaturan Profil"
          >
            {user?.name?.charAt(0)?.toUpperCase() || 'P'}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center gap-1 text-xs font-medium text-[#646E69] hover:text-[#B91C1C] px-2.5 py-1.5 rounded-sm border border-[#E4E7E2] hover:border-red-200 hover:bg-red-50 transition-colors disabled:opacity-50"
            title="Keluar"
            aria-label="Keluar"
          >
            <LogOut size={14} />
            <span>{isLoggingOut ? '...' : 'Keluar'}</span>
          </button>
        </div>
      </header>

      {/* 3. Mobile & Tablet Bottom Navigation Bar */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E4E7E2] px-1 py-1.5 flex items-center justify-around"
        aria-label="Navigasi Mobile"
      >
        {runnerNavItems.slice(0, 5).map((item) => {
          const Icon = item.icon
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center py-1 px-2 rounded-sm transition-colors ${
                active ? 'text-[#132620] font-semibold' : 'text-[#646E69]'
              }`}
            >
              <Icon
                size={19}
                className={active ? 'text-[#132620] stroke-[2.25]' : 'text-[#646E69]'}
              />
              <span className="text-[10px] mt-0.5 leading-tight">{item.shortLabel}</span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}
