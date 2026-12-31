import axios, { AxiosError } from 'axios'
import { getToken, logout } from '@/lib/auth'
import { useAuthStore } from '@/store/useAuthStore'

const api = axios.create({
  baseURL: '/api',
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  // 30s timeout to accommodate free-tier backend cold starts (SRS BAT-02)
  timeout: 30000,
})

// Request interceptor: attach Bearer token
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

// Response interceptor: handle 401 Unauthorized cleanly without redirect loop
api.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      logout()
      useAuthStore.getState().clearAuth()
      if (window.location.pathname.replace(/\/+$/, '') !== '/signin') {
        // Muat ulang agar cache data akun sebelumnya ikut hilang saat token ditolak.
        window.location.replace('/signin/')
      }
    }
    return Promise.reject(error)
  }
)

export function isBackendWakingUp(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false
  const status = error.response?.status
  return (
    error.code === 'ECONNABORTED' ||
    error.code === 'ERR_NETWORK' ||
    status === 502 ||
    status === 503 ||
    status === 504
  )
}

export interface ParsedApiError {
  message: string
  fieldErrors: Record<string, string[]>
  status?: number
}

export function parseLaravelApiError(error: unknown, fallbackMessage: string): ParsedApiError {
  if (isBackendWakingUp(error)) {
    return {
      message:
        'Server backend sedang aktif kembali (cold start) atau tidak dapat dijangkau. Silakan coba beberapa saat lagi.',
      fieldErrors: {},
    }
  }

  if (!axios.isAxiosError(error)) {
    return { message: fallbackMessage, fieldErrors: {} }
  }

  const status = error.response?.status
  const data = error.response?.data as
    | { message?: string; errors?: Record<string, string[]> }
    | undefined

  if (status === 429) {
    return {
      status,
      message: 'Terlalu banyak percobaan dalam waktu singkat. Silakan tunggu sekitar satu menit lalu coba lagi.',
      fieldErrors: {},
    }
  }

  const fieldErrors = data?.errors ?? {}
  if (status === 422) {
    const firstFieldError = Object.values(fieldErrors).flat()[0]
    return {
      status,
      message: firstFieldError || data?.message || 'Data yang dikirim tidak valid.',
      fieldErrors,
    }
  }

  return {
    status,
    message: data?.message || fallbackMessage,
    fieldErrors,
  }
}

export default api
