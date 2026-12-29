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
  neutral: 'bg-[#F0F2EE] text-[#48574E] border-[#E4E7E2]',
  primary: 'bg-[#132620] text-white border-[#132620]',
  accent: 'bg-[#A8D63B]/20 text-[#132620] border-[#A8D63B]',
  success: 'bg-emerald-50 text-positive border-emerald-200',
  info: 'bg-blue-50 text-informative border-blue-200',
  warning: 'bg-amber-50 text-caution border-amber-200',
  danger: 'bg-red-50 text-critical border-red-200',
}

export function Badge({ variant = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-bold leading-5 text-center',
        badgeVariants[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
