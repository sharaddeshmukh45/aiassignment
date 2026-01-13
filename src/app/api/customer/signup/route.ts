import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { hashPassword, createToken } from '@/lib/auth'
import { signupSchema } from '@/lib/validation'
import { errorResponse } from '@/lib/api-response'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const validation = signupSchema.safeParse(body)
    if (!validation.success) {
      return errorResponse(validation.error.errors[0].message)
    }
    
    const { name, email, password, phone } = validation.data
    
    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })
    
    if (existingUser) {
      return errorResponse('Email already registered', 400)
    }
    
    const passwordHash = await hashPassword(password)
    
    // Create user and customer in a transaction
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
    
    const token = await createToken({
      userId: user.id,
      email: user.email,
      role: 'customer',
      customerId: user.customer!.id,
    })
    
    return Response.json(
      {
        success: true,
        message: 'Account created successfully',
        token,
        name: user.customer!.name,
        phone: user.customer!.phone,
        expires_in: parseInt(process.env.JWT_EXPIRATION || '3600'),
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Customer signup error:', error)
    return errorResponse('Internal server error', 500)
  }
}
