import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { paginationSchema } from '@/lib/validation'
import { errorResponse } from '@/lib/api-response'

// Public endpoint for viewing available subscription packs
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    const validation = paginationSchema.safeParse({
      page: searchParams.get('page') || 1,
      limit: searchParams.get('limit') || 100,
    })
    
    if (!validation.success) {
      return errorResponse(validation.error.errors[0].message)
    }
    
    const { page, limit } = validation.data
    
    const where = { deletedAt: null }
    
    const [packs, total] = await Promise.all([
      prisma.subscriptionPack.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { price: 'asc' },
      }),
      prisma.subscriptionPack.count({ where }),
    ])
    
    const formattedPacks = packs.map(p => ({
      id: p.id,
      name: p.name,
      description: p.description,
      sku: p.sku,
      price: p.price,
      validity_months: p.validityMonths,
    }))
    
    return Response.json({
      success: true,
      packs: formattedPacks,
      pagination: {
        page,
        limit,
        total,
      },
    })
  } catch (error) {
    console.error('List packs error:', error)
    return errorResponse('Internal server error', 500)
  }
}
