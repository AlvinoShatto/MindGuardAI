import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ResourceCardProps {
  icon: ReactNode
  title: string
  description: string
  count: string
  color?: 'primary' | 'accent'
}

export default function ResourceCard({ icon, title, description, count, color = 'primary' }: ResourceCardProps) {
  return (
    <div className="group rounded-xl bg-white border border-neutral-200 p-6 hover:border-primary-300 hover:shadow-lg transition-all duration-200 cursor-pointer">
      <div className={cn(
        'flex h-12 w-12 items-center justify-center rounded-lg mb-4',
        color === 'primary' ? 'bg-primary-100' : 'bg-accent-100'
      )}>
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-neutral-900 mb-2">{title}</h3>
      <p className="text-sm text-neutral-600 mb-4">{description}</p>
      <div className="text-xs font-semibold text-primary-600 group-hover:text-primary-700 transition-colors">
        {count} →
      </div>
    </div>
  )
}
