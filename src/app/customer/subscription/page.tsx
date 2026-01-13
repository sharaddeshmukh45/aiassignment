'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  CreditCard,
  Package,
  Check,
  X,
  AlertTriangle,
} from 'lucide-react'
import CustomerLayout from '@/components/layouts/CustomerLayout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { formatDate, formatCurrency } from '@/lib/utils'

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

interface Pack {
  id: number
  name: string
  description: string
  sku: string
  price: number
  validity_months: number
}

export default function CustomerSubscriptionPage() {
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [packs, setPacks] = useState<Pack[]>([])
  const [loading, setLoading] = useState(true)
  const [requestModalOpen, setRequestModalOpen] = useState(false)
  const [deactivateModalOpen, setDeactivateModalOpen] = useState(false)
  const [selectedPack, setSelectedPack] = useState<Pack | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('customer-token')
      
      // Fetch current subscription
      const subRes = await fetch('/api/v1/customer/subscription', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const subData = await subRes.json()
      if (subData.success) {
        setSubscription(subData.subscription)
      }

      // Fetch available packs
      const packsRes = await fetch('/api/v1/packs?limit=100', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const packsData = await packsRes.json()
      if (packsData.success) {
        setPacks(packsData.packs)
      }
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRequestSubscription = async () => {
    if (!selectedPack) return
    setActionLoading(true)

    try {
      const token = localStorage.getItem('customer-token')
      const res = await fetch('/api/v1/customer/subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ sku: selectedPack.sku }),
      })

      if (res.ok) {
        setRequestModalOpen(false)
        fetchData()
      }
    } catch (error) {
      console.error('Failed to request subscription:', error)
    } finally {
      setActionLoading(false)
    }
  }

  const handleDeactivate = async () => {
    setActionLoading(true)

    try {
      const token = localStorage.getItem('customer-token')
      const res = await fetch('/api/v1/customer/subscription', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })

      if (res.ok) {
        setDeactivateModalOpen(false)
        fetchData()
      }
    } catch (error) {
      console.error('Failed to deactivate subscription:', error)
    } finally {
      setActionLoading(false)
    }
  }

  const hasActiveOrPending = subscription && 
    ['active', 'approved', 'requested'].includes(subscription.status)

  return (
    <CustomerLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">My Subscription</h1>
          <p className="text-white/60">Manage your subscription plan</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="spinner" />
          </div>
        ) : (
          <>
            {/* Current Subscription */}
            {subscription && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-500/20 to-orange-500/20 flex items-center justify-center">
                          <CreditCard className="w-5 h-5 text-fuchsia-400" />
                        </div>
                        <CardTitle>Current Plan</CardTitle>
                      </div>
                      <Badge status={subscription.status} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                          <Package className="w-7 h-7 text-white" />
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold text-white">{subscription.pack.name}</h3>
                          <p className="text-white/40 text-sm">{subscription.pack.sku}</p>
                        </div>
                      </div>
                      <div className="flex flex-col md:items-end gap-2">
                        <div className="text-2xl font-bold gradient-text">
                          {formatCurrency(subscription.pack.price)}
                          <span className="text-white/40 text-sm font-normal">
                            / {subscription.pack.validity_months} month{subscription.pack.validity_months > 1 ? 's' : ''}
                          </span>
                        </div>
                        {subscription.expires_at && (
                          <p className="text-white/60 text-sm">
                            Expires: {formatDate(subscription.expires_at)}
                          </p>
                        )}
                      </div>
                    </div>

                    {subscription.status === 'active' && (
                      <div className="mt-6 pt-6 border-t border-white/10">
                        <Button
                          variant="danger"
                          onClick={() => setDeactivateModalOpen(true)}
                        >
                          <X className="w-4 h-4" />
                          Deactivate Subscription
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Available Plans */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <h2 className="text-xl font-semibold text-white mb-4">
                {hasActiveOrPending ? 'Other Plans' : 'Available Plans'}
              </h2>
              
              {packs.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {packs.map((pack, i) => {
                    const isCurrentPack = subscription?.pack.sku === pack.sku
                    return (
                      <motion.div
                        key={pack.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 + i * 0.05 }}
                      >
                        <Card className={`h-full ${isCurrentPack ? 'ring-2 ring-fuchsia-500' : ''}`}>
                          <CardContent>
                            {isCurrentPack && (
                              <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-fuchsia-500/20 text-fuchsia-300 text-xs font-medium mb-4">
                                <Check className="w-3 h-3" />
                                Current Plan
                              </div>
                            )}
                            <div className="flex items-start justify-between mb-4">
                              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 flex items-center justify-center">
                                <Package className="w-6 h-6 text-violet-400" />
                              </div>
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-1">{pack.name}</h3>
                            <p className="text-white/60 text-sm mb-4 line-clamp-2">
                              {pack.description || 'No description'}
                            </p>
                            <div className="flex items-baseline gap-1 mb-6">
                              <span className="text-3xl font-bold gradient-text">{formatCurrency(pack.price)}</span>
                              <span className="text-white/40 text-sm">
                                / {pack.validity_months} month{pack.validity_months > 1 ? 's' : ''}
                              </span>
                            </div>
                            {!hasActiveOrPending && !isCurrentPack && (
                              <Button
                                className="w-full"
                                onClick={() => {
                                  setSelectedPack(pack)
                                  setRequestModalOpen(true)
                                }}
                              >
                                Request Plan
                              </Button>
                            )}
                            {hasActiveOrPending && !isCurrentPack && (
                              <Button variant="secondary" className="w-full" disabled>
                                {subscription?.status === 'active' ? 'Already Subscribed' : 'Request Pending'}
                              </Button>
                            )}
                          </CardContent>
                        </Card>
                      </motion.div>
                    )
                  })}
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <p className="text-white/40">No subscription plans available</p>
                  </CardContent>
                </Card>
              )}
            </motion.div>
          </>
        )}
      </div>

      {/* Request Subscription Modal */}
      <Modal
        isOpen={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        title="Request Subscription"
      >
        {selectedPack && (
          <div className="space-y-6">
            <div className="p-4 glass-light rounded-xl">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{selectedPack.name}</h3>
                  <p className="text-white/60 text-sm">
                    {formatCurrency(selectedPack.price)} / {selectedPack.validity_months} month{selectedPack.validity_months > 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            </div>

            <p className="text-white/60 text-sm">
              Your subscription request will be reviewed by an admin. 
              Once approved, your subscription will be activated.
            </p>

            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setRequestModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleRequestSubscription} loading={actionLoading}>
                Submit Request
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Deactivate Confirmation Modal */}
      <Modal
        isOpen={deactivateModalOpen}
        onClose={() => setDeactivateModalOpen(false)}
        title="Deactivate Subscription"
      >
        <div className="space-y-6">
          <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30">
            <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0" />
            <p className="text-white/80 text-sm">
              Are you sure you want to deactivate your subscription? 
              You will lose access to all features immediately.
            </p>
          </div>

          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setDeactivateModalOpen(false)}>
              Keep Subscription
            </Button>
            <Button variant="danger" onClick={handleDeactivate} loading={actionLoading}>
              Deactivate
            </Button>
          </div>
        </div>
      </Modal>
    </CustomerLayout>
  )
}
