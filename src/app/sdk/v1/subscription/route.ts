import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { sdkSubscriptionRequestSchema } from '@/lib/validation'
import { errorResponse, notFoundResponse, unauthorizedResponse } from '@/lib/api-response'
import { isSubscriptionValid } from '@/lib/utils'

async function getCustomerFromApiKey(apiKey: string) {
  const user = await prisma.user.findUnique({
    where: { apiKey },
    include: {
      customer: true,
    },
  })
  
  if (!user || !user.customer || user.customer.deletedAt) {
    return null
  }
  
  return user.customer
}

export async function GET(request: NextRequest) {
  try {
    const apiKey = request.headers.get('x-sdk-api-key')
    
    if (!apiKey) {
      return unauthorizedResponse('API key required')
    }
    
    const customer = await getCustomerFromApiKey(apiKey)
    
    if (!customer) {
      return unauthorizedResponse('Invalid API key')
    }
    
    const subscription = await prisma.subscription.findFirst({
      where: {
        customerId: customer.id,
        status: { in: ['active', 'approved', 'requested'] },
      },
      include: {
        pack: true,
      },
      orderBy: { createdAt: 'desc' },
    })
    
    if (!subscription) {
      return notFoundResponse('No active subscription found')
    }
    
    return Response.json({
      success: true,
      subscription: {
        id: subscription.id,
        pack_name: subscription.pack.name,
        pack_sku: subscription.pack.sku,
        price: subscription.pack.price,
        status: subscription.status,
        assigned_at: subscription.assignedAt?.toISOString(),
        expires_at: subscription.expiresAt?.toISOString(),
        is_valid: subscription.status === 'active' && isSubscriptionValid(subscription.expiresAt),
      },
    })
  } catch (error) {
    console.error('SDK get subscription error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = request.headers.get('x-sdk-api-key')
    
    if (!apiKey) {
      return unauthorizedResponse('API key required')
    }
    
    const customer = await getCustomerFromApiKey(apiKey)
    
    if (!customer) {
      return unauthorizedResponse('Invalid API key')
    }
    
    const body = await request.json()
    
    const validation = sdkSubscriptionRequestSchema.safeParse(body)
    if (!validation.success) {
      return errorResponse(validation.error.errors[0].message)
    }
    
    const { pack_sku } = validation.data
    
    // Check if pack exists
    const pack = await prisma.subscriptionPack.findFirst({
      where: {
        sku: pack_sku,
        deletedAt: null,
      },
    })
    
    if (!pack) {
      return notFoundResponse('Subscription pack not found')
    }
    
    // Check for existing active/pending subscription
    const existingSubscription = await prisma.subscription.findFirst({
      where: {
        customerId: customer.id,
        status: { in: ['active', 'approved', 'requested'] },
      },
    })
    
    if (existingSubscription) {
      return errorResponse(
        'You already have an active or pending subscription',
        400
      )
    }
    
    const subscription = await prisma.subscription.create({
      data: {
        customerId: customer.id,
        packId: pack.id,
        status: 'requested',
      },
    })
    
    return Response.json(
      {
        success: true,
        message: 'Subscription request submitted successfully',
        subscription: {
          id: subscription.id,
          status: subscription.status,
          requested_at: subscription.requestedAt.toISOString(),
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('SDK request subscription error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const apiKey = request.headers.get('x-sdk-api-key')
    
    if (!apiKey) {
      return unauthorizedResponse('API key required')
    }
    
    const customer = await getCustomerFromApiKey(apiKey)
    
    if (!customer) {
      return unauthorizedResponse('Invalid API key')
    }
    
    const subscription = await prisma.subscription.findFirst({
      where: {
        customerId: customer.id,
        status: 'active',
      },
    })
    
    if (!subscription) {
      return notFoundResponse('No active subscription found')
    }
    
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: {
        status: 'inactive',
        deactivatedAt: new Date(),
      },
    })
    
    return Response.json({
      success: true,
      message: 'Subscription deactivated successfully',
      deactivated_at: new Date().toISOString(),
    })
  } catch (error) {
    console.error('SDK deactivate subscription error:', error)
    return errorResponse('Internal server error', 500)
  }
}
