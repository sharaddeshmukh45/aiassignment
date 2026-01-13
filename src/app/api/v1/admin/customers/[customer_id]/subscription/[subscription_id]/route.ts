import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { errorResponse, notFoundResponse } from '@/lib/api-response'

type RouteParams = { 
  params: Promise<{ 
    customer_id: string
    subscription_id: string 
  }> 
}

export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { customer_id, subscription_id } = await params
    const customerId = parseInt(customer_id)
    const subscriptionId = parseInt(subscription_id)
    
    if (isNaN(customerId) || isNaN(subscriptionId)) {
      return errorResponse('Invalid customer ID or subscription ID')
    }
    
    const subscription = await prisma.subscription.findFirst({
      where: {
        id: subscriptionId,
        customerId,
      },
    })
    
    if (!subscription) {
      return notFoundResponse('Subscription not found')
    }
    
    if (subscription.status === 'inactive' || subscription.status === 'expired') {
      return errorResponse('Subscription is already inactive or expired', 400)
    }
    
    // Unassign (deactivate) the subscription
    await prisma.subscription.update({
      where: { id: subscriptionId },
      data: {
        status: 'inactive',
        deactivatedAt: new Date(),
      },
    })
    
    return Response.json({
      success: true,
      message: 'Subscription unassigned successfully',
    })
  } catch (error) {
    console.error('Unassign subscription error:', error)
    return errorResponse('Internal server error', 500)
  }
}
