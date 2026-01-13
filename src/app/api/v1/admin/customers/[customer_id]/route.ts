import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { customerUpdateSchema } from '@/lib/validation'
import { errorResponse, notFoundResponse } from '@/lib/api-response'

type RouteParams = { params: Promise<{ customer_id: string }> }

export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { customer_id } = await params
    const customerId = parseInt(customer_id)
    
    if (isNaN(customerId)) {
      return errorResponse('Invalid customer ID')
    }
    
    const customer = await prisma.customer.findFirst({
      where: {
        id: customerId,
        deletedAt: null,
      },
      include: {
        user: {
          select: { email: true },
        },
      },
    })
    
    if (!customer) {
      return notFoundResponse('Customer not found')
    }
    
    return Response.json({
      success: true,
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.user.email,
        phone: customer.phone,
        created_at: customer.createdAt.toISOString(),
        updated_at: customer.updatedAt.toISOString(),
      },
    })
  } catch (error) {
    console.error('Get customer error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function PUT(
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
    
    const validation = customerUpdateSchema.safeParse(body)
    if (!validation.success) {
      return errorResponse(validation.error.errors[0].message)
    }
    
    const customer = await prisma.customer.findFirst({
      where: {
        id: customerId,
        deletedAt: null,
      },
    })
    
    if (!customer) {
      return notFoundResponse('Customer not found')
    }
    
    const updatedCustomer = await prisma.customer.update({
      where: { id: customerId },
      data: validation.data,
      include: {
        user: {
          select: { email: true },
        },
      },
    })
    
    return Response.json({
      success: true,
      customer: {
        id: updatedCustomer.id,
        name: updatedCustomer.name,
        email: updatedCustomer.user.email,
        phone: updatedCustomer.phone,
        created_at: updatedCustomer.createdAt.toISOString(),
        updated_at: updatedCustomer.updatedAt.toISOString(),
      },
    })
  } catch (error) {
    console.error('Update customer error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { customer_id } = await params
    const customerId = parseInt(customer_id)
    
    if (isNaN(customerId)) {
      return errorResponse('Invalid customer ID')
    }
    
    const customer = await prisma.customer.findFirst({
      where: {
        id: customerId,
        deletedAt: null,
      },
    })
    
    if (!customer) {
      return notFoundResponse('Customer not found')
    }
    
    // Soft delete
    await prisma.customer.update({
      where: { id: customerId },
      data: { deletedAt: new Date() },
    })
    
    return Response.json({
      success: true,
      message: 'Customer deleted successfully',
    })
  } catch (error) {
    console.error('Delete customer error:', error)
    return errorResponse('Internal server error', 500)
  }
}
