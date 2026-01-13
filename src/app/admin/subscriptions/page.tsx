'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { FileText, Check, X, Filter } from 'lucide-react'
import AdminLayout from '@/components/layouts/AdminLayout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableRow, TableCell } from '@/components/ui/Table'
import { formatDate, formatCurrency } from '@/lib/utils'

interface Subscription {
  id: number
  customer_id: number
  customer_name: string
  customer_email: string
  pack_name: string
  pack_sku: string
  price: number
  status: 'requested' | 'approved' | 'active' | 'inactive' | 'expired'
  requested_at: string
  approved_at: string | null
  assigned_at: string | null
  expires_at: string | null
}

const statusFilters = [
  { value: '', label: 'All' },
  { value: 'requested', label: 'Requested' },
  { value: 'approved', label: 'Approved' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'expired', label: 'Expired' },
]

export default function AdminSubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const fetchSubscriptions = useCallback(async () => {
    try {
      const token = localStorage.getItem('admin-token')
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(status && { status }),
      })
      const res = await fetch(`/api/v1/admin/subscriptions?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) {
        setSubscriptions(data.subscriptions)
        setTotal(data.pagination.total)
      }
    } catch (error) {
      console.error('Failed to fetch subscriptions:', error)
    } finally {
      setLoading(false)
    }
  }, [page, status])

  useEffect(() => {
    fetchSubscriptions()
  }, [fetchSubscriptions])

  const handleApprove = async (id: number) => {
    try {
      const token = localStorage.getItem('admin-token')
      const res = await fetch(`/api/v1/admin/subscriptions/${id}/approve`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        fetchSubscriptions()
      }
    } catch (error) {
      console.error('Failed to approve subscription:', error)
    }
  }

  const handleUnassign = async (customerId: number, subscriptionId: number) => {
    if (!confirm('Are you sure you want to unassign this subscription?')) return

    try {
      const token = localStorage.getItem('admin-token')
      const res = await fetch(
        `/api/v1/admin/customers/${customerId}/subscription/${subscriptionId}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      )
      if (res.ok) {
        fetchSubscriptions()
      }
    } catch (error) {
      console.error('Failed to unassign subscription:', error)
    }
  }

  const totalPages = Math.ceil(total / 10)

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Subscriptions</h1>
          <p className="text-white/60">View and manage all subscription assignments</p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          {statusFilters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => {
                setStatus(filter.value)
                setPage(1)
              }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                status === filter.value
                  ? 'bg-violet-500 text-white'
                  : 'glass-light text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-violet-400" />
                </div>
                <CardTitle>Subscriptions ({total})</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <div className="spinner" />
                </div>
              ) : subscriptions.length > 0 ? (
                <>
                  <Table headers={['Customer', 'Pack', 'Status', 'Dates', 'Actions']}>
                    {subscriptions.map((sub) => (
                      <TableRow key={sub.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-white">{sub.customer_name}</p>
                            <p className="text-white/40 text-xs">{sub.customer_email}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="text-white">{sub.pack_name}</p>
                            <p className="text-violet-400 text-xs">{formatCurrency(sub.price)}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge status={sub.status} />
                        </TableCell>
                        <TableCell>
                          <div className="text-xs space-y-1">
                            <p>
                              <span className="text-white/40">Requested:</span>{' '}
                              {formatDate(sub.requested_at)}
                            </p>
                            {sub.expires_at && (
                              <p>
                                <span className="text-white/40">Expires:</span>{' '}
                                {formatDate(sub.expires_at)}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {sub.status === 'requested' && (
                              <Button
                                size="sm"
                                onClick={() => handleApprove(sub.id)}
                                className="px-3"
                              >
                                <Check className="w-4 h-4" />
                                Approve
                              </Button>
                            )}
                            {(sub.status === 'active' || sub.status === 'approved') && (
                              <Button
                                size="sm"
                                variant="danger"
                                onClick={() => handleUnassign(sub.customer_id, sub.id)}
                                className="px-3"
                              >
                                <X className="w-4 h-4" />
                                Unassign
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </Table>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-6">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                      >
                        Previous
                      </Button>
                      <span className="text-white/60 text-sm px-4">
                        Page {page} of {totalPages}
                      </span>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                      >
                        Next
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-white/40 text-center py-12">No subscriptions found</p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </AdminLayout>
  )
}
