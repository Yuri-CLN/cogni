import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const STATUS_COLORS = {
  draft: 'bg-gray-100 text-gray-700',
  active: 'bg-green-100 text-green-700',
  completed: 'bg-blue-100 text-blue-700',
  archived: 'bg-yellow-100 text-yellow-700',
  pending: 'bg-orange-100 text-orange-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  enrolled: 'bg-blue-100 text-blue-700',
  interviewed: 'bg-purple-100 text-purple-700',
  'study completed': 'bg-emerald-100 text-emerald-700',
} as const;

type StatusKey = keyof typeof STATUS_COLORS;

interface StatusBadgeProps {
  status: StatusKey
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span className={cn(
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize",
      STATUS_COLORS[status],
      className
    )}>
      {status}
    </span>
  )
}
