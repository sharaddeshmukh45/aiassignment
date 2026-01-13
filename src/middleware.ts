import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyToken, extractBearerToken } from '@/lib/auth'

// Routes that don't require authentication
const publicRoutes = [
  '/api/admin/login',
  '/api/customer/login',
  '/api/customer/signup',
  '/sdk/auth/login',
]

// Routes that require admin role
const adminRoutes = [
  '/api/v1/admin',
]

// Routes that require SDK API key
const sdkRoutes = [
  '/sdk/v1',
]

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Skip middleware for non-API routes and public routes
  if (!pathname.startsWith('/api') && !pathname.startsWith('/sdk')) {
    return NextResponse.next()
  }
  
  // Allow public routes
  if (publicRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.next()
  }
  
  // Handle SDK routes - check for API key
  if (sdkRoutes.some(route => pathname.startsWith(route))) {
    const apiKey = request.headers.get('X-API-Key')
    
    if (!apiKey) {
      return NextResponse.json(
        { success: false, message: 'API key required' },
        { status: 401 }
      )
    }
    
    // API key validation will be done in the route handlers
    // since we need database access
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('x-sdk-api-key', apiKey)
    
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })
  }
  
  // Handle JWT protected routes
  const authHeader = request.headers.get('Authorization')
  const token = extractBearerToken(authHeader)
  
  if (!token) {
    return NextResponse.json(
      { success: false, message: 'Authentication required' },
      { status: 401 }
    )
  }
  
  const payload = await verifyToken(token)
  
  if (!payload) {
    return NextResponse.json(
      { success: false, message: 'Invalid or expired token' },
      { status: 401 }
    )
  }
  
  // Check admin routes
  if (adminRoutes.some(route => pathname.startsWith(route))) {
    if (payload.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Admin access required' },
        { status: 403 }
      )
    }
  }
  
  // Add user info to request headers for route handlers
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-user-id', payload.userId.toString())
  requestHeaders.set('x-user-email', payload.email)
  requestHeaders.set('x-user-role', payload.role)
  if (payload.customerId) {
    requestHeaders.set('x-customer-id', payload.customerId.toString())
  }
  
  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })
}

export const config = {
  matcher: [
    '/api/:path*',
    '/sdk/:path*',
  ],
}
