interface StatCardProps {
  value: string
  label: string
  description: string
}

export default function StatCard({ value, label, description }: StatCardProps) {
  return (
    <div className="text-center">
      <div className="text-4xl font-bold text-neutral-900 mb-2">{value}</div>
      <div className="text-lg font-semibold text-neutral-700 mb-1">{label}</div>
      <div className="text-sm text-neutral-500">{description}</div>
    </div>
  )
}
