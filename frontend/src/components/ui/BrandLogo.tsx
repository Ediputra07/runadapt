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

/**
 * Placeholder wordmark untuk identitas RunAdapt hingga aset logo final tersedia.
 */
export function BrandLogo({
  href = '/',
  theme = 'light',
  size = 'md',
  className,
}: BrandLogoProps) {
  const content = (
    <span className={cn('inline-flex items-center gap-2 font-extrabold tracking-tight', sizeMap[size], className)}>
      <span
        aria-hidden="true"
        className={cn(
          'inline-flex h-6 w-6 items-center justify-center rounded-sm text-xs font-black',
          theme === 'dark'
            ? 'bg-[#A8D63B] text-[#132620]'
            : 'bg-[#132620] text-[#A8D63B]'
        )}
      >
        R
      </span>
      <span className={theme === 'dark' ? 'text-white' : 'text-[#132620]'}>
        Run<span className={theme === 'dark' ? 'text-[#A8D63B]' : 'text-[#5C7A1B]'}>Adapt</span>
      </span>
    </span>
  )

  if (!href) return content

  return (
    <Link href={href} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  )
}
