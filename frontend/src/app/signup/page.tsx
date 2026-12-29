'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Check } from 'lucide-react'
import { parseLaravelApiError } from '@/lib/api'
import { setToken, setUser } from '@/lib/auth'
import { authService } from '@/services/auth.service'
import { useAuthStore } from '@/store/useAuthStore'
import { BrandLogo } from '@/components/ui/BrandLogo'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

const schema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Nama lengkap minimal 2 karakter')
      .max(100, 'Nama lengkap maksimal 100 karakter'),
    email: z.string().trim().email('Masukkan alamat email yang valid'),
    password: z
      .string()
      .min(8, 'Kata sandi minimal 8 karakter')
      .regex(/[A-Z]/, 'Harus mengandung minimal satu huruf kapital')
      .regex(/[0-9]/, 'Harus mengandung minimal satu angka'),
    confirmPassword: z.string().min(1, 'Konfirmasi kata sandi wajib diisi'),
    terms: z
      .boolean()
      .refine((val) => val === true, 'Kamu harus menyetujui ketentuan penggunaan layanan'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Konfirmasi kata sandi tidak cocok',
    path: ['confirmPassword'],
  })

type FormData = z.infer<typeof schema>

export default function SignUpPage() {
  const router = useRouter()
  const { setAuth, setRunnerProfile } = useAuthStore()
  const [apiError, setApiError] = useState('')

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  // eslint-disable-next-line react-hooks/incompatible-library
  const password = watch('password', '')
  const passwordChecks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
  }

  const onSubmit = async (data: FormData) => {
    setApiError('')
    try {
      const { token, user } = await authService.register({
        name: data.fullName,
        email: data.email,
        password: data.password,
        password_confirmation: data.confirmPassword,
      })
      setToken(token)
      setUser(user)
      setAuth(user, token)
      setRunnerProfile(null)
      router.push('/onboarding')
    } catch (err: unknown) {
      const parsed = parseLaravelApiError(err, 'Gagal membuat akun. Periksa kembali data kamu.')
      if (parsed.fieldErrors.name?.[0]) {
        setError('fullName', { message: parsed.fieldErrors.name[0] })
      }
      if (parsed.fieldErrors.email?.[0]) {
        setError('email', { message: parsed.fieldErrors.email[0] })
      }
      if (parsed.fieldErrors.password?.[0]) {
        setError('password', { message: parsed.fieldErrors.password[0] })
      }
      setApiError(parsed.message)
    }
  }

  return (
    <div className="min-h-dvh flex bg-[#F7F8F5]">
      <aside className="auth-visual hidden lg:flex flex-col justify-between w-1/2 p-12 text-white">
        <BrandLogo href="/" theme="dark" size="lg" className="self-start" />
        <div className="space-y-4 pb-5">
          <h2 className="font-extrabold tracking-tight leading-tight">Berlari sesuai<br />
            <span className="text-accent">ritme tubuhmu.</span>
          </h2>
          <p className="max-w-sm leading-relaxed text-white/90">
            Catat kondisi harianmu dan lihat bagaimana rencana lari menyesuaikan target sesi berikutnya.
          </p>
        </div>
      </aside>

      {/* Right Panel */}
      <div className="auth-panel flex min-w-0 flex-1 items-center justify-center px-5 py-8 sm:p-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-6">
            <BrandLogo href="/" theme="light" size="md" />
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-[#132620] mb-1.5 tracking-tight">
              Buat Akun RunAdapt
            </h1>
            <p className="text-[#646E69] text-sm">
              Daftarkan akunmu untuk menyusun program latihan lari yang adaptif.
            </p>
          </div>

          {apiError && (
            <div className="mb-6 px-4 py-3 bg-red-50 border border-red-200 rounded-sm text-xs text-[#B91C1C] leading-relaxed">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            <Input
              {...register('fullName')}
              label="Nama Lengkap"
              type="text"
              placeholder="Nama lengkap kamu"
              autoComplete="name"
              error={errors.fullName?.message}
            />

            <Input
              {...register('email')}
              label="Alamat Email"
              type="email"
              placeholder="nama@contoh.com"
              autoComplete="email"
              error={errors.email?.message}
            />

            <div className="flex flex-col gap-1.5">
              <Input
                {...register('password')}
                label="Kata Sandi"
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
                showPasswordToggle
                error={errors.password?.message}
              />
              {password && (
                <div className="flex flex-col gap-1 mt-1">
                  {[
                    { check: passwordChecks.length, label: 'Minimal 8 karakter' },
                    { check: passwordChecks.uppercase, label: 'Minimal satu huruf kapital' },
                    { check: passwordChecks.number, label: 'Minimal satu angka' },
                  ].map(({ check, label }) => (
                    <div key={label} className="flex items-center gap-2">
                      <div
                        className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${
                          check ? 'bg-[#A8D63B]' : 'border border-[#E4E7E2]'
                        }`}
                      >
                        {check && <Check size={9} className="text-[#132620]" />}
                      </div>
                      <span className={`text-xs ${check ? 'text-[#181D1B]' : 'text-[#646E69]'}`}>
                        {label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Input
              {...register('confirmPassword')}
              label="Konfirmasi Kata Sandi"
              placeholder="Ulangi kata sandi"
              autoComplete="new-password"
              showPasswordToggle
              error={errors.confirmPassword?.message}
            />

            <div className="flex flex-col gap-1">
              <div className="flex items-start gap-2.5">
                <input
                  {...register('terms')}
                  id="terms"
                  type="checkbox"
                  className="w-4 h-4 mt-0.5 rounded-sm border-[#E4E7E2] accent-[#132620]"
                />
                <label htmlFor="terms" className="text-xs text-[#646E69] leading-relaxed">
                  Saya menyetujui ketentuan penggunaan RunAdapt dan memahami bahwa sistem ini bukan
                  alat diagnosis medis.
                </label>
              </div>
              {errors.terms && (
                <p className="text-xs font-medium text-[#B91C1C]">{errors.terms.message}</p>
              )}
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth isLoading={isSubmitting}>
              Daftar Sekarang
            </Button>
          </form>

          <p className="text-center text-sm text-[#646E69] mt-8">
            Sudah punya akun?{' '}
            <Link
              href="/signin"
              className="text-[#132620] font-semibold hover:underline transition-colors"
            >
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
