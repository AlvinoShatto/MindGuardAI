"use client";

import { useState, useEffect } from 'react';
import { 
  Brain, 
  Users, 
  AlertTriangle, 
  TrendingUp, 
  Clock, 
  Shield, 
  Activity,
  BarChart3,
  UserCheck,
  FileText,
  Settings,
  CheckCircle2,
  Plus
} from 'lucide-react';
import DashboardCard from '@/components/ui/DashboardCard';
import StatMetric from '@/components/ui/StatMetric';

interface Analytics {
  totalSessions: number;
  totalUsers: number;
  sessions24h: number;
  sessions7d: number;
  sessions30d: number;
  riskDistribution: {
    high: number;
    medium: number;
    low: number;
  };
  avgResponseTime: string;
  satisfactionScore: number;
}

interface RiskAlert {
  id: number;
  timestamp: string;
  mood: string;
  text: string;
  risk: string;
  userId: string;
}

interface Trend {
  date: string;
  total: number;
  high: number;
  medium: number;
  low: number;
}

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [riskAlerts, setRiskAlerts] = useState<{highRisk: RiskAlert[], mediumRisk: RiskAlert[], highRiskCount: number, mediumRiskCount: number} | null>(null);
  const [trends, setTrends] = useState<Trend[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'alerts' | 'sessions' | 'users' | 'resources'>('overview');
  const [resources, setResources] = useState<any[]>([]);
  const [showAddResourceModal, setShowAddResourceModal] = useState(false);
  const [newResource, setNewResource] = useState({
    title: '',
    description: '',
    category: '',
    type: '',
    readTime: '',
    url: ''
  });

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [analyticsRes, alertsRes, trendsRes, resourcesRes] = await Promise.all([
        fetch('http://localhost:5000/admin/analytics', { credentials: 'include' }),
        fetch('http://localhost:5000/admin/risk-alerts', { credentials: 'include' }),
        fetch('http://localhost:5000/admin/trends?days=7', { credentials: 'include' }),
        fetch('http://localhost:5000/admin/resources', { credentials: 'include' })
      ]);

      const analyticsData = await analyticsRes.json();
      const alertsData = await alertsRes.json();
      const trendsData = await trendsRes.json();
      const resourcesData = await resourcesRes.json();

      setAnalytics(analyticsData);
      setRiskAlerts(alertsData);
      setTrends(trendsData.trends || []);
      setResources(resourcesData || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      setLoading(false);
    }
  };

  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/admin/resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(newResource)
      });

      if (res.ok) {
        const data = await res.json();
        setResources([...resources, data.resource]);
        setNewResource({ title: '', description: '', category: '', type: '', readTime: '', url: '' });
        setShowAddResourceModal(false);
      } else {
        alert('Failed to add resource');
      }
    } catch (error) {
      console.error('Error adding resource:', error);
      alert('Error adding resource');
    }
  };

  const handleDeleteResource = async (id: number) => {
    if (!confirm('Are you sure you want to delete this resource?')) return;
    
    try {
      const res = await fetch(`http://localhost:5000/admin/resources/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (res.ok) {
        setResources(resources.filter(r => r.id !== id));
      } else {
        alert('Failed to delete resource');
      }
    } catch (error) {
      console.error('Error deleting resource:', error);
      alert('Error deleting resource');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getRiskBadgeColor = (risk: string) => {
    switch (risk) {
      case 'HIGH':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  if (loading) {
    return (
      <div className="bg-neutral-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-neutral-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-neutral-50 min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-neutral-900">Admin Dashboard</h1>
              <p className="mt-2 text-sm text-neutral-600">Monitor system health, user activity, and risk assessments</p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowAddResourceModal(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span className="text-sm font-medium">Add Resource</span>
              </button>
              <div className="flex items-center space-x-2">
                <Settings className="h-5 w-5 text-neutral-400" />
                <span className="text-sm text-neutral-500">Last updated: {new Date().toLocaleTimeString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatMetric
            icon={<Activity className="h-5 w-5 text-primary-600" />}
            label="Total Sessions"
            value={(analytics?.totalSessions ?? 0).toLocaleString()}
            change={`${analytics?.sessions24h || 0} today`}
            trend="up"
          />
          <StatMetric
            icon={<Users className="h-5 w-5 text-primary-600" />}
            label="Total Users"
            value={(analytics?.totalUsers ?? 0).toLocaleString()}
            change={`${analytics?.sessions7d || 0} this week`}
            trend="up"
          />
          <StatMetric
            icon={<AlertTriangle className="h-5 w-5 text-red-600" />}
            label="High Risk Alerts"
            value={(riskAlerts?.highRiskCount ?? 0).toString()}
            change={`${riskAlerts?.mediumRiskCount || 0} medium`}
            trend={riskAlerts && (riskAlerts.highRiskCount ?? 0) > 0 ? "up" : "down"}
          />
          <StatMetric
            icon={<Clock className="h-5 w-5 text-primary-600" />}
            label="Avg Response Time"
            value={analytics?.avgResponseTime || "0s"}
            change="System optimal"
            trend="down"
          />
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-neutral-200">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'alerts', label: 'Risk Alerts', icon: AlertTriangle },
              { id: 'sessions', label: 'Sessions', icon: FileText },
              { id: 'users', label: 'Users', icon: UserCheck },
              { id: 'resources', label: 'Resources', icon: FileText }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-primary-600 text-primary-600'
                      : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Risk Distribution */}
              <DashboardCard title="Risk Distribution (24h)" icon={<Shield className="h-5 w-5 text-neutral-600" />}>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-lg bg-red-50 border border-red-200">
                    <div className="flex items-center space-x-3">
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                      <div>
                        <div className="font-semibold text-red-900">High Risk</div>
                        <div className="text-sm text-red-700">Requires immediate attention</div>
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-red-600">{analytics?.riskDistribution.high || 0}</div>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-lg bg-yellow-50 border border-yellow-200">
                    <div className="flex items-center space-x-3">
                      <AlertTriangle className="h-5 w-5 text-yellow-600" />
                      <div>
                        <div className="font-semibold text-yellow-900">Medium Risk</div>
                        <div className="text-sm text-yellow-700">Monitor closely</div>
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-yellow-600">{analytics?.riskDistribution.medium || 0}</div>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-lg bg-green-50 border border-green-200">
                    <div className="flex items-center space-x-3">
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                      <div>
                        <div className="font-semibold text-green-900">Low Risk</div>
                        <div className="text-sm text-green-700">Normal activity</div>
                      </div>
                    </div>
                    <div className="text-2xl font-bold text-green-600">{analytics?.riskDistribution.low || 0}</div>
                  </div>
                </div>
              </DashboardCard>

              {/* Trends Chart */}
              <DashboardCard title="7-Day Activity Trend" icon={<TrendingUp className="h-5 w-5 text-neutral-600" />}>
                <div className="space-y-3">
                  {trends.map((trend, index) => (
                    <div key={index} className="flex items-center space-x-4">
                      <div className="w-20 text-xs text-neutral-600">{new Date(trend.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>
                      <div className="flex-1 flex items-center space-x-2">
                        <div className="flex-1 bg-neutral-200 rounded-full h-6 relative overflow-hidden">
                          <div 
                            className="absolute left-0 top-0 h-full bg-red-500" 
                            style={{ width: `${(trend.high / Math.max(trend.total, 1)) * 100}%` }}
                          />
                          <div 
                            className="absolute left-0 top-0 h-full bg-yellow-500" 
                            style={{ 
                              width: `${(trend.medium / Math.max(trend.total, 1)) * 100}%`,
                              left: `${(trend.high / Math.max(trend.total, 1)) * 100}%`
                            }}
                          />
                          <div 
                            className="absolute left-0 top-0 h-full bg-green-500" 
                            style={{ 
                              width: `${(trend.low / Math.max(trend.total, 1)) * 100}%`,
                              left: `${((trend.high + trend.medium) / Math.max(trend.total, 1)) * 100}%`
                            }}
                          />
                        </div>
                        <div className="w-12 text-xs font-semibold text-neutral-900 text-right">{trend.total}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </DashboardCard>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Quick Stats */}
              <DashboardCard title="Quick Stats" icon={<BarChart3 className="h-5 w-5 text-neutral-600" />}>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-600">Sessions (24h)</span>
                    <span className="text-sm font-semibold text-neutral-900">{analytics?.sessions24h || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-600">Sessions (7d)</span>
                    <span className="text-sm font-semibold text-neutral-900">{analytics?.sessions7d || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-600">Sessions (30d)</span>
                    <span className="text-sm font-semibold text-neutral-900">{analytics?.sessions30d || 0}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-neutral-200">
                    <span className="text-sm font-semibold text-neutral-900">Satisfaction</span>
                    <span className="text-sm font-semibold text-green-600">{analytics?.satisfactionScore || 0}/5.0</span>
                  </div>
                </div>
              </DashboardCard>

              {/* System Status */}
              <DashboardCard title="System Status" icon={<Activity className="h-5 w-5 text-neutral-600" />}>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-600">API Status</span>
                    <span className="flex items-center space-x-1">
                      <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                      <span className="text-xs text-green-600 font-semibold">Online</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-600">AI Model</span>
                    <span className="flex items-center space-x-1">
                      <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                      <span className="text-xs text-green-600 font-semibold">Active</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-600">Response Time</span>
                    <span className="text-xs font-semibold text-neutral-900">{analytics?.avgResponseTime || "0s"}</span>
                  </div>
                </div>
              </DashboardCard>
            </div>
          </div>
        )}

        {activeTab === 'alerts' && (
          <div className="space-y-6">
            {/* High Risk Alerts */}
            <DashboardCard 
              title={`High Risk Alerts (${riskAlerts?.highRiskCount || 0})`} 
              icon={<AlertTriangle className="h-5 w-5 text-red-600" />}
            >
              <div className="space-y-4">
                {riskAlerts && riskAlerts.highRisk.length > 0 ? (
                  riskAlerts.highRisk.map((alert) => (
                    <div key={alert.id} className="border-l-4 border-red-500 bg-red-50 p-4 rounded-r-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${getRiskBadgeColor(alert.risk)}`}>
                              {alert.risk}
                            </span>
                            <span className="text-xs text-neutral-500">User: {alert.userId}</span>
                          </div>
                          {alert.text && (
                            <p className="text-sm text-neutral-900 mb-2 line-clamp-2">{alert.text}</p>
                          )}
                          {alert.mood && (
                            <p className="text-xs text-neutral-600">Mood: {alert.mood}</p>
                          )}
                          <p className="text-xs text-neutral-500 mt-2">{formatDate(alert.timestamp)}</p>
                        </div>
                        <button className="ml-4 px-3 py-1 text-xs font-semibold text-red-700 bg-red-100 rounded hover:bg-red-200 transition-colors">
                          Review
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-neutral-500">
                    <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-2" />
                    <p>No high risk alerts</p>
                  </div>
                )}
              </div>
            </DashboardCard>

            {/* Medium Risk Alerts */}
            <DashboardCard 
              title={`Medium Risk Alerts (${riskAlerts?.mediumRiskCount || 0})`} 
              icon={<AlertTriangle className="h-5 w-5 text-yellow-600" />}
            >
              <div className="space-y-4">
                {riskAlerts && riskAlerts.mediumRisk.length > 0 ? (
                  riskAlerts.mediumRisk.map((alert) => (
                    <div key={alert.id} className="border-l-4 border-yellow-500 bg-yellow-50 p-4 rounded-r-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${getRiskBadgeColor(alert.risk)}`}>
                              {alert.risk}
                            </span>
                            <span className="text-xs text-neutral-500">User: {alert.userId}</span>
                          </div>
                          {alert.text && (
                            <p className="text-sm text-neutral-900 mb-2 line-clamp-2">{alert.text}</p>
                          )}
                          {alert.mood && (
                            <p className="text-xs text-neutral-600">Mood: {alert.mood}</p>
                          )}
                          <p className="text-xs text-neutral-500 mt-2">{formatDate(alert.timestamp)}</p>
                        </div>
                        <button className="ml-4 px-3 py-1 text-xs font-semibold text-yellow-700 bg-yellow-100 rounded hover:bg-yellow-200 transition-colors">
                          Review
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-neutral-500">
                    <p>No medium risk alerts</p>
                  </div>
                )}
              </div>
            </DashboardCard>
          </div>
        )}

        {activeTab === 'sessions' && (
          <DashboardCard title="Recent Sessions" icon={<FileText className="h-5 w-5 text-neutral-600" />}>
            <div className="text-center py-8 text-neutral-500">
              <FileText className="h-12 w-12 mx-auto mb-2 text-neutral-400" />
              <p>Session management coming soon</p>
              <p className="text-xs mt-1">Use the API endpoint /admin/sessions to fetch session data</p>
            </div>
          </DashboardCard>
        )}

        {activeTab === 'users' && (
          <DashboardCard title="User Management" icon={<UserCheck className="h-5 w-5 text-neutral-600" />}>
            <div className="text-center py-8 text-neutral-500">
              <Users className="h-12 w-12 mx-auto mb-2 text-neutral-400" />
              <p>User management coming soon</p>
              <p className="text-xs mt-1">Use the API endpoint /admin/users to fetch user data</p>
            </div>
          </DashboardCard>
        )}

        {activeTab === 'resources' && (
          <DashboardCard title="Resource Management" icon={<FileText className="h-5 w-5 text-neutral-600" />}>
            <div className="space-y-6">
              {/* Add Resource Button */}
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-neutral-900">Mental Health Resources ({resources.length})</h3>
                <button
                  onClick={() => setShowAddResourceModal(true)}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center space-x-2"
                >
                  <span>+</span>
                  <span>Add Resource</span>
                </button>
              </div>

              {/* Resources List */}
              <div className="space-y-4">
                {resources.length > 0 ? (
                  resources.map((resource) => (
                    <div
                      key={resource.id}
                      className="border border-neutral-200 rounded-lg p-4 hover:border-primary-300 transition-colors"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h4 className="text-lg font-semibold text-neutral-900">{resource.title}</h4>
                            <span className="text-xs px-2 py-1 bg-primary-100 text-primary-700 rounded-full">
                              {resource.category}
                            </span>
                            <span className="text-xs px-2 py-1 bg-neutral-100 text-neutral-700 rounded-full">
                              {resource.type}
                            </span>
                          </div>
                          <p className="text-sm text-neutral-600 mb-2">{resource.description}</p>
                          <div className="flex items-center space-x-4 text-xs text-neutral-500">
                            {resource.readTime && <span>⏱ {resource.readTime}</span>}
                            {resource.url && (
                              <a href={resource.url} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
                                View Resource →
                              </a>
                            )}
                            <span>Created: {new Date(resource.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteResource(resource.id)}
                          className="ml-4 px-3 py-1 text-xs font-semibold text-red-700 bg-red-100 rounded hover:bg-red-200 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-neutral-500">
                    <FileText className="h-12 w-12 mx-auto mb-2 text-neutral-400" />
                    <p>No resources yet</p>
                    <p className="text-xs mt-1">Click "Add Resource" to create your first resource</p>
                  </div>
                )}
              </div>
            </div>
          </DashboardCard>
        )}

        {/* Add Resource Modal */}
        {showAddResourceModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-neutral-900">Add New Resource</h2>
                <button
                  onClick={() => setShowAddResourceModal(false)}
                  className="text-neutral-400 hover:text-neutral-600"
                >
                  ✕
                </button>
              </div>
              <form onSubmit={handleAddResource} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={newResource.title}
                    onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                    placeholder="e.g., Managing Anxiety: A Comprehensive Guide"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">Description *</label>
                  <textarea
                    required
                    value={newResource.description}
                    onChange={(e) => setNewResource({ ...newResource, description: e.target.value })}
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                    rows={3}
                    placeholder="Brief description of the resource"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Category *</label>
                    <select
                      required
                      value={newResource.category}
                      onChange={(e) => setNewResource({ ...newResource, category: e.target.value })}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                    >
                      <option value="">Select category</option>
                      <option value="Articles & Guides">Articles & Guides</option>
                      <option value="Video Content">Video Content</option>
                      <option value="Worksheets & Tools">Worksheets & Tools</option>
                      <option value="Meditation & Audio">Meditation & Audio</option>
                      <option value="Wellness Programs">Wellness Programs</option>
                      <option value="Research & Studies">Research & Studies</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Type *</label>
                    <select
                      required
                      value={newResource.type}
                      onChange={(e) => setNewResource({ ...newResource, type: e.target.value })}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                    >
                      <option value="">Select type</option>
                      <option value="article">Article</option>
                      <option value="video">Video</option>
                      <option value="worksheet">Worksheet</option>
                      <option value="audio">Audio</option>
                      <option value="program">Program</option>
                      <option value="study">Study</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">Read Time</label>
                    <input
                      type="text"
                      value={newResource.readTime}
                      onChange={(e) => setNewResource({ ...newResource, readTime: e.target.value })}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                      placeholder="e.g., 12 min read"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">URL (optional)</label>
                    <input
                      type="url"
                      value={newResource.url}
                      onChange={(e) => setNewResource({ ...newResource, url: e.target.value })}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600"
                      placeholder="https://example.com/resource"
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddResourceModal(false)}
                    className="px-4 py-2 border border-neutral-300 rounded-lg text-neutral-700 hover:bg-neutral-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    Add Resource
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
