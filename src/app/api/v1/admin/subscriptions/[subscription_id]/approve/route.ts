import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { errorResponse, notFoundResponse } from '@/lib/api-response'
import { calculateExpiryDate } from '@/lib/utils'

type RouteParams = { params: Promise<{ subscription_id: string }> }

export async function POST(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { subscription_id } = await params
    const subscriptionId = parseInt(subscription_id)
    
    if (isNaN(subscriptionId)) {
      return errorResponse('Invalid subscription ID')
    }
    
    const subscription = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: {
        pack: true,
        customer: true,
      },
    })
    
    if (!subscription) {
      return notFoundResponse('Subscription not found')
    }
    
    if (subscription.status !== 'requested') {
      return errorResponse(
        `Cannot approve subscription with status '${subscription.status}'`,
        400
      )
    }
    
    // Check if customer already has an active subscription
    const activeSubscription = await prisma.subscription.findFirst({
      where: {
        customerId: subscription.customerId,
        status: 'active',
        id: { not: subscriptionId },
      },
    })
    
    const now = new Date()
    
    if (activeSubscription) {
      // Just approve, don't activate yet
      await prisma.subscription.update({
        where: { id: subscriptionId },
        data: {
          status: 'approved',
          approvedAt: now,
        },
      })
      
      return Response.json({
        success: true,
        message: 'Subscription approved. Will activate after current subscription expires.',
      })
    }
    
    // No active subscription, activate immediately
    const expiresAt = calculateExpiryDate(subscription.pack.validityMonths)
    
    await prisma.subscription.update({
      where: { id: subscriptionId },
      data: {
        status: 'active',
        approvedAt: now,
        assignedAt: now,
        expiresAt,
      },
    })
    
    return Response.json({
      success: true,
      message: 'Subscription approved and activated successfully',
    })
  } catch (error) {
    console.error('Approve subscription error:', error)
    return errorResponse('Internal server error', 500)
  }
}
