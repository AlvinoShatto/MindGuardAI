import { ReactNode } from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatMetricProps {
  icon: ReactNode
  label: string
  value: string
  change: string
  trend: 'up' | 'down'
}

export default function StatMetric({ icon, label, value, change, trend }: StatMetricProps) {
  return (
    <div className="rounded-xl bg-white border border-neutral-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50">
          {icon}
        </div>
        <div className={cn(
          'flex items-center space-x-1 text-xs font-semibold',
          trend === 'up' ? 'text-green-600' : 'text-red-600'
        )}>
          {trend === 'up' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          <span>{change}</span>
        </div>
      </div>
      <div className="text-2xl font-bold text-neutral-900 mb-1">{value}</div>
      <div className="text-sm text-neutral-600">{label}</div>
    </div>
  )
}
