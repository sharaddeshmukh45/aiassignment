'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { History, ArrowUpDown } from 'lucide-react'
import CustomerLayout from '@/components/layouts/CustomerLayout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Table, TableRow, TableCell } from '@/components/ui/Table'
import { formatDate } from '@/lib/utils'

interface HistoryItem {
  id: number
  pack_name: string
  status: 'requested' | 'approved' | 'active' | 'inactive' | 'expired'
  assigned_at: string | null
  expires_at: string | null
}

export default function CustomerHistoryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [sort, setSort] = useState<'asc' | 'desc'>('desc')

  const fetchHistory = useCallback(async () => {
    try {
      const token = localStorage.getItem('customer-token')
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        sort,
      })
      const res = await fetch(`/api/v1/customer/subscription-history?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) {
        setHistory(data.history)
        setTotal(data.pagination.total)
      }
    } catch (error) {
      console.error('Failed to fetch history:', error)
    } finally {
      setLoading(false)
    }
  }, [page, sort])

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  const toggleSort = () => {
    setSort(s => s === 'desc' ? 'asc' : 'desc')
    setPage(1)
  }

  const totalPages = Math.ceil(total / 10)

  return (
    <CustomerLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Subscription History</h1>
            <p className="text-white/60">View your past and current subscriptions</p>
          </div>
          <Button variant="secondary" onClick={toggleSort}>
            <ArrowUpDown className="w-4 h-4" />
            {sort === 'desc' ? 'Newest First' : 'Oldest First'}
          </Button>
        </div>

        {/* History Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-500/20 to-orange-500/20 flex items-center justify-center">
                  <History className="w-5 h-5 text-fuchsia-400" />
                </div>
                <CardTitle>All Subscriptions ({total})</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <div className="spinner" />
                </div>
              ) : history.length > 0 ? (
                <>
                  <Table headers={['Plan', 'Status', 'Activated', 'Expired/Expires']}>
                    {history.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium text-white">
                          {item.pack_name}
                        </TableCell>
                        <TableCell>
                          <Badge status={item.status} />
                        </TableCell>
                        <TableCell>
                          {item.assigned_at ? formatDate(item.assigned_at) : '-'}
                        </TableCell>
                        <TableCell>
                          {item.expires_at ? formatDate(item.expires_at) : '-'}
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
                <p className="text-white/40 text-center py-12">No subscription history found</p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </CustomerLayout>
  )
}
