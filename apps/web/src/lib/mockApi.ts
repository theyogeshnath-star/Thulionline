import { createOrderSchema } from '@thuli/schemas';
import type {
  CreateOrderRequest,
  OrderSummaryDto,
  Paise,
  ProductDto,
  PublicTrackingDto,
  ShippingQuoteResponse,
} from '@thuli/types';

export const PHASE1_SIMULATION_NOTICE =
  'Phase 1 Local Mock — No real payment or order processed';

export const SUPPORT_WHATSAPP_NUMBER = '919000000000'; // Placeholder until client WhatsApp Business number is confirmed
export const SUPPORT_CONTACT_NOTE =
  'For 3+ bottle orders, please contact THULI support via WhatsApp or email for a verified carrier parcel quote.';

const CART_STORAGE_KEY = 'thuli_phase1_cart_qty';
const ORDERS_STORAGE_KEY = 'thuli_phase1_orders_v1';

const AUTHENTIC_AROMA_PRODUCT: ProductDto = {
  id: 'prod_authentic_aroma_100ml',
  slug: 'authentic-aroma',
  name: 'Authentic Aroma Hair Growth Oil',
  subtitle: 'Your everyday hair care ritual, in a 100 ml bottle.',
  volumeMl: 100,
  pricePaise: 25000,
  stockCount: 50,
  isActive: true,
  disclaimer:
    'Product packaging and detailed formula are pending client confirmation.',
};

const SEED_SAMPLE_ORDER: OrderSummaryDto = {
  orderId: 'AA-DEMO-001',
  trackingToken: 'trk_demo_authentic_aroma_001',
  customerName: 'Sample Customer',
  mobile: '9876543210',
  addressLine: '12 Sample Street, Mylapore',
  city: 'Chennai',
  state: 'Tamil Nadu',
  pinCode: '600004',
  quantity: 1,
  unitPricePaise: 25000,
  subtotalPaise: 25000,
  shippingPaise: 6000,
  totalPaise: 31000,
  paymentMethod: 'paytm_gateway',
  paymentStatus: 'paid_verified',
  fulfillmentStatus: 'packed',
  invoiceNumber: 'THU-DEMO-0001',
  createdAt: '2026-12-18T10:00:00.000Z',
  updatedAt: '2026-12-18T10:00:00.000Z',
};

