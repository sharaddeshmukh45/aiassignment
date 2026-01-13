import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { hashPassword } from '@/lib/auth'
import { customerCreateSchema, paginationSchema } from '@/lib/validation'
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
    const search = searchParams.get('search') || ''
    
    const where = {
      deletedAt: null,
      ...(search && {
        OR: [
          { name: { contains: search } },
          { user: { email: { contains: search } } },
          { phone: { contains: search } },
        ],
      }),
    }
    
    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        include: {
          user: {
            select: { email: true },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.customer.count({ where }),
    ])
    
    const formattedCustomers = customers.map(c => ({
      id: c.id,
      name: c.name,
      email: c.user.email,
      phone: c.phone,
      created_at: c.createdAt.toISOString(),
      updated_at: c.updatedAt.toISOString(),
    }))
    
    return Response.json({
      success: true,
      customers: formattedCustomers,
      pagination: {
        page,
        limit,
        total,
      },
    })
  } catch (error) {
    console.error('List customers error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const validation = customerCreateSchema.safeParse(body)
    if (!validation.success) {
      return errorResponse(validation.error.errors[0].message)
    }
    
    const { name, email, phone } = validation.data
    
    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })
    
    if (existingUser) {
      return errorResponse('Email already registered', 400)
    }
    
    // Create with default password (should be changed by customer)
    const passwordHash = await hashPassword('changeme123')
    
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: 'customer',
        customer: {
          create: {
            name,
            phone,
          },
        },
      },
      include: {
        customer: true,
      },
    })
    
    return Response.json(
      {
        success: true,
        customer: {
          id: user.customer!.id,
          name: user.customer!.name,
          email: user.email,
          phone: user.customer!.phone,
          created_at: user.customer!.createdAt.toISOString(),
          updated_at: user.customer!.updatedAt.toISOString(),
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Create customer error:', error)
    return errorResponse('Internal server error', 500)
  }
}
