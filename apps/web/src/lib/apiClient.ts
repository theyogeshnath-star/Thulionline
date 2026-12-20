import type {
  AdminSessionDto,
  ApiErrorEnvelope,
  AuditLogEntryDto,
  BundleDto,
  CostingSummaryDto,
  CreateOrderRequest,
  OrderSummaryDto,
  PaytmInitiateDto,
  ProductDto,
  PublicTrackingDto,
  ShippingQuoteRequest,
  ShippingQuoteResponse,
  ShippingWeightSlabDto,
} from '@thuli/types';

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    credentials: 'include',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  const data = (await response.json().catch(() => null)) as T | ApiErrorEnvelope | null;

  if (!response.ok) {
    const errEnv = data as ApiErrorEnvelope | null;
    throw new ApiClientError(
      response.status,
      errEnv?.error?.code ?? 'API_ERROR',
      errEnv?.error?.message ?? `Request failed with status ${response.status}`,
    );
  }

  return data as T;
}

export async function fetchProductsApi(): Promise<ProductDto[]> {
  const res = await requestJson<{ products: ProductDto[] }>('/api/v1/products');
  return res.products;
}

export async function fetchBundlesApi(): Promise<BundleDto[]> {
  const res = await requestJson<{ bundles: BundleDto[] }>('/api/v1/bundles');
  return res.bundles;
}

export async function fetchShippingQuoteApi(
  input: ShippingQuoteRequest & { bundleId?: string },
): Promise<ShippingQuoteResponse> {
  return requestJson<ShippingQuoteResponse>('/api/v1/shipping/quote', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function initiatePaytmApi(orderId: string): Promise<PaytmInitiateDto> {
  return requestJson<PaytmInitiateDto>('/api/v1/payments/paytm/initiate', {
    method: 'POST',
    body: JSON.stringify({ orderId }),
  });
}

export async function createOrderApi(
  input: CreateOrderRequest,
): Promise<OrderSummaryDto> {
  return requestJson<OrderSummaryDto>('/api/v1/orders', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function simulatePaymentApi(
  orderId: string,
  outcome: 'paid_verified' | 'failed',
): Promise<OrderSummaryDto> {
  return requestJson<OrderSummaryDto>(
    `/api/v1/orders/${encodeURIComponent(orderId)}/simulate-payment`,
    {
      method: 'POST',
      body: JSON.stringify({ outcome }),
    },
  );
}

export async function trackOrderApi(token: string): Promise<PublicTrackingDto> {
  return requestJson<PublicTrackingDto>(
    `/api/v1/orders/track/${encodeURIComponent(token)}`,
  );
}

export async function fetchAdminSessionApi(): Promise<AdminSessionDto> {
  return requestJson<AdminSessionDto>('/api/v1/admin/auth/session');
}

export async function devLoginApi(email?: string): Promise<AdminSessionDto> {
  return requestJson<AdminSessionDto>('/api/v1/admin/auth/dev-login', {
    method: 'POST',
    body: JSON.stringify(email ? { email } : {}),
  });
}

export async function logoutAdminApi(csrfToken: string): Promise<void> {
  await requestJson<{ ok: boolean }>('/api/v1/admin/auth/logout', {
    method: 'POST',
    headers: { 'X-CSRF-Token': csrfToken },
    body: JSON.stringify({}),
  });
}

export async function listAdminOrdersApi(): Promise<OrderSummaryDto[]> {
  const res = await requestJson<{ orders: OrderSummaryDto[] }>('/api/v1/admin/orders');
  return res.orders;
}

export async function verifyUpiOrderApi(
  orderId: string,
  utrReference: string,
  amountConfirmedPaise: number,
  csrfToken: string,
): Promise<OrderSummaryDto> {
  return requestJson<OrderSummaryDto>(
    `/api/v1/admin/orders/${encodeURIComponent(orderId)}/verify-upi`,
    {
      method: 'POST',
      headers: { 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({ utrReference, amountConfirmedPaise }),
    },
  );
}

export async function packOrderApi(
  orderId: string,
  csrfToken: string,
): Promise<OrderSummaryDto> {
  return requestJson<OrderSummaryDto>(
    `/api/v1/admin/orders/${encodeURIComponent(orderId)}/pack`,
    {
      method: 'POST',
      headers: { 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({}),
    },
  );
}

export async function dispatchOrderApi(
  orderId: string,
  payload: { courierName: string; courierTrackingId: string; courierTrackingUrl?: string },
  csrfToken: string,
): Promise<OrderSummaryDto> {
  return requestJson<OrderSummaryDto>(
    `/api/v1/admin/orders/${encodeURIComponent(orderId)}/dispatch`,
    {
      method: 'POST',
      headers: { 'X-CSRF-Token': csrfToken },
      body: JSON.stringify(payload),
    },
  );
}

export async function cancelAdminOrderApi(
  orderId: string,
  reason: string,
  csrfToken: string,
): Promise<OrderSummaryDto> {
  return requestJson<OrderSummaryDto>(
    `/api/v1/admin/orders/${encodeURIComponent(orderId)}/cancel`,
    {
      method: 'POST',
      headers: { 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({ reason }),
    },
  );
}

export async function fetchAdminBundlesApi(): Promise<BundleDto[]> {
  const res = await requestJson<{ bundles: BundleDto[] }>('/api/v1/admin/bundles');
  return res.bundles;
}

export async function fetchAdminCostingApi(): Promise<CostingSummaryDto> {
  return requestJson<CostingSummaryDto>('/api/v1/admin/costing');
}

export async function fetchAdminShippingSlabsApi(): Promise<{
  proposedWeightSlabs: ShippingWeightSlabDto[];
}> {
  return requestJson<{ proposedWeightSlabs: ShippingWeightSlabDto[] }>(
    '/api/v1/shipping/admin/slabs',
  );
}

export async function fetchAdminAuditLogApi(): Promise<AuditLogEntryDto[]> {
  const res = await requestJson<{ entries: AuditLogEntryDto[] }>(
    '/api/v1/admin/orders/audit/log',
  );
  return res.entries;
}
