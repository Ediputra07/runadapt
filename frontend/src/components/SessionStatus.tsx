import { Badge } from '@/components/ui/Badge'
import { STATUS_LABELS } from '@/lib/sessions'
import type { PlanSessionStatus } from '@/types'

export function SessionStatus({ status }: { status: PlanSessionStatus }) {
  const variant = status === 'done' ? 'success' : status === 'adjusted' ? 'info' : status === 'skipped' ? 'warning' : 'neutral'
  return <Badge variant={variant}>{STATUS_LABELS[status]}</Badge>
}
