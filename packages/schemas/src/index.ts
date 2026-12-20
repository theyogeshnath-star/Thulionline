/**
 * @thuli/schemas — Shared Zod validation schemas & API error contracts.
 */
import { z } from 'zod';

export const tamilNaduPinSchema = z
  .string()
  .trim()
  .regex(/^6[0-4]\d{4}$/, 'Enter a valid 6-digit Tamil Nadu PIN code (600001–649999).');

export const indianMobileSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.');

export const orderLineInputSchema = z.object({
  bundleId: z.string().trim().min(1).max(64),
  quantity: z.number().int().min(1).max(20),
});

export const shippingQuoteSchema = z.object({
  productId: z.string().trim().min(1).max(64).default('prod_authentic_aroma_100ml'),
  quantity: z.number().int().min(1).max(20),
  bundleId: z.string().trim().min(1).max(64).optional(),
  items: z.array(orderLineInputSchema).min(1).max(10).optional(),
  pinCode: tamilNaduPinSchema,
  state: z.string().trim().min(2).max(60).default('Tamil Nadu'),
});

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, 'Name is required (min 2 characters).').max(80),
  mobile: indianMobileSchema,
  email: z
    .string()
    .trim()
    .email('Enter a valid email address.')
    .optional()
    .or(z.literal('')),
  addressLine: z.string().trim().min(8, 'Enter full house/street delivery address.').max(250),
  city: z.string().trim().min(2, 'City / Town is required.').max(60),
  state: z.literal('Tamil Nadu'),
  pinCode: tamilNaduPinSchema,
  quantity: z.number().int().min(1).max(20),
  bundleId: z.string().trim().min(1).max(64).optional(),
  items: z.array(orderLineInputSchema).min(1).max(10).optional(),
  paymentMethod: z.enum(['paytm_gateway', 'direct_upi']),
  whatsAppConsent: z.boolean().optional(),
  utrReference: z.string().trim().max(40).optional(),
  idempotencyKey: z.string().trim().min(8).max(80).optional(),
});

export const verifyUpiSchema = z.object({
  utrReference: z.string().trim().min(6, 'Enter bank UTR / reference (min 6 chars).').max(48),
  amountConfirmedPaise: z.number().int().positive(),
});

export const dispatchOrderSchema = z.object({
  courierName: z.string().trim().min(2, 'Courier name is required.').max(60),
  courierTrackingId: z.string().trim().min(4, 'Tracking ID is required.').max(64),
  courierTrackingUrl: z.string().trim().url().optional().or(z.literal('')),
});

export const stockAdjustmentSchema = z.object({
  productId: z.string().trim().min(1),
  delta: z.number().int().refine((n) => n !== 0, 'Delta cannot be zero.'),
  reason: z.string().trim().min(3).max(120),
});

export const simulatePaymentSchema = z.object({
  outcome: z.enum(['paid_verified', 'failed']),
});

export const updateBundleSchema = z.object({
  sellingPricePaise: z.number().int().positive().optional(),
  regularPricePaise: z.number().int().positive().optional(),
  isActive: z.boolean().optional(),
  isPublished: z.boolean().optional(),
});

export const cancelOrderSchema = z.object({
  reason: z.string().trim().min(3).max(160),
});

export type CreateOrderSchemaInput = z.infer<typeof createOrderSchema>;
export type ShippingQuoteSchemaInput = z.infer<typeof shippingQuoteSchema>;
