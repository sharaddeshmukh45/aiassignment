import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { errorResponse } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    // Get total customers (non-deleted)
    const totalCustomers = await prisma.customer.count({
      where: { deletedAt: null },
    })
    
    // Get active subscriptions
    const activeSubscriptions = await prisma.subscription.count({
      where: { status: 'active' },
    })
    
    // Get pending requests
    const pendingRequests = await prisma.subscription.count({
      where: { status: 'requested' },
    })
    
    // Calculate total revenue from active/expired subscriptions
    const subscriptionsWithPacks = await prisma.subscription.findMany({
      where: {
        status: { in: ['active', 'expired', 'inactive'] },
      },
      include: {
        pack: true,
      },
    })
    
    const totalRevenue = subscriptionsWithPacks.reduce(
      (sum, sub) => sum + sub.pack.price,
      0
    )
    
    // Get recent activities
    const recentSubscriptions = await prisma.subscription.findMany({
      take: 10,
      orderBy: { updatedAt: 'desc' },
      include: {
        customer: true,
        pack: true,
      },
    })
    
    const recentActivities = recentSubscriptions.map(sub => ({
      type: sub.status === 'approved' 
        ? 'subscription_approved' 
        : sub.status === 'active' 
          ? 'subscription_activated'
          : sub.status === 'requested'
            ? 'subscription_requested'
            : `subscription_${sub.status}`,
      customer: sub.customer.name,
      pack: sub.pack.name,
      timestamp: sub.updatedAt.toISOString(),
    }))
    
    return Response.json({
      success: true,
      data: {
        total_customers: totalCustomers,
        active_subscriptions: activeSubscriptions,
        pending_requests: pendingRequests,
        total_revenue: Math.round(totalRevenue * 100) / 100,
        recent_activities: recentActivities,
      },
    })
  } catch (error) {
    console.error('Dashboard error:', error)
    return errorResponse('Internal server error', 500)
  }
}