function readSessionValue(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSessionValue(key: string, value: string): void {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

function readLocalValue(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocalValue(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

function loadOrders(): OrderSummaryDto[] {
  const raw = readLocalValue(ORDERS_STORAGE_KEY);
  if (!raw) {
    const seeded = [SEED_SAMPLE_ORDER];
    writeLocalValue(ORDERS_STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as OrderSummaryDto[];
    }
  } catch {
    // Fall back to seed order if localStorage is corrupted
  }
  return [SEED_SAMPLE_ORDER];
}

function saveOrders(orders: OrderSummaryDto[]): void {
  writeLocalValue(ORDERS_STORAGE_KEY, JSON.stringify(orders));
}

export function getMockProduct(): ProductDto {
  return AUTHENTIC_AROMA_PRODUCT;
}

export function getMockCartQuantity(): number {
  const raw = readSessionValue(CART_STORAGE_KEY);
  if (!raw) {
    return 0;
  }
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return 0;
  }
  return Math.min(20, parsed);
}

export function setMockCartQuantity(quantity: number): number {
  const clamped = Number.isFinite(quantity)
    ? Math.max(0, Math.min(20, Math.trunc(quantity)))
    : 0;
  writeSessionValue(CART_STORAGE_KEY, String(clamped));
  return clamped;
}

export function getMockShippingQuote(quantity: number): ShippingQuoteResponse {
  const safeQty = Number.isFinite(quantity) ? Math.max(0, Math.trunc(quantity)) : 0;
  const subtotalPaise: Paise = safeQty * AUTHENTIC_AROMA_PRODUCT.pricePaise;

  if (safeQty === 0) {
    return {
      serviceable: false,
      region: 'Tamil Nadu',
      quantity: 0,
      shippingPaise: null,
      subtotalPaise: 0,
      totalPaise: null,
      rateVersion: 'tn-v1',
      expiresAt: new Date(Date.now() + 15 * 60_000).toISOString(),
      message: 'Add at least 1 bottle to calculate shipping.',
    };
  }

  if (safeQty <= 2) {
    const shippingPaise: Paise = 6000;
    return {
      serviceable: true,
      region: 'Tamil Nadu',
      quantity: safeQty,
      shippingPaise,
      subtotalPaise,
      totalPaise: subtotalPaise + shippingPaise,
      rateVersion: 'tn-v1',
      expiresAt: new Date(Date.now() + 15 * 60_000).toISOString(),
      message: 'Tamil Nadu flat parcel rate (₹60 for 1–2 bottles).',
    };
  }

  return {
    serviceable: false,
    region: 'Tamil Nadu',
    quantity: safeQty,
    shippingPaise: null,
    subtotalPaise,
    totalPaise: null,
    rateVersion: 'slab_unverified',
    expiresAt: new Date(Date.now() + 15 * 60_000).toISOString(),
    message:
      'Carrier rates for 3+ bottles are pending verification. Online checkout is disabled for 3+ bottles — please contact THULI support for a custom quote.',
  };
}

function generateOrderId(existingCount: number): string {
  const seq = String(existingCount + 1).padStart(3, '0');
  return `AA-DEMO-${seq}`;
}

function generateTrackingToken(orderId: string): string {
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  return `trk_${orderId.toLowerCase().replace(/[^a-z0-9]/g, '')}_${randomSuffix}`;
}

export function createMockOrder(input: CreateOrderRequest): OrderSummaryDto {
  const validated = createOrderSchema.parse(input);
  const quote = getMockShippingQuote(validated.quantity);

  if (!quote.serviceable || quote.shippingPaise === null || quote.totalPaise === null) {
    throw new Error(quote.message);
  }

  const orders = loadOrders();
  const orderId = generateOrderId(orders.length);
  const trackingToken = generateTrackingToken(orderId);
  const now = new Date().toISOString();

  const isPaytm = validated.paymentMethod === 'paytm_gateway';
  const invoiceNum = isPaytm
    ? `THU-DEMO-${String(orders.length + 1).padStart(4, '0')}`
    : undefined;

  const trimmedEmail = validated.email?.trim();
  const trimmedUtr = validated.utrReference?.trim();

  const newOrder: OrderSummaryDto = {
    orderId,
    trackingToken,
    customerName: validated.customerName,
    mobile: validated.mobile,
    ...(trimmedEmail ? { email: trimmedEmail } : {}),
    addressLine: validated.addressLine,
    city: validated.city,
    state: validated.state,
    pinCode: validated.pinCode,
    quantity: validated.quantity,
    unitPricePaise: AUTHENTIC_AROMA_PRODUCT.pricePaise,
    subtotalPaise: quote.subtotalPaise,
    shippingPaise: quote.shippingPaise,
    totalPaise: quote.totalPaise,
    paymentMethod: validated.paymentMethod,
    paymentStatus: isPaytm ? 'paid_verified' : 'awaiting_verification',
    fulfillmentStatus: 'pending',
    ...(trimmedUtr ? { utrReference: trimmedUtr } : {}),
    ...(invoiceNum ? { invoiceNumber: invoiceNum } : {}),
    createdAt: now,
    updatedAt: now,
  };

  saveOrders([newOrder, ...orders]);
  setMockCartQuantity(0);
  return newOrder;
}

export function getMockOrderById(orderId: string): OrderSummaryDto | null {
  const normalized = orderId.trim().toLowerCase();
  if (!normalized) {
    return null;
  }
  const orders = loadOrders();
  return orders.find((o) => o.orderId.toLowerCase() === normalized) ?? null;
}

/**
 * Public non-PII tracking lookup by opaque tracking token (or demo order ID).
 * Never returns customer name, mobile, email, or street address.
 */
export function trackMockOrder(tokenOrOrderId: string): PublicTrackingDto | null {
  const query = tokenOrOrderId.trim().toLowerCase();
  if (!query) {
    return null;
  }
  const orders = loadOrders();
  const found =
    orders.find(
      (o) =>
        o.trackingToken.toLowerCase() === query ||
        o.orderId.toLowerCase() === query,
    ) ?? null;

  if (!found) {
    return null;
  }

  return {
    orderId: found.orderId,
    paymentStatus: found.paymentStatus,
    fulfillmentStatus: found.fulfillmentStatus,
    ...(found.courierName ? { courierName: found.courierName } : {}),
    ...(found.courierTrackingId ? { courierTrackingId: found.courierTrackingId } : {}),
    ...(found.courierTrackingUrl ? { courierTrackingUrl: found.courierTrackingUrl } : {}),
    updatedAt: found.createdAt,
  };
}

export function listMockOrders(): OrderSummaryDto[] {
  return loadOrders();
}

export function verifyMockUpi(orderId: string, utrReference: string): OrderSummaryDto {
  const cleanUtr = utrReference.trim();
  if (cleanUtr.length < 6) {
    throw new Error('Enter a valid UTR / UPI reference (minimum 6 characters).');
  }
  const orders = loadOrders();
  const index = orders.findIndex((o) => o.orderId === orderId);
  const existing = index >= 0 ? orders[index] : undefined;
  if (!existing) {
    throw new Error(`Order ${orderId} not found.`);
  }

  const updated: OrderSummaryDto = {
    ...existing,
    paymentStatus: 'paid_verified',
    utrReference: cleanUtr,
    invoiceNumber:
      existing.invoiceNumber ??
      `THU-DEMO-${String(orders.length).padStart(4, '0')}`,
  };

  const nextOrders = [...orders];
  nextOrders[index] = updated;
  saveOrders(nextOrders);
  return updated;
}

export function packMockOrder(orderId: string): OrderSummaryDto {
  const orders = loadOrders();
  const index = orders.findIndex((o) => o.orderId === orderId);
  const existing = index >= 0 ? orders[index] : undefined;
  if (!existing) {
    throw new Error(`Order ${orderId} not found.`);
  }
  if (existing.paymentStatus !== 'paid_verified') {
    throw new Error('Cannot pack an order before payment is verified.');
  }

  const updated: OrderSummaryDto = {
    ...existing,
    fulfillmentStatus: 'packed',
  };

  const nextOrders = [...orders];
  nextOrders[index] = updated;
  saveOrders(nextOrders);
  return updated;
}

export function dispatchMockOrder(
  orderId: string,
  courierName: string,
  trackingId: string,
  trackingUrl?: string,
): OrderSummaryDto {
  const cleanCourier = courierName.trim();
  const cleanTrackingId = trackingId.trim();
  if (!cleanCourier || !cleanTrackingId) {
    throw new Error('Courier name and tracking ID are required.');
  }

  const orders = loadOrders();
  const index = orders.findIndex((o) => o.orderId === orderId);
  const existing = index >= 0 ? orders[index] : undefined;
  if (!existing) {
    throw new Error(`Order ${orderId} not found.`);
  }
  if (existing.paymentStatus !== 'paid_verified') {
    throw new Error('Cannot dispatch an order before payment is verified.');
  }

  const cleanUrl = trackingUrl?.trim();
  const updated: OrderSummaryDto = {
    ...existing,
    fulfillmentStatus: 'dispatched',
    courierName: cleanCourier,
    courierTrackingId: cleanTrackingId,
    ...(cleanUrl ? { courierTrackingUrl: cleanUrl } : {}),
  };

  const nextOrders = [...orders];
  nextOrders[index] = updated;
  saveOrders(nextOrders);
  return updated;
}

export function buildDirectUpiWhatsAppUrl(order: OrderSummaryDto): string {
  const lines = [
    `Vanakkam THULI!`,
    `I have placed a Direct UPI order (Phase 1 Local Mock):`,
    `Order ID: ${order.orderId}`,
    `Product: Authentic Aroma Hair Growth Oil (100 ml) × ${order.quantity}`,
    `Total: ₹${Math.round(order.totalPaise / 100)}`,
    order.utrReference ? `UTR Reference: ${order.utrReference}` : `UTR Reference: (attaching screenshot)`,
    `PIN: ${order.pinCode}`,
  ];
  const encoded = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encoded}`;
}
