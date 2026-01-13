import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { verifyPassword, generateApiKey, createToken } from '@/lib/auth'
import { loginSchema } from '@/lib/validation'
import { errorResponse, unauthorizedResponse } from '@/lib/api-response'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const validation = loginSchema.safeParse(body)
    if (!validation.success) {
      return errorResponse(validation.error.errors[0].message)
    }
    
    const { email, password } = validation.data
    
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        customer: true,
      },
    })
    
    if (!user || user.role !== 'customer' || !user.customer || user.customer.deletedAt) {
      return unauthorizedResponse('Invalid credentials')
    }
    
    const isValid = await verifyPassword(password, user.passwordHash)
    if (!isValid) {
      return unauthorizedResponse('Invalid credentials')
    }
    
    // Generate or return existing API key
    let apiKey = user.apiKey
    if (!apiKey) {
      apiKey = generateApiKey()
      await prisma.user.update({
        where: { id: user.id },
        data: { apiKey },
      })
    }
    
    // Also generate a JWT token as backup
    const token = await createToken({
      userId: user.id,
      email: user.email,
      role: 'customer',
      customerId: user.customer.id,
    })
    
    return Response.json({
      success: true,
      api_key: apiKey,
      token,
      name: user.customer.name,
      phone: user.customer.phone,
      expires_in: parseInt(process.env.JWT_EXPIRATION || '3600'),
    })
  } catch (error) {
    console.error('SDK login error:', error)
    return errorResponse('Internal server error', 500)
  }
}
