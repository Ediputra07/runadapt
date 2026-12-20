import React from 'react'
import { cn } from '@/lib/utils'

export type BadgeVariant =
  | 'neutral'
  | 'primary'
  | 'accent'
  | 'success'
  | 'info'
  | 'warning'
  | 'danger'

interface BadgeProps {
  variant?: BadgeVariant
  children: React.ReactNode
  className?: string
}

const badgeVariants: Record<BadgeVariant, string> = {
  neutral: 'bg-[#F0F2EE] text-[#646E69] border-[#E4E7E2]',
  primary: 'bg-[#132620] text-white border-[#132620]',
  accent: 'bg-[#A8D63B]/20 text-[#132620] border-[#A8D63B]',
  success: 'bg-emerald-50 text-[#15803D] border-emerald-200',
  info: 'bg-blue-50 text-[#1D4ED8] border-blue-200',
  warning: 'bg-amber-50 text-[#B45309] border-amber-200',
  danger: 'bg-red-50 text-[#B91C1C] border-red-200',
}

export function Badge({ variant = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm border text-[11px] font-semibold tracking-wide uppercase',
        badgeVariants[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
