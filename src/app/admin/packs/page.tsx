'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Package, Plus, Edit2, Trash2 } from 'lucide-react'
import AdminLayout from '@/components/layouts/AdminLayout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Table, TableRow, TableCell } from '@/components/ui/Table'
import { formatCurrency } from '@/lib/utils'

interface Pack {
  id: number
  name: string
  description: string
  sku: string
  price: number
  validity_months: number
}

export default function AdminPacksPage() {
  const [packs, setPacks] = useState<Pack[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [editPack, setEditPack] = useState<Pack | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    sku: '',
    price: '',
    validity_months: '',
  })
  const [formLoading, setFormLoading] = useState(false)

  const fetchPacks = useCallback(async () => {
    try {
      const token = localStorage.getItem('admin-token')
      const res = await fetch(`/api/v1/admin/subscription-packs?page=${page}&limit=10`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) {
        setPacks(data.packs)
        setTotal(data.pagination.total)
      }
    } catch (error) {
      console.error('Failed to fetch packs:', error)
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => {
    fetchPacks()
  }, [fetchPacks])

  const handleCreate = () => {
    setEditPack(null)
    setFormData({ name: '', description: '', sku: '', price: '', validity_months: '' })
    setModalOpen(true)
  }

  const handleEdit = (pack: Pack) => {
    setEditPack(pack)
    setFormData({
      name: pack.name,
      description: pack.description || '',
      sku: pack.sku,
      price: pack.price.toString(),
      validity_months: pack.validity_months.toString(),
    })
    setModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this subscription pack?')) return

    try {
      const token = localStorage.getItem('admin-token')
      const res = await fetch(`/api/v1/admin/subscription-packs/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        fetchPacks()
      }
    } catch (error) {
      console.error('Failed to delete pack:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormLoading(true)

    try {
      const token = localStorage.getItem('admin-token')
      const url = editPack
        ? `/api/v1/admin/subscription-packs/${editPack.id}`
        : '/api/v1/admin/subscription-packs'
      const method = editPack ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          sku: formData.sku,
          price: parseFloat(formData.price),
          validity_months: parseInt(formData.validity_months),
        }),
      })

      if (res.ok) {
        setModalOpen(false)
        fetchPacks()
      }
    } catch (error) {
      console.error('Failed to save pack:', error)
    } finally {
      setFormLoading(false)
    }
  }

  const totalPages = Math.ceil(total / 10)

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Subscription Packs</h1>
            <p className="text-white/60">Create and manage subscription plans</p>
          </div>
          <Button onClick={handleCreate}>
            <Plus className="w-5 h-5" />
            Add Pack
          </Button>
        </div>

        {/* Packs Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="spinner" />
          </div>
        ) : packs.length > 0 ? (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packs.map((pack, i) => (
                <motion.div
                  key={pack.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="h-full hover:scale-[1.02] transition-transform">
                    <CardContent>
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 flex items-center justify-center">
                          <Package className="w-6 h-6 text-violet-400" />
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleEdit(pack)}
                            className="p-2 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(pack.id)}
                            className="p-2 rounded-lg hover:bg-red-500/10 text-white/60 hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold text-white mb-1">{pack.name}</h3>
                      <p className="text-white/60 text-sm mb-4 line-clamp-2">{pack.description || 'No description'}</p>
                      <div className="flex items-baseline gap-1 mb-4">
                        <span className="text-3xl font-bold gradient-text">{formatCurrency(pack.price)}</span>
                        <span className="text-white/40 text-sm">/ {pack.validity_months} month{pack.validity_months > 1 ? 's' : ''}</span>
                      </div>
                      <div className="pt-4 border-t border-white/10">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-white/60">SKU</span>
                          <code className="text-violet-400 bg-violet-500/10 px-2 py-1 rounded">{pack.sku}</code>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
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
          <Card>
            <CardContent>
              <p className="text-white/40 text-center py-12">No subscription packs found</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editPack ? 'Edit Subscription Pack' : 'Create Subscription Pack'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Premium Plan"
            required
          />
          <div className="space-y-2">
            <label className="block text-sm font-medium text-white/80">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input-field resize-none h-24"
              placeholder="Describe the features included..."
            />
          </div>
          <Input
            label="SKU"
            value={formData.sku}
            onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
            placeholder="e.g. premium-plan"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Price ($)"
              type="number"
              step="0.01"
              min="0"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              required
            />
            <Input
              label="Validity (months)"
              type="number"
              min="1"
              max="12"
              value={formData.validity_months}
              onChange={(e) => setFormData({ ...formData, validity_months: e.target.value })}
              required
            />
          </div>
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={formLoading}>
              {editPack ? 'Save Changes' : 'Create Pack'}
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  )
}
