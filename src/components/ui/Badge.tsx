'use client'

import { cn } from '@/lib/utils'

interface BadgeProps {
  status: 'active' | 'approved' | 'requested' | 'inactive' | 'expired'
  children?: React.ReactNode
}

const statusClasses = {
  active: 'status-active',
  approved: 'status-approved',
  requested: 'status-requested',
  inactive: 'status-inactive',
  expired: 'status-expired',
}

const statusLabels = {
  active: 'Active',
  approved: 'Approved',
  requested: 'Requested',
  inactive: 'Inactive',
  expired: 'Expired',
}

export function Badge({ status, children }: BadgeProps) {
  return (
    <span className={cn('status-badge', statusClasses[status])}>
      {children || statusLabels[status]}
    </span>
  )
}
