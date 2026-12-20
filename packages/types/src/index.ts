/**
 * @thuli/types — Shared domain types and DTO contracts (zero runtime dependencies).
 * All monetary amounts are strictly integer paise (e.g., 25000 = ₹250).
 */
export type EnvironmentName = 'local' | 'staging' | 'production';
export type Paise = number;

export type PaymentMethod = 'paytm_gateway' | 'direct_upi';

export type PaymentStatus =
  | 'awaiting_payment'
  | 'awaiting_verification'
  | 'paid_verified'
  | 'failed'
  | 'refunded';

export type FulfillmentStatus =
  | 'pending'
  | 'packed'
  | 'dispatched'
  | 'delivered'
  | 'cancelled';

export interface ProductDto {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly subtitle: string;
  readonly volumeMl: number;
  readonly pricePaise: Paise;
  readonly stockCount: number;
  readonly isActive: boolean;
  readonly disclaimer: string;
}

export interface ShippingQuoteRequest {
  readonly productId: string;
  readonly quantity: number;
  readonly pinCode: string;
  readonly state: string;
}

export interface ShippingQuoteResponse {
  readonly serviceable: boolean;
  readonly region: string;
  readonly quantity: number;
  readonly shippingPaise: Paise | null;
  readonly subtotalPaise: Paise;
  readonly totalPaise: Paise | null;
  readonly rateVersion: string;
  readonly expiresAt: string;
  readonly message: string;
}

export interface BundleDto {
  readonly id: string;
  readonly productId: string;
  readonly name: string;
  readonly tamilName: string;
  readonly bottleCount: number;
  readonly volumeMl: number;
  readonly regularPricePaise: Paise;
  readonly sellingPricePaise: Paise;
  readonly effectivePerBottlePaise: Paise;
  readonly badge?: string;
  readonly description: string;
  readonly isPublished: boolean;
  readonly isActive: boolean;
  readonly stockCount: number;
}

export interface OrderLineInput {
  readonly bundleId: string;
  readonly quantity: number;
}

export interface CostingSummaryDto {
  readonly productId: string;
  readonly oilCostPaise: Paise;
  readonly rawMaterialsCostPaise: Paise;
  readonly packagingCostPaise: Paise;
  readonly labourCostPaise: Paise;
  readonly manufacturingTotalPaise: Paise;
  readonly marketingCostPaise: Paise;
  readonly allocatedTotalPaise: Paise;
  readonly gstRateBps: number;
  readonly packEstimates: ReadonlyArray<{
    readonly bundleId: string;
    readonly name: string;
    readonly bottleCount: number;
    readonly sellingPricePaise: Paise;
    readonly exGstRevenuePaise: Paise;
    readonly allocatedCostPaise: Paise;
    readonly estimatedContributionProfitPaise: Paise;
    readonly estimatedContributionMarginPct: number;
  }>;
}

export interface ShippingWeightSlabDto {
  readonly id: string;
  readonly originPin: string;
  readonly maxWeightGrams: number;
  readonly ratePaise: Paise;
  readonly rateVersion: string;
  readonly isActive: boolean;
  readonly note: string;
}

export interface AuditLogEntryDto {
  readonly id: string;
  readonly actorType: string;
  readonly actorId: string | null;
  readonly action: string;
  readonly entityType: string;
  readonly entityId: string;
  readonly metadataJson: string;
  readonly createdAt: string;
}

export interface PaytmInitiateDto {
  readonly orderId: string;
  readonly txnToken: string;
  readonly amountPaise: Paise;
  readonly mode: 'mock' | 'staging' | 'production';
  readonly callbackUrl: string;
}

export interface CreateOrderRequest {
  readonly customerName: string;
  readonly mobile: string;
  readonly email?: string;
  readonly addressLine: string;
  readonly city: string;
  readonly state: 'Tamil Nadu';
  readonly pinCode: string;
  readonly quantity: number;
  readonly bundleId?: string;
  readonly items?: readonly OrderLineInput[];
  readonly paymentMethod: PaymentMethod;
  readonly whatsAppConsent?: boolean;
  readonly utrReference?: string;
  readonly idempotencyKey?: string;
}

export interface OrderSummaryDto {
  readonly orderId: string;
  readonly trackingToken: string;
  readonly customerName: string;
  readonly mobile: string;
  readonly email?: string;
  readonly addressLine: string;
  readonly city: string;
  readonly state: string;
  readonly pinCode: string;
  readonly quantity: number;
  readonly unitPricePaise: Paise;
  readonly subtotalPaise: Paise;
  readonly shippingPaise: Paise;
  readonly totalPaise: Paise;
  readonly paymentMethod: PaymentMethod;
  readonly paymentStatus: PaymentStatus;
  readonly fulfillmentStatus: FulfillmentStatus;
  readonly utrReference?: string;
  readonly invoiceNumber?: string;
  readonly courierName?: string;
  readonly courierTrackingId?: string;
  readonly courierTrackingUrl?: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface PublicTrackingDto {
  readonly orderId: string;
  readonly paymentStatus: PaymentStatus;
  readonly fulfillmentStatus: FulfillmentStatus;
  readonly courierName?: string;
  readonly courierTrackingId?: string;
  readonly courierTrackingUrl?: string;
  readonly updatedAt: string;
}

export interface AdminUserDto {
  readonly id: string;
  readonly email: string;
  readonly name: string;
  readonly role: 'owner' | 'operator';
}

export interface AdminSessionDto {
  readonly authenticated: boolean;
  readonly user: AdminUserDto | null;
  readonly csrfToken: string | null;
}

export interface ApiErrorEnvelope {
  readonly error: {
    readonly code: string;
    readonly message: string;
    readonly details?: unknown;
  };
}
