import { Brain, Calendar, FileText, TrendingUp, Users, Clock, AlertCircle, CheckCircle2 } from 'lucide-react'
import DashboardCard from '@/components/ui/DashboardCard'
import StatMetric from '@/components/ui/StatMetric'

export default function Dashboard() {
  return (
    <div className="bg-neutral-50 min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900">Dashboard</h1>
          <p className="mt-2 text-sm text-neutral-600">Welcome back. Here's an overview of your mental health support metrics.</p>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatMetric
            icon={<Brain className="h-5 w-5 text-primary-600" />}
            label="Active Sessions"
            value="247"
            change="+12%"
            trend="up"
          />
          <StatMetric
            icon={<Users className="h-5 w-5 text-primary-600" />}
            label="Active Users"
            value="1,342"
            change="+8%"
            trend="up"
          />
          <StatMetric
            icon={<Clock className="h-5 w-5 text-primary-600" />}
            label="Avg Response Time"
            value="2.3s"
            change="-15%"
            trend="down"
          />
          <StatMetric
            icon={<CheckCircle2 className="h-5 w-5 text-green-600" />}
            label="Satisfaction Score"
            value="4.8/5"
            change="+0.2"
            trend="up"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left Column - 2/3 width */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Actions */}
            <DashboardCard
              title="Quick Actions"
              icon={<Brain className="h-5 w-5 text-neutral-600" />}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <button className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-4 hover:border-primary-300 hover:shadow-sm transition-all">
                  <div className="flex items-center space-x-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100">
                      <Brain className="h-5 w-5 text-primary-600" />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-semibold text-neutral-900">Start New Session</div>
                      <div className="text-xs text-neutral-500">Chat with AI support</div>
                    </div>
                  </div>
                </button>
                <button className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-4 hover:border-primary-300 hover:shadow-sm transition-all">
                  <div className="flex items-center space-x-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-100">
                      <Calendar className="h-5 w-5 text-neutral-600" />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-semibold text-neutral-900">View Resources</div>
                      <div className="text-xs text-neutral-500">Browse wellness library</div>
                    </div>
                  </div>
                </button>
                <button className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-4 hover:border-primary-300 hover:shadow-sm transition-all">
                  <div className="flex items-center space-x-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-100">
                      <FileText className="h-5 w-5 text-neutral-600" />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-semibold text-neutral-900">Progress Reports</div>
                      <div className="text-xs text-neutral-500">View analytics</div>
                    </div>
                  </div>
                </button>
                <button className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-4 hover:border-primary-300 hover:shadow-sm transition-all">
                  <div className="flex items-center space-x-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-100">
                      <TrendingUp className="h-5 w-5 text-neutral-600" />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-semibold text-neutral-900">View Insights</div>
                      <div className="text-xs text-neutral-500">Wellness trends</div>
                    </div>
                  </div>
                </button>
              </div>
            </DashboardCard>

            {/* Recent Activity */}
            <DashboardCard
              title="Recent Activity"
              icon={<Clock className="h-5 w-5 text-neutral-600" />}
            >
              <div className="space-y-4">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="flex items-start space-x-4 border-b border-neutral-100 pb-4 last:border-0 last:pb-0">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100">
                      <Brain className="h-4 w-4 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-neutral-900">New support session completed</div>
                      <div className="text-xs text-neutral-500 mt-1">2 hours ago</div>
                    </div>
                    <div className="text-xs text-neutral-400">View</div>
                  </div>
                ))}
              </div>
            </DashboardCard>
          </div>

          {/* Right Column - 1/3 width */}
          <div className="space-y-6">
            {/* Alerts */}
            <DashboardCard
              title="Alerts & Notifications"
              icon={<AlertCircle className="h-5 w-5 text-neutral-600" />}
            >
              <div className="space-y-3">
                <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-3">
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5" />
                    <div className="flex-1">
                      <div className="text-xs font-semibold text-yellow-900">High Priority Session</div>
                      <div className="text-xs text-yellow-700 mt-1">Action required within 24 hours</div>
                    </div>
                  </div>
                </div>
                <div className="rounded-lg bg-blue-50 border border-blue-200 p-3">
                  <div className="flex items-start space-x-2">
                    <CheckCircle2 className="h-4 w-4 text-blue-600 mt-0.5" />
                    <div className="flex-1">
                      <div className="text-xs font-semibold text-blue-900">System Update</div>
                      <div className="text-xs text-blue-700 mt-1">New features available</div>
                    </div>
                  </div>
                </div>
              </div>
            </DashboardCard>

            {/* Weekly Summary */}
            <DashboardCard
              title="Weekly Summary"
              icon={<TrendingUp className="h-5 w-5 text-neutral-600" />}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-600">Sessions</span>
                  <span className="text-sm font-semibold text-neutral-900">1,247</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-600">New Users</span>
                  <span className="text-sm font-semibold text-neutral-900">89</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-600">Avg. Satisfaction</span>
                  <span className="text-sm font-semibold text-green-600">4.8/5</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-neutral-200">
                  <span className="text-sm font-semibold text-neutral-900">Total Growth</span>
                  <span className="text-sm font-semibold text-green-600">+23%</span>
                </div>
              </div>
            </DashboardCard>
          </div>
        </div>
      </div>
    </div>
  )
}
