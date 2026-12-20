import type {
  FulfillmentStatus,
  OrderSummaryDto,
  Paise,
  PaymentStatus,
  ProductDto,
} from '@thuli/types';

export interface AdminSessionUser {
  readonly email: string;
  readonly displayName: string;
  readonly authMode: 'google_oidc' | 'local_synthetic_dev';
}

export interface AdminSettingsPreview {
  readonly product: ProductDto;
  readonly shippingSlabs: ReadonlyArray<{
    readonly label: string;
    readonly rateLabel: string;
    readonly isServiceable: boolean;
  }>;
  readonly merchantPlaceholders: {
    readonly brandName: string;
    readonly supportPhonePlaceholder: string;
    readonly supportEmailPlaceholder: string;
    readonly upiIdPlaceholder: string;
    readonly gstinPlaceholder: string;
  };
}

export function formatPaiseInr(paise: Paise): string {
  const rupees = Math.round(paise) / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: paise % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}

export function formatAdminDateTime(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed);
}

export function getPaymentStatusLabel(status: PaymentStatus): string {
  switch (status) {
    case 'awaiting_payment':
      return 'Awaiting Payment';
    case 'awaiting_verification':
      return 'Verify Bank Credit';
    case 'paid_verified':
      return 'Paid & Verified';
    case 'failed':
      return 'Payment Failed';
    case 'refunded':
      return 'Refunded';
  }
}

export function getFulfillmentStatusLabel(status: FulfillmentStatus): string {
  switch (status) {
    case 'pending':
      return 'To Print & Pack';
    case 'packed':
      return 'Packed (Ready to Dispatch)';
    case 'dispatched':
      return 'Dispatched';
    case 'delivered':
      return 'Delivered';
    case 'cancelled':
      return 'Cancelled';
  }
}

export const INITIAL_SYNTHETIC_ORDERS: readonly OrderSummaryDto[] = [
  {
    orderId: 'THU-2026-1001',
    trackingToken: 'trk_demo_1001',
    customerName: 'Selvamani K.',
    mobile: '9840000001',
    email: 'selvamani.sample@example.invalid',
    addressLine: '14, 2nd Cross Street, Anna Nagar East',
    city: 'Chennai',
    state: 'Tamil Nadu',
    pinCode: '600102',
    quantity: 2,
    unitPricePaise: 25000,
    subtotalPaise: 50000,
    shippingPaise: 6000,
    totalPaise: 56000,
    paymentMethod: 'direct_upi',
    paymentStatus: 'awaiting_verification',
    fulfillmentStatus: 'pending',
    utrReference: '435219880112',
    createdAt: '2026-12-18T09:15:00.000Z',
    updatedAt: '2026-12-18T09:15:00.000Z',
  },
  {
    orderId: 'THU-2026-1002',
    trackingToken: 'trk_demo_1002',
    customerName: 'Meenakshi Sundaram',
    mobile: '9840000002',
    addressLine: '28, West Masi Street',
    city: 'Madurai',
    state: 'Tamil Nadu',
    pinCode: '625001',
    quantity: 1,
    unitPricePaise: 25000,
    subtotalPaise: 25000,
    shippingPaise: 6000,
    totalPaise: 31000,
    paymentMethod: 'paytm_gateway',
    paymentStatus: 'paid_verified',
    fulfillmentStatus: 'pending',
    utrReference: 'PTM202612189901',
    invoiceNumber: 'THULI-2026-0041',
    createdAt: '2026-12-18T08:40:00.000Z',
    updatedAt: '2026-12-18T08:40:00.000Z',
  },
  {
    orderId: 'THU-2026-1003',
    trackingToken: 'trk_demo_1003',
    customerName: 'Aravindhan R.',
    mobile: '9840000003',
    addressLine: '7, Race Course Road, Gopalapuram',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    pinCode: '641018',
    quantity: 2,
    unitPricePaise: 25000,
    subtotalPaise: 50000,
    shippingPaise: 6000,
    totalPaise: 56000,
    paymentMethod: 'direct_upi',
    paymentStatus: 'paid_verified',
    fulfillmentStatus: 'packed',
    utrReference: '435208771234',
    invoiceNumber: 'THULI-2026-0040',
    createdAt: '2026-12-17T16:20:00.000Z',
    updatedAt: '2026-12-17T16:20:00.000Z',
  },
  {
    orderId: 'THU-2026-1004',
    trackingToken: 'trk_demo_1004',
    customerName: 'Kavitha Natarajan',
    mobile: '9840000004',
    addressLine: '102, Thillai Nagar Main Road',
    city: 'Tiruchirappalli',
    state: 'Tamil Nadu',
    pinCode: '620018',
    quantity: 1,
    unitPricePaise: 25000,
    subtotalPaise: 25000,
    shippingPaise: 6000,
    totalPaise: 31000,
    paymentMethod: 'paytm_gateway',
    paymentStatus: 'paid_verified',
    fulfillmentStatus: 'dispatched',
    utrReference: 'PTM202612174410',
    invoiceNumber: 'THULI-2026-0039',
    courierName: 'India Post Speed Post',
    courierTrackingId: 'ET123456789IN',
    courierTrackingUrl: 'https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx',
    createdAt: '2026-12-17T11:05:00.000Z',
    updatedAt: '2026-12-17T11:05:00.000Z',
  },
];

export const ADMIN_SETTINGS_PREVIEW: AdminSettingsPreview = {
  product: {
    id: 'prod_thuli_100ml',
    slug: 'authentic-aroma-100ml',
    name: 'Authentic Aroma Hair Growth Oil',
    subtitle: 'Traditional small-batch herbal hair oil',
    volumeMl: 100,
    pricePaise: 25000,
    stockCount: 42,
    isActive: true,
    disclaimer: 'External cosmetic use only. Store in a cool, dry place.',
  },
  shippingSlabs: [
    {
      label: '1 bottle (Tamil Nadu)',
      rateLabel: '₹60',
      isServiceable: true,
    },
    {
      label: '2 bottles (Tamil Nadu)',
      rateLabel: '₹60',
      isServiceable: true,
    },
    {
      label: '3+ bottles',
      rateLabel: 'Pending carrier verification (blocked in online checkout)',
      isServiceable: false,
    },
  ],
  merchantPlaceholders: {
    brandName: 'THULI — Authentic Aroma',
    supportPhonePlaceholder: 'Configured via environment / BLOCKERS.md (not hardcoded)',
    supportEmailPlaceholder: 'Configured via environment / Gmail Apps Script bridge',
    upiIdPlaceholder: 'Configured via merchant secret (never hardcoded in repo)',
    gstinPlaceholder: 'Pending accountant confirmation (see docs/BLOCKERS.md)',
  },
};

export function needsUpiVerification(order: OrderSummaryDto): boolean {
  return order.paymentMethod === 'direct_upi' && order.paymentStatus === 'awaiting_verification';
}

export function needsPrintAndPack(order: OrderSummaryDto): boolean {
  return order.paymentStatus === 'paid_verified' && order.fulfillmentStatus === 'pending';
}

export function needsDispatch(order: OrderSummaryDto): boolean {
  return order.paymentStatus === 'paid_verified' && order.fulfillmentStatus === 'packed';
}
