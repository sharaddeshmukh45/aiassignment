import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { historyListSchema } from '@/lib/validation'
import { errorResponse, unauthorizedResponse } from '@/lib/api-response'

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
    
    const { searchParams } = new URL(request.url)
    
    const validation = historyListSchema.safeParse({
      page: searchParams.get('page') || 1,
      limit: searchParams.get('limit') || 10,
      sort: searchParams.get('sort') || 'desc',
    })
    
    if (!validation.success) {
      return errorResponse(validation.error.errors[0].message)
    }
    
    const { page, limit, sort } = validation.data
    
    const where = {
      customerId: customer.id,
    }
    
    const [subscriptions, total] = await Promise.all([
      prisma.subscription.findMany({
        where,
        include: {
          pack: true,
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: sort },
      }),
      prisma.subscription.count({ where }),
    ])
    
    const history = subscriptions.map(s => ({
      id: s.id,
      pack_name: s.pack.name,
      status: s.status,
      assigned_at: s.assignedAt?.toISOString(),
      expires_at: s.expiresAt?.toISOString(),
    }))
    
    return Response.json({
      success: true,
      history,
      pagination: {
        page,
        limit,
        total,
      },
    })
  } catch (error) {
    console.error('SDK get subscription history error:', error)
    return errorResponse('Internal server error', 500)
  }
}
