'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Users,
  CreditCard,
  Clock,
  DollarSign,
  TrendingUp,
  Activity,
} from 'lucide-react'
import AdminLayout from '@/components/layouts/AdminLayout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { formatDateTime, formatCurrency } from '@/lib/utils'

interface DashboardData {
  total_customers: number
  active_subscriptions: number
  pending_requests: number
  total_revenue: number
  recent_activities: Array<{
    type: string
    customer: string
    pack: string
    timestamp: string
  }>
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem('admin-token')
      const res = await fetch('/api/v1/admin/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const result = await res.json()
      if (result.success) {
        setData(result.data)
      }
    } catch (error) {
      console.error('Failed to fetch dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const stats = data
    ? [
        {
          name: 'Total Customers',
          value: data.total_customers,
          icon: Users,
          color: 'from-violet-500 to-purple-500',
        },
        {
          name: 'Active Subscriptions',
          value: data.active_subscriptions,
          icon: CreditCard,
          color: 'from-emerald-500 to-teal-500',
        },
        {
          name: 'Pending Requests',
          value: data.pending_requests,
          icon: Clock,
          color: 'from-amber-500 to-orange-500',
        },
        {
          name: 'Total Revenue',
          value: formatCurrency(data.total_revenue),
          icon: DollarSign,
          color: 'from-fuchsia-500 to-pink-500',
        },
      ]
    : []

  const getActivityType = (type: string) => {
    if (type.includes('approved')) return 'approved'
    if (type.includes('activated')) return 'active'
    if (type.includes('requested')) return 'requested'
    if (type.includes('inactive')) return 'inactive'
    if (type.includes('expired')) return 'expired'
    return 'requested'
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
          <p className="text-white/60">Overview of your license management system</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="spinner" />
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, i) => (
                <motion.div
                  key={stat.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="relative overflow-hidden">
                    <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-5`} />
                    <CardContent className="relative">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-white/60 text-sm mb-1">{stat.name}</p>
                          <p className="text-2xl font-bold text-white">{stat.value}</p>
                        </div>
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                          <stat.icon className="w-6 h-6 text-white" />
                        </div>
                      </div>
                      <div className="mt-4 flex items-center gap-1 text-emerald-400 text-sm">
                        <TrendingUp className="w-4 h-4" />
                        <span>Active</span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 flex items-center justify-center">
                      <Activity className="w-5 h-5 text-violet-400" />
                    </div>
                    <CardTitle>Recent Activity</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  {data?.recent_activities && data.recent_activities.length > 0 ? (
                    <div className="space-y-4">
                      {data.recent_activities.map((activity, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between py-3 border-b border-white/5 last:border-0"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-2 h-2 rounded-full bg-violet-500" />
                            <div>
                              <p className="text-white font-medium">{activity.customer}</p>
                              <p className="text-white/60 text-sm">
                                {activity.type.replace(/_/g, ' ').replace('subscription ', '')} - {activity.pack}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <Badge status={getActivityType(activity.type) as any} />
                            <span className="text-white/40 text-sm">
                              {formatDateTime(activity.timestamp)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-white/40 text-center py-8">No recent activity</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </>
        )}
      </div>
    </AdminLayout>
  )
}
