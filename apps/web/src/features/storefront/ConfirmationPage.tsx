import { useEffect, useRef } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import type { OrderSummaryDto } from '@thuli/types';
import { formatPaise } from '../../lib/format';
import {
  buildDirectUpiWhatsAppUrl,
  getMockOrderById,
  PHASE1_SIMULATION_NOTICE,
} from '../../lib/mockApi';
import {
  applyExpression,
  PaatiRig,
  poseToGsap,
  startAmbientLife,
  useReducedMotion,
  type PaatiRigRefs,
} from '../../motion';

interface LocationState {
  readonly order?: OrderSummaryDto;
}

export function ConfirmationPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const state = location.state as LocationState | null;
  const reducedMotion = useReducedMotion();
  const paatiRef = useRef<PaatiRigRefs | null>(null);

  const orderIdParam = searchParams.get('orderId') ?? '';
  const order = state?.order ?? (orderIdParam ? getMockOrderById(orderIdParam) : null);

  const isVerified = order?.paymentStatus === 'paid_verified';

  useEffect(() => {
    const rig = paatiRef.current;
    if (!order || !rig) {
      return;
    }

    if (isVerified) {
      poseToGsap(rig, 'hero-idle', reducedMotion ? 0 : 0.3);
      applyExpression(rig, 'celebrating', reducedMotion ? 0 : 0.25);
      return startAmbientLife(rig, reducedMotion);
    }

    // Calm focused pose for awaiting_verification (no false paid celebration)
    poseToGsap(rig, 'present-bottle', reducedMotion ? 0 : 0.25);
    applyExpression(rig, 'focused', reducedMotion ? 0 : 0.25);
    return undefined;
  }, [order, isVerified, reducedMotion]);

  if (!order) {
    return (
      <main id="main-content" className="wrap screen">
        <h1>Order confirmation.</h1>
        <div className="panel">
          <h3>No recent simulated order found.</h3>
          <p className="details">
            Place a sample order from the shop or track an existing order token.
          </p>
          <div className="hero-actions">
            <Link className="btn" to="/product/authentic-aroma">
              Shop Authentic Aroma
            </Link>
            <Link className="btn white" to="/track">
              Track parcel
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const isDirectUpi = order.paymentMethod === 'direct_upi';
  const whatsAppUrl = isDirectUpi ? buildDirectUpiWhatsAppUrl(order) : null;

  return (
    <main id="main-content" className="wrap screen">
      <h1>Thank you!</h1>
      <div className="layout">
        <div className="panel yellow">
          <span className="pill">
            {isVerified ? 'Payment verified (Simulated)' : 'Awaiting UPI verification'}
          </span>
          <h3 style={{ marginTop: '14px' }}>Order {order.orderId}</h3>

          <div className="line">
            <span>Product</span>
            <strong>Authentic Aroma × {order.quantity}</strong>
          </div>
          <div className="line">
            <span>Total</span>
            <strong>{formatPaise(order.totalPaise)}</strong>
          </div>
          <div className="line">
            <span>Tracking Token</span>
            <strong>{order.trackingToken}</strong>
          </div>
          {order.invoiceNumber && (
            <div className="line">
              <span>Demo Invoice</span>
              <strong>{order.invoiceNumber}</strong>
            </div>
          )}

          {isDirectUpi && !isVerified ? (
            <div className="notice" style={{ marginTop: '12px' }}>
              <p style={{ marginTop: 0 }}>
                <strong>Direct UPI selected:</strong> Your order is currently{' '}
                <code>awaiting_verification</code>. Complete your UPI transfer
                and share your screenshot via WhatsApp click-to-chat so our team
                can verify the credit and issue your invoice.
              </p>
              {whatsAppUrl && (
                <a
                  className="btn"
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open WhatsApp click-to-chat
                </a>
              )}
            </div>
          ) : (
            <p className="notice" style={{ marginTop: '12px' }}>
              <strong>Simulated Paytm PG verified:</strong> Payment is marked{' '}
              <code>paid_verified</code> and demo invoice{' '}
              <strong>{order.invoiceNumber}</strong> has been generated.
            </p>
          )}

          <p className="notice" style={{ marginTop: '12px' }}>
            {PHASE1_SIMULATION_NOTICE}
          </p>

          <div className="hero-actions">
            <Link
              to={`/track?token=${encodeURIComponent(order.trackingToken)}`}
              className="btn white"
            >
              Track this parcel
            </Link>
            <Link to="/" className="btn black">
              Back to home
            </Link>
          </div>
        </div>

        <div className="hero-art">
          <span className="bubble">
            {isVerified ? 'Order verified!' : 'Order received!'}
          </span>
          <PaatiRig
            ref={paatiRef}
            showBottle
            className="thuli-rig"
            ariaLabel={
              isVerified
                ? 'Paati celebrating your verified Thuli order'
                : 'Paati calmly holding your Thuli order while awaiting UPI verification'
            }
          />
        </div>
      </div>
    </main>
  );
}
