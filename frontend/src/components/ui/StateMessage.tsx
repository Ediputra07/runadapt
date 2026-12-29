import React from 'react'
import { AlertCircle, Inbox, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/Button'

interface StateMessageProps {
  variant: 'error' | 'empty'
  title: string
  description: string
  onRetry?: () => void
  retryLabel?: string
}

export function StateMessage({
  variant,
  title,
  description,
  onRetry,
  retryLabel = 'Coba Lagi',
}: StateMessageProps) {
  const isError = variant === 'error'
  const Icon = isError ? AlertCircle : Inbox

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`border rounded-xl bg-white px-5 py-8 text-center ${
        isError ? 'border-red-200' : 'border-[#E4E7E2]'
      }`}
    >
      <div
        className={`w-10 h-10 rounded-xl mx-auto mb-3 flex items-center justify-center ${
          isError ? 'bg-red-50 text-[#B91C1C]' : 'bg-[#F7F8F5] text-[#646E69]'
        }`}
      >
        <Icon size={20} />
      </div>
      <p className="text-sm font-bold text-[#132620] mb-1">{title}</p>
      <p className="text-xs sm:text-sm text-[#646E69] max-w-md mx-auto leading-relaxed">
        {description}
      </p>
      {onRetry && (
        <div className="mt-5">
          <Button variant="secondary" size="sm" onClick={onRetry}>
            <RefreshCw size={14} />
            {retryLabel}
          </Button>
        </div>
      )}
    </div>
  )
}
