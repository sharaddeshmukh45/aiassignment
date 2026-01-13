import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { verifyPassword, createToken } from '@/lib/auth'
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
    })
    
    if (!user || user.role !== 'admin') {
      return unauthorizedResponse('Invalid credentials')
    }
    
    const isValid = await verifyPassword(password, user.passwordHash)
    if (!isValid) {
      return unauthorizedResponse('Invalid credentials')
    }
    
    const token = await createToken({
      userId: user.id,
      email: user.email,
      role: 'admin',
    })
    
    return Response.json({
      success: true,
      token,
      email: user.email,
      expires_in: parseInt(process.env.JWT_EXPIRATION || '3600'),
    })
  } catch (error) {
    console.error('Admin login error:', error)
    return errorResponse('Internal server error', 500)
  }
}
