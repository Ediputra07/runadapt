'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { parseLaravelApiError } from '@/lib/api'
import { setToken, setUser } from '@/lib/auth'
import { authService } from '@/services/auth.service'
import { useAuthStore } from '@/store/useAuthStore'
import { BrandLogo } from '@/components/ui/BrandLogo'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

const schema = z.object({
  email: z.string().trim().email('Masukkan alamat email yang valid'),
  password: z.string().min(1, 'Kata sandi wajib diisi'),
})

type FormData = z.infer<typeof schema>

export default function SignInPage() {
  const router = useRouter()
  const { setAuth, setRunnerProfile, setLoading } = useAuthStore()
  const [apiError, setApiError] = useState('')

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setApiError('')
    setLoading(true)
    try {
      const { token, user } = await authService.login({
        email: data.email,
        password: data.password,
      })
      setToken(token)
      setUser(user)
      setAuth(user, token)

      // Cek status onboarding dari GET /api/profile (data null bila belum onboarding)
      const profile = await authService.getProfile()
      setRunnerProfile(profile)

      if (profile) {
        router.replace('/training')
      } else {
        router.replace('/onboarding')
      }
    } catch (err: unknown) {
      const parsed = parseLaravelApiError(err, 'Gagal masuk. Periksa kembali email dan kata sandi kamu.')
      if (parsed.fieldErrors.email?.[0]) {
        setError('email', { message: parsed.fieldErrors.email[0] })
      }
      if (parsed.fieldErrors.password?.[0]) {
        setError('password', { message: parsed.fieldErrors.password[0] })
      }
      setApiError(parsed.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-[#F7F8F5]">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-[#132620] p-12 border-r border-[#1F3A31]">
        <div>
          <BrandLogo href="/" theme="dark" size="md" />
        </div>

        <div>
          <blockquote className="text-3xl font-bold text-white leading-tight mb-5 tracking-tight">
            &ldquo;Latihan Lebih Cerdas.
            <br />
            <span className="text-[#A8D63B]">Berlari Lebih Terarah.&rdquo;</span>
          </blockquote>
          <p className="text-[#C8D3CE] text-sm leading-relaxed max-w-sm">
            Pelatih lari adaptif berbasis aturan. Rencana latihan personal, pencatatan lari,
            Daily Check-in, dan evaluasi progres dalam satu tempat.
          </p>
        </div>

        <p className="text-xs text-[#8FA199]">
          &copy; {new Date().getFullYear()} RunAdapt
        </p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-[#F7F8F5]">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8">
            <BrandLogo href="/" theme="light" size="md" />
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-[#132620] mb-1.5 tracking-tight">
              Masuk ke RunAdapt
            </h1>
            <p className="text-[#646E69] text-sm">
              Masuk untuk melanjutkan program latihan larimu.
            </p>
          </div>

          {apiError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-sm text-[#B91C1C]">
              <p className="text-xs font-bold uppercase tracking-wider mb-1">Gagal Masuk</p>
              <p className="text-xs leading-relaxed">{apiError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            <Input
              {...register('email')}
              label="Alamat Email"
              type="email"
              placeholder="nama@contoh.com"
              autoComplete="email"
              error={errors.email?.message}
            />

            <Input
              {...register('password')}
              label="Kata Sandi"
              placeholder="Masukkan kata sandi"
              autoComplete="current-password"
              showPasswordToggle
              error={errors.password?.message}
            />

            <p className="text-xs text-[#646E69]">
              Lupa kata sandi? Hubungi administrator akun untuk bantuan pemulihan akses.
            </p>

            <Button type="submit" variant="primary" size="lg" fullWidth isLoading={isSubmitting}>
              Masuk
            </Button>
          </form>

          <p className="text-center text-sm text-[#646E69] mt-8">
            Belum punya akun?{' '}
            <Link
              href="/signup"
              className="text-[#132620] font-semibold hover:underline transition-colors"
            >
              Daftar sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
