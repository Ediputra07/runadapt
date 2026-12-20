'use client'

import React from 'react'
import { AppSidebar } from '@/components/layout/AppSidebar'

interface AppShellProps {
  title?: string
  subtitle?: string
  actions?: React.ReactNode
  children: React.ReactNode
}

/**
 * Kerangka layout utama RunAdapt untuk area terautentikasi.
 * Menggabungkan Sidebar (desktop), Top Bar (mobile/tablet), Header halaman, dan Main Content Area.
 */
export function AppShell({ title, subtitle, actions, children }: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-[#F7F8F5] text-[#181D1B]">
      <AppSidebar />

      <div className="flex-1 lg:ml-64 pt-14 lg:pt-0 pb-20 lg:pb-0 flex flex-col min-w-0">
        {(title || actions) && (
          <header className="bg-white border-b border-[#E4E7E2] px-4 sm:px-6 lg:px-8 py-5">
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                {title && (
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#132620]">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="text-xs sm:text-sm text-[#646E69] mt-0.5">{subtitle}</p>
                )}
              </div>
              {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
            </div>
          </header>
        )}

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  )
}
