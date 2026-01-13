import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { assignSubscriptionSchema } from '@/lib/validation'
import { errorResponse, notFoundResponse } from '@/lib/api-response'
import { calculateExpiryDate } from '@/lib/utils'

type RouteParams = { params: Promise<{ customer_id: string }> }

export async function POST(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { customer_id } = await params
    const customerId = parseInt(customer_id)
    
    if (isNaN(customerId)) {
      return errorResponse('Invalid customer ID')
    }
    
    const body = await request.json()
    
    const validation = assignSubscriptionSchema.safeParse(body)
    if (!validation.success) {
      return errorResponse(validation.error.errors[0].message)
    }
    
    const { pack_id } = validation.data
    
    // Check customer exists
    const customer = await prisma.customer.findFirst({
      where: {
        id: customerId,
        deletedAt: null,
      },
    })
    
    if (!customer) {
      return notFoundResponse('Customer not found')
    }
    
    // Check pack exists
    const pack = await prisma.subscriptionPack.findFirst({
      where: {
        id: pack_id,
        deletedAt: null,
      },
    })
    
    if (!pack) {
      return notFoundResponse('Subscription pack not found')
    }
    
    // Check for existing active subscription
    const activeSubscription = await prisma.subscription.findFirst({
      where: {
        customerId,
        status: 'active',
      },
    })
    
    if (activeSubscription) {
      return errorResponse('Customer already has an active subscription', 400)
    }
    
    const now = new Date()
    const expiresAt = calculateExpiryDate(pack.validityMonths)
    
    // Create subscription directly as active (admin bypass)
    const subscription = await prisma.subscription.create({
      data: {
        customerId,
        packId: pack_id,
        status: 'active',
        requestedAt: now,
        approvedAt: now,
        assignedAt: now,
        expiresAt,
      },
    })
    
    return Response.json({
      success: true,
      message: 'Subscription assigned successfully',
      subscription: {
        id: subscription.id,
        status: subscription.status,
        assigned_at: subscription.assignedAt?.toISOString(),
        expires_at: subscription.expiresAt?.toISOString(),
      },
    })
  } catch (error) {
    console.error('Assign subscription error:', error)
    return errorResponse('Internal server error', 500)
  }
}
