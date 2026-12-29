import React, { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  showPasswordToggle?: boolean
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      showPasswordToggle,
      className,
      type,
      id,
      'aria-describedby': ariaDescribedByProp,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false)
    const generatedId = useId()
    const inputId = id || generatedId
    const errorId = error ? `${inputId}-error` : undefined
    const hintId = hint && !error ? `${inputId}-hint` : undefined
    const describedBy =
      [ariaDescribedByProp, errorId, hintId].filter(Boolean).join(' ') || undefined

    const resolvedType = showPasswordToggle
      ? showPassword
        ? 'text'
        : 'password'
      : type

    return (
      <div className="flex min-w-0 flex-col gap-2">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm leading-5 font-bold text-primary"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <input
            {...props}
            ref={ref}
            id={inputId}
            type={resolvedType}
            aria-invalid={error ? true : props['aria-invalid']}
            aria-describedby={describedBy}
            className={cn(
              'min-h-12 min-w-0 w-full px-4 py-3 bg-white border rounded-xl text-base text-[#181D1B] placeholder-[#6B7771]',
              'focus:outline-none focus:ring-[3px] focus:ring-[#4F771F]/20 focus:border-primary',
              'transition-colors duration-150',
              error ? 'border-[#B91C1C] focus:ring-red-200' : 'border-[#B7C4BC]',
              showPasswordToggle && 'pr-11',
              className
            )}
          />
          {showPasswordToggle && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-1 top-1/2 inline-flex size-11 items-center justify-center rounded-lg -translate-y-1/2 text-[#646E69] hover:text-[#181D1B] transition-colors"
              aria-pressed={showPassword}
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          )}
        </div>
        {error && (
          <p role="alert" id={errorId} className="text-sm font-medium text-[#B91C1C]">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={hintId} className="text-sm text-text-secondary">
            {hint}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
