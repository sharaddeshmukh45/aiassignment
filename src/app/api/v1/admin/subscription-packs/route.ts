import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { subscriptionPackCreateSchema, paginationSchema } from '@/lib/validation'
import { errorResponse } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    const validation = paginationSchema.safeParse({
      page: searchParams.get('page') || 1,
      limit: searchParams.get('limit') || 10,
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
        orderBy: { createdAt: 'desc' },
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
      created_at: p.createdAt.toISOString(),
      updated_at: p.updatedAt.toISOString(),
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const validation = subscriptionPackCreateSchema.safeParse(body)
    if (!validation.success) {
      return errorResponse(validation.error.errors[0].message)
    }
    
    const { name, description, sku, price, validity_months } = validation.data
    
    // Check if SKU already exists
    const existingPack = await prisma.subscriptionPack.findUnique({
      where: { sku },
    })
    
    if (existingPack) {
      return errorResponse('SKU already exists', 400)
    }
    
    const pack = await prisma.subscriptionPack.create({
      data: {
        name,
        description,
        sku,
        price,
        validityMonths: validity_months,
      },
    })
    
    return Response.json(
      {
        success: true,
        pack: {
          id: pack.id,
          name: pack.name,
          description: pack.description,
          sku: pack.sku,
          price: pack.price,
          validity_months: pack.validityMonths,
          created_at: pack.createdAt.toISOString(),
          updated_at: pack.updatedAt.toISOString(),
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create pack error:', error)
    return errorResponse('Internal server error', 500)
  }
}
