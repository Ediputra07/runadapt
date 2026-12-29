import Link from 'next/link'
import { cn } from '@/lib/utils'

interface BrandLogoProps {
  href?: string
  theme?: 'light' | 'dark'
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeMap = {
  sm: 'text-lg',
  md: 'text-xl',
  lg: 'text-2xl',
}


export function BrandLogo({
  href = '/',
  theme = 'light',
  size = 'md',
  className,
}: BrandLogoProps) {
  return (
    <Link
      href={href}
      className={cn('brand-lockup', sizeMap[size], theme === 'dark' && 'brand-inverse', className)}
      aria-label="RunAdapt"
    >
      <svg width="37" height="32" viewBox="0 0 37 32" fill="currentColor" aria-hidden="true">
        <path d="M0 26 9 8h6L6 26zm9 0L21 2h7L16 26zm10 0 7-14 9 14h-8l-1-3-1.5 3z" />
      </svg>
      <span>Run<span>Adapt</span></span>
    </Link>
  )
}
