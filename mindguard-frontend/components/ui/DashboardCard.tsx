import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface DashboardCardProps {
  title: string
  icon?: ReactNode
  children: ReactNode
  className?: string
}

export default function DashboardCard({ title, icon, children, className }: DashboardCardProps) {
  return (
    <div className={cn('rounded-xl bg-white border border-neutral-200 shadow-sm', className)}>
      <div className="border-b border-neutral-200 px-6 py-4">
        <div className="flex items-center space-x-2">
          {icon && <div className="text-neutral-600">{icon}</div>}
          <h2 className="text-lg font-semibold text-neutral-900">{title}</h2>
        </div>
      </div>
      <div className="p-6">
        {children}
      </div>
    </div>
  )
}
