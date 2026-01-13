import { z } from 'zod'

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const signupSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().min(1, 'Phone is required').max(20),
})

// Customer schemas
export const customerCreateSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone is required').max(20),
})

export const customerUpdateSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  phone: z.string().max(20).optional(),
})

// Subscription pack schemas
export const subscriptionPackCreateSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  description: z.string().optional(),
  sku: z.string().min(1, 'SKU is required').max(100),
  price: z.number().positive('Price must be positive'),
  validity_months: z.number().int().min(1).max(12, 'Validity must be between 1 and 12 months'),
})

export const subscriptionPackUpdateSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  sku: z.string().min(1).max(100).optional(),
  price: z.number().positive().optional(),
  validity_months: z.number().int().min(1).max(12).optional(),
})

// Subscription schemas
export const subscriptionRequestSchema = z.object({
  sku: z.string().min(1, 'SKU is required'),
})

export const assignSubscriptionSchema = z.object({
  pack_id: z.number().int().positive('Pack ID is required'),
})

export const sdkSubscriptionRequestSchema = z.object({
  pack_sku: z.string().min(1, 'Pack SKU is required'),
})

// Pagination schemas
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
})

export const subscriptionListSchema = paginationSchema.extend({
  status: z.enum(['requested', 'approved', 'active', 'inactive', 'expired']).optional(),
})

export const historyListSchema = paginationSchema.extend({
  sort: z.enum(['asc', 'desc']).default('desc'),
})

export type LoginInput = z.infer<typeof loginSchema>
export type SignupInput = z.infer<typeof signupSchema>
export type CustomerCreateInput = z.infer<typeof customerCreateSchema>
export type CustomerUpdateInput = z.infer<typeof customerUpdateSchema>
export type SubscriptionPackCreateInput = z.infer<typeof subscriptionPackCreateSchema>
export type SubscriptionPackUpdateInput = z.infer<typeof subscriptionPackUpdateSchema>
export type SubscriptionRequestInput = z.infer<typeof subscriptionRequestSchema>
export type AssignSubscriptionInput = z.infer<typeof assignSubscriptionSchema>
export type SDKSubscriptionRequestInput = z.infer<typeof sdkSubscriptionRequestSchema>
