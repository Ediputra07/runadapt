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
    <div className="app-page">
      <a href="#konten" className="skip-link">Lewati ke konten</a>
      <AppSidebar />
      <div className="app-column">
        <main id="konten" tabIndex={-1} className="app-main">
          {(title || actions) && (
            <header className="page-heading">
              <div className="min-w-0">
                {title && <h1>{title}</h1>}
                {subtitle && <p>{subtitle}</p>}
              </div>
              {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
            </header>
          )}
          {children}
        </main>
      </div>
    </div>
  )
}
