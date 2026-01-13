import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { subscriptionPackUpdateSchema } from '@/lib/validation'
import { errorResponse, notFoundResponse } from '@/lib/api-response'

type RouteParams = { params: Promise<{ pack_id: string }> }

export async function PUT(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { pack_id } = await params
    const packId = parseInt(pack_id)
    
    if (isNaN(packId)) {
      return errorResponse('Invalid pack ID')
    }
    
    const body = await request.json()
    
    const validation = subscriptionPackUpdateSchema.safeParse(body)
    if (!validation.success) {
      return errorResponse(validation.error.errors[0].message)
    }
    
    const pack = await prisma.subscriptionPack.findFirst({
      where: {
        id: packId,
        deletedAt: null,
      },
    })
    
    if (!pack) {
      return notFoundResponse('Subscription pack not found')
    }
    
    const { sku, validity_months, ...rest } = validation.data
    
    // Check if new SKU conflicts with existing
    if (sku && sku !== pack.sku) {
      const existingPack = await prisma.subscriptionPack.findUnique({
        where: { sku },
      })
      
      if (existingPack) {
        return errorResponse('SKU already exists', 400)
      }
    }
    
    const updatedPack = await prisma.subscriptionPack.update({
      where: { id: packId },
      data: {
        ...rest,
        ...(sku && { sku }),
        ...(validity_months && { validityMonths: validity_months }),
      },
    })
    
    return Response.json({
      success: true,
      pack: {
        id: updatedPack.id,
        name: updatedPack.name,
        description: updatedPack.description,
        sku: updatedPack.sku,
        price: updatedPack.price,
        validity_months: updatedPack.validityMonths,
        created_at: updatedPack.createdAt.toISOString(),
        updated_at: updatedPack.updatedAt.toISOString(),
      },
    })
  } catch (error) {
    console.error('Update pack error:', error)
    return errorResponse('Internal server error', 500)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { pack_id } = await params
    const packId = parseInt(pack_id)
    
    if (isNaN(packId)) {
      return errorResponse('Invalid pack ID')
    }
    
    const pack = await prisma.subscriptionPack.findFirst({
      where: {
        id: packId,
        deletedAt: null,
      },
    })
    
    if (!pack) {
      return notFoundResponse('Subscription pack not found')
    }
    
    // Soft delete
    await prisma.subscriptionPack.update({
      where: { id: packId },
      data: { deletedAt: new Date() },
    })
    
    return Response.json({
      success: true,
      message: 'Subscription pack deleted successfully',
    })
  } catch (error) {
    console.error('Delete pack error:', error)
    return errorResponse('Internal server error', 500)
  }
}
