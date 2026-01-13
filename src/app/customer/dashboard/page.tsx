'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  CreditCard,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowRight,
  Package,
} from 'lucide-react'
import CustomerLayout from '@/components/layouts/CustomerLayout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatDate, formatCurrency, isSubscriptionValid } from '@/lib/utils'

interface Subscription {
  id: number
  pack: {
    name: string
    sku: string
    price: number
    validity_months: number
  }
  status: 'requested' | 'approved' | 'active' | 'inactive' | 'expired'
  assigned_at: string | null
  expires_at: string | null
  is_valid: boolean
}

export default function CustomerDashboardPage() {
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState('')

  useEffect(() => {
    setUserName(localStorage.getItem('customer-name') || 'Customer')
    fetchSubscription()
  }, [])

  const fetchSubscription = async () => {
    try {
      const token = localStorage.getItem('customer-token')
      const res = await fetch('/api/v1/customer/subscription', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) {
        setSubscription(data.subscription)
      }
    } catch (error) {
      console.error('Failed to fetch subscription:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDaysRemaining = () => {
    if (!subscription?.expires_at) return null
    const expiry = new Date(subscription.expires_at)
    const now = new Date()
    const diff = expiry.getTime() - now.getTime()
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
  }

  const daysRemaining = getDaysRemaining()

  return (
    <CustomerLayout>
      <div className="space-y-8">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-8 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-600/10 to-orange-600/10" />
          <div className="relative">
            <h1 className="text-3xl font-bold text-white mb-2">
              Welcome back, {userName}! 👋
            </h1>
            <p className="text-white/60">
              Manage your subscriptions and view your account details
            </p>
          </div>
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="spinner" />
          </div>
        ) : subscription ? (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Current Subscription */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-2"
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-500/20 to-orange-500/20 flex items-center justify-center">
                        <CreditCard className="w-5 h-5 text-fuchsia-400" />
                      </div>
                      <CardTitle>Current Subscription</CardTitle>
                    </div>
                    <Badge status={subscription.status} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 glass-light rounded-xl">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                          <Package className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">{subscription.pack.name}</h3>
                          <p className="text-white/40 text-sm">{subscription.pack.sku}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold gradient-text">{formatCurrency(subscription.pack.price)}</p>
                        <p className="text-white/40 text-sm">/ {subscription.pack.validity_months} month{subscription.pack.validity_months > 1 ? 's' : ''}</p>
                      </div>
                    </div>

                    {subscription.status === 'active' && (
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="p-4 glass-light rounded-xl">
                          <div className="flex items-center gap-2 text-white/60 text-sm mb-1">
                            <Calendar className="w-4 h-4" />
                            Activated
                          </div>
                          <p className="text-white font-medium">
                            {formatDate(subscription.assigned_at)}
                          </p>
                        </div>
                        <div className="p-4 glass-light rounded-xl">
                          <div className="flex items-center gap-2 text-white/60 text-sm mb-1">
                            <Clock className="w-4 h-4" />
                            Expires
                          </div>
                          <p className="text-white font-medium">
                            {formatDate(subscription.expires_at)}
                          </p>
                        </div>
                      </div>
                    )}

                    {subscription.status === 'requested' && (
                      <div className="p-4 glass-light rounded-xl text-center">
                        <Clock className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                        <p className="text-white font-medium">Awaiting Approval</p>
                        <p className="text-white/60 text-sm">Your request is being reviewed by admin</p>
                      </div>
                    )}

                    {subscription.status === 'approved' && (
                      <div className="p-4 glass-light rounded-xl text-center">
                        <CheckCircle2 className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                        <p className="text-white font-medium">Request Approved</p>
                        <p className="text-white/60 text-sm">Your subscription will be activated soon</p>
                      </div>
                    )}

                    <Link href="/customer/subscription">
                      <Button variant="secondary" className="w-full">
                        Manage Subscription
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-6"
            >
              {subscription.status === 'active' && daysRemaining !== null && (
                <Card>
                  <CardContent>
                    <div className="text-center py-4">
                      <div className="text-5xl font-bold gradient-text mb-2">{daysRemaining}</div>
                      <p className="text-white/60">Days Remaining</p>
                      {daysRemaining <= 30 && daysRemaining > 0 && (
                        <p className="text-amber-400 text-sm mt-2">⚠️ Expiring soon</p>
                      )}
                      {daysRemaining === 0 && (
                        <p className="text-red-400 text-sm mt-2">⚠️ Expires today</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardContent>
                  <div className="flex items-center gap-3 mb-4">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <span className="text-white font-medium">Account Status</span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-white/60">Subscription</span>
                      <Badge status={subscription.status} />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-white/60">Valid</span>
                      <span className={subscription.is_valid ? 'text-emerald-400' : 'text-red-400'}>
                        {subscription.is_valid ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardContent className="text-center py-12">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-fuchsia-500/20 to-orange-500/20 flex items-center justify-center mx-auto mb-4">
                  <Package className="w-8 h-8 text-fuchsia-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">No Active Subscription</h3>
                <p className="text-white/60 mb-6">
                  Get started by requesting a subscription plan
                </p>
                <Link href="/customer/subscription">
                  <Button>
                    Browse Plans
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </CustomerLayout>
  )
}
