import React from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  fullWidth?: boolean
  children: React.ReactNode
}

const variantClasses = {
  primary: 'bg-primary text-white hover:bg-primary-hover border border-primary',
  accent: 'bg-accent text-primary hover:bg-accent-hover border border-transparent',
  secondary: 'bg-white text-[#132620] border border-[#E4E7E2] hover:border-[#132620] hover:bg-[#F7F8F5]',
  ghost: 'bg-transparent text-[#181D1B] hover:bg-[#E4E7E2]/60 border border-transparent',
  danger: 'bg-[#B91C1C] text-white hover:bg-[#991B1B] border border-[#B91C1C]',
}

const sizeClasses = {
  sm: 'min-h-11 px-4 py-2 text-sm',
  md: 'min-h-12 px-5 py-2.5 text-sm',
  lg: 'min-h-13 px-6 py-3.5 text-base',
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  fullWidth = false,
  children,
  className,
  disabled,
  ...props
}) => {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl font-bold tracking-tight touch-manipulation transition-[color,background-color,box-shadow,transform] duration-150 motion-safe:enabled:active:scale-[0.97] motion-safe:enabled:hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B9EA50] focus-visible:ring-offset-2 disabled:opacity-65 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className
      )}
      aria-busy={isLoading}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <svg aria-hidden="true" className="motion-safe:animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Memuat...
        </span>
      ) : (
        children
      )}
    </button>
  )
}
