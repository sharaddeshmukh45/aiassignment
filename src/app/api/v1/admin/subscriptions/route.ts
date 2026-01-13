import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { subscriptionListSchema } from '@/lib/validation'
import { errorResponse } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    const validation = subscriptionListSchema.safeParse({
      page: searchParams.get('page') || 1,
      limit: searchParams.get('limit') || 10,
      status: searchParams.get('status') || undefined,
    })
    
    if (!validation.success) {
      return errorResponse(validation.error.errors[0].message)
    }
    
    const { page, limit, status } = validation.data
    
    const where = {
      ...(status && { status }),
    }
    
    const [subscriptions, total] = await Promise.all([
      prisma.subscription.findMany({
        where,
        include: {
          customer: {
            include: {
              user: {
                select: { email: true },
              },
            },
          },
          pack: true,
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.subscription.count({ where }),
    ])
    
    const formattedSubscriptions = subscriptions.map(s => ({
      id: s.id,
      customer_id: s.customerId,
      customer_name: s.customer.name,
      customer_email: s.customer.user.email,
      pack_id: s.packId,
      pack_name: s.pack.name,
      pack_sku: s.pack.sku,
      price: s.pack.price,
      validity_months: s.pack.validityMonths,
      status: s.status,
      requested_at: s.requestedAt.toISOString(),
      approved_at: s.approvedAt?.toISOString(),
      assigned_at: s.assignedAt?.toISOString(),
      expires_at: s.expiresAt?.toISOString(),
      deactivated_at: s.deactivatedAt?.toISOString(),
      created_at: s.createdAt.toISOString(),
      updated_at: s.updatedAt.toISOString(),
    }))
    
    return Response.json({
      success: true,
      subscriptions: formattedSubscriptions,
      pagination: {
        page,
        limit,
        total,
      },
    })
  } catch (error) {
    console.error('List subscriptions error:', error)
    return errorResponse('Internal server error', 500)
  }
}
