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
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-semibold uppercase tracking-wider text-[#646E69]"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type={resolvedType}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={cn(
              'w-full px-3.5 py-2.5 bg-white border rounded-sm text-sm text-[#181D1B] placeholder-[#9AA39E]',
              'focus:outline-none focus:ring-2 focus:ring-[#A8D63B] focus:border-[#132620]',
              'transition-colors duration-150',
              error ? 'border-[#B91C1C] focus:ring-red-200' : 'border-[#E4E7E2]',
              showPasswordToggle && 'pr-11',
              className
            )}
            {...props}
          />
          {showPasswordToggle && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#646E69] hover:text-[#181D1B] transition-colors"
              tabIndex={-1}
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          )}
        </div>
        {error && (
          <p id={errorId} className="text-xs font-medium text-[#B91C1C]">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={hintId} className="text-xs text-[#646E69]">
            {hint}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
