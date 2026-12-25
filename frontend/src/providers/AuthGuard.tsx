'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { getToken } from '@/lib/auth'

const protectedRoutes = [
  '/dashboard',
  '/training',
  '/progress',
  '/history',
  '/profile',
  '/onboarding',
  '/checkin',
  '/feedback',
  '/admin',
]
const authRoutes = ['/signin', '/signup']
const noSubscribe = () => () => {}

/** Pengalihan di sisi browser (pengganti middleware, karena situs diekspor statis). */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  // Saat prerender server belum ada token; di browser dibaca dari localStorage
  const hasToken = useSyncExternalStore(noSubscribe, () => !!getToken(), () => false)
  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route))

  useEffect(() => {
    const token = getToken()
    if (isProtected && !token) {
      router.replace('/signin')
    } else if (token && authRoutes.some((route) => pathname.startsWith(route))) {
      router.replace('/dashboard')
    }
  }, [pathname, isProtected, router])

  // Halaman terlindungi tidak dirender tanpa token
  if (isProtected && !hasToken) return null

  return <>{children}</>
}
