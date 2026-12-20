import { Link } from 'react-router-dom';

export type PolicySlug = 'privacy' | 'terms' | 'shipping' | 'refunds';

interface PolicyContent {
  readonly title: string;
  readonly summary: string;
  readonly points: readonly string[];
}

const POLICIES: Record<PolicySlug, PolicyContent> = {
  privacy: {
    title: 'Privacy Policy',
    summary:
      'Draft — Pending Client Legal Approval. Outlines how THULI handles guest checkout details strictly for order fulfillment and invoice generation.',
    points: [
      'Customer name, mobile number, delivery address, and Tamil Nadu PIN code are collected only to fulfill orders and generate GST-ready invoices.',
      'Public parcel tracking uses opaque tokens and never exposes personal contact details or street addresses.',
      'Payment gateway transactions are processed directly by Paytm PG; THULI does not store card or UPI credentials.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    summary:
      'Draft — Pending Client Legal Approval. Covers use of the THULI storefront and Authentic Aroma Hair Growth Oil orders.',
    points: [
      'All prices are listed in Indian Rupees (INR).',
      'Orders are subject to stock availability and payment verification.',
      'Product packaging, ingredient disclosures, and legal entity details are pending final client confirmation.',
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    summary:
      'Draft — Pending Client Legal Approval. Currently serviceable within Tamil Nadu (PIN codes 600001–649999).',
    points: [
      'Flat Tamil Nadu parcel shipping of ₹60 applies to 1 or 2 bottles.',
      'Carrier rates for 3 or more bottles are pending verification; please contact THULI support for bulk quotes.',
      'Tracking IDs are recorded upon dispatch and viewable via the Track Parcel page.',
    ],
  },
  refunds: {
    title: 'Refund & Cancellation Policy',
    summary:
      'Draft — Pending Client Legal Approval. Explains cancellations, damaged parcel claims, and refund timelines.',
    points: [
      'Orders may be cancelled prior to dispatch by contacting THULI support with your Order ID.',
      'Verified refunds for Paytm PG orders are processed back to the original payment source.',
      'Final return window and damaged-in-transit claim terms are pending client approval.',
    ],
  },
};

export function PolicyPage({ policy }: { readonly policy: PolicySlug }) {
  const content = POLICIES[policy];

  return (
    <main id="main-content" className="wrap screen">
      <span className="pill yellow">Draft — Pending Client Legal Approval</span>
      <h1 style={{ marginTop: '16px' }}>{content.title}.</h1>

      <div className="panel" style={{ maxWidth: '820px' }}>
        <p className="intro" style={{ maxWidth: '100%' }}>
          {content.summary}
        </p>
        <ul style={{ lineHeight: 1.7, paddingLeft: '20px' }}>
          {content.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <div className="hero-actions">
          <Link className="btn" to="/product/authentic-aroma">
            Shop Authentic Aroma
          </Link>
          <Link className="btn white" to="/">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
