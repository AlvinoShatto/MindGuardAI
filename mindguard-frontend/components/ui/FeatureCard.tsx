import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface FeatureCardProps {
  icon: ReactNode
  title: string
  description: string
  className?: string
}

export default function FeatureCard({ icon, title, description, className }: FeatureCardProps) {
  return (
    <div className={cn('flex flex-col rounded-2xl bg-neutral-50 p-8 border border-neutral-200 hover:border-primary-300 hover:shadow-lg transition-all duration-200', className)}>
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary-100">
        {icon}
      </div>
      <h3 className="text-xl font-semibold text-neutral-900 mb-2">{title}</h3>
      <p className="text-neutral-600 leading-relaxed">{description}</p>
    </div>
  )
}
