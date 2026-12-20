import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createOrderSchema, tamilNaduPinSchema } from '@thuli/schemas';
import type {
  CreateOrderRequest,
  PaymentMethod,
  ShippingQuoteResponse,
} from '@thuli/types';
import { PAATI_ASSETS } from '../../components/BottleArt';
import {
  createOrderApi,
  fetchShippingQuoteApi,
  simulatePaymentApi,
} from '../../lib/apiClient';
import { formatPaise } from '../../lib/format';
import {
  getMockProduct,
  getMockShippingQuote,
  PHASE1_SIMULATION_NOTICE,
} from '../../lib/mockApi';
import { useCart } from './CartContext';

type FieldErrors = Partial<Record<keyof CreateOrderRequest, string>>;

export function CheckoutPage() {
  const { cartQuantity, clearCart } = useCart();
  const navigate = useNavigate();
  const product = getMockProduct();
  const [quote, setQuote] = useState<ShippingQuoteResponse>(() =>
    getMockShippingQuote(cartQuantity),
  );
  const [idempotencyKey] = useState<string>(() =>
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? `idem_${crypto.randomUUID()}`
      : `idem_${Date.now()}_${Math.random().toString(16).slice(2)}`,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('paytm_gateway');
  const [whatsAppConsent, setWhatsAppConsent] = useState(false);
  const [utrReference, setUtrReference] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const validPin = tamilNaduPinSchema.safeParse(pinCode).success
      ? pinCode.trim()
      : '600001';
    if (cartQuantity > 0) {
      const bundleReq =
        cartQuantity === 2
          ? { bundleId: 'AA-ANBU-DUO', quantity: 1 }
          : cartQuantity === 3
            ? { bundleId: 'AA-NALAM-TRIO', quantity: 1 }
            : { bundleId: 'AA-THODAKKAM', quantity: cartQuantity };
      fetchShippingQuoteApi({
        productId: product.id,
        ...bundleReq,
        pinCode: validPin,
        state: 'Tamil Nadu',
      })
        .then((liveQuote) => {
          if (active) {
            setQuote(liveQuote);
          }
        })
        .catch(() => {
          if (active) {
            setQuote(getMockShippingQuote(cartQuantity));
          }
        });
    }
    return () => {
      active = false;
    };
  }, [cartQuantity, pinCode, product.id]);

  if (cartQuantity === 0 || !quote.serviceable || quote.totalPaise === null) {
    return (
      <main id="main-content" className="wrap screen">
        <h1>Checkout.</h1>
        <div className="panel">
          <h3>
            {cartQuantity === 0
              ? 'Your bag is empty.'
              : '3+ bottles require a custom support quote.'}
          </h3>
          <p className="details">
            {cartQuantity === 0
              ? 'Add 1 or 2 bottles of Authentic Aroma before proceeding to checkout.'
              : quote.message}
          </p>
          <Link className="btn" to={cartQuantity === 0 ? '/product/authentic-aroma' : '/cart'}>
            {cartQuantity === 0 ? 'Shop the oil' : 'Return to bag'}
          </Link>
        </div>
      </main>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }
    setSubmitError(null);

    const bundlePayload =
      cartQuantity === 2
        ? { bundleId: 'AA-ANBU-DUO', quantity: 1 }
        : { bundleId: 'AA-THODAKKAM', quantity: cartQuantity };

    const payload: CreateOrderRequest = {
      customerName,
      mobile,
      email,
      addressLine,
      city,
      state: 'Tamil Nadu',
      pinCode,
      ...bundlePayload,
      paymentMethod,
      idempotencyKey,
      ...(paymentMethod === 'direct_upi' ? { whatsAppConsent } : {}),
      ...(paymentMethod === 'direct_upi' && utrReference.trim()
        ? { utrReference: utrReference.trim() }
        : {}),
    };

    const parsed = createOrderSchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof CreateOrderRequest | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    if (paymentMethod === 'direct_upi' && !whatsAppConsent) {
      setErrors({
        whatsAppConsent:
          'Please confirm WhatsApp click-to-chat consent to share your payment screenshot.',
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      let order = await createOrderApi(payload);
      if (paymentMethod === 'paytm_gateway') {
        order = await simulatePaymentApi(order.orderId, 'paid_verified');
      }
      clearCart();
      navigate(`/order/confirmation?orderId=${encodeURIComponent(order.orderId)}`, {
        state: { order },
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to place order.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main id="main-content" className="wrap screen">
      <h1>Almost there.</h1>
      <div className="layout">
        <div className="panel">
          <h3>Delivery details</h3>
          <form className="form" onSubmit={handleSubmit} noValidate>
            <label>
              Full Name *
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Sample name"
                autoComplete="name"
                aria-invalid={Boolean(errors.customerName)}
              />
              {errors.customerName && (
                <span className="field-error">{errors.customerName}</span>
              )}
            </label>

            <div className="form-row">
              <label>
                10-digit Mobile *
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="9876543210"
                  autoComplete="tel"
                  aria-invalid={Boolean(errors.mobile)}
                />
                {errors.mobile && (
                  <span className="field-error">{errors.mobile}</span>
                )}
              </label>

              <label>
                Email (optional)
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && (
                  <span className="field-error">{errors.email}</span>
                )}
              </label>
            </div>

            <label>
              Delivery Address (House, Street, Landmark) *
              <textarea
                required
                rows={3}
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                placeholder="House no., street name, area"
                autoComplete="street-address"
                aria-invalid={Boolean(errors.addressLine)}
              />
              {errors.addressLine && (
                <span className="field-error">{errors.addressLine}</span>
              )}
            </label>

            <div className="form-row">
              <label>
                City / Town *
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Chennai"
                  autoComplete="address-level2"
                  aria-invalid={Boolean(errors.city)}
                />
                {errors.city && (
                  <span className="field-error">{errors.city}</span>
                )}
              </label>

              <label>
                Tamil Nadu PIN Code *
                <input
                  required
                  inputMode="numeric"
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="600001"
                  autoComplete="postal-code"
                  aria-invalid={Boolean(errors.pinCode)}
                />
                {errors.pinCode && (
                  <span className="field-error">{errors.pinCode}</span>
                )}
              </label>
            </div>

            <label>
              State (currently serviceable)
              <input value="Tamil Nadu" readOnly aria-readonly="true" />
            </label>

            <h3 style={{ marginTop: '14px', marginBottom: 0 }}>Payment method</h3>
            <div className="choices" role="radiogroup" aria-label="Payment method">
              <label
                className={`choice${paymentMethod === 'paytm_gateway' ? ' selected' : ''}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="paytm_gateway"
                  checked={paymentMethod === 'paytm_gateway'}
                  onChange={() => setPaymentMethod('paytm_gateway')}
                />
                <div>
                  <strong>Paytm Payment Gateway (Simulated)</strong>
                  <div className="caption">
                    Instant simulated gateway verification &amp; demo invoice.
                  </div>
                </div>
              </label>

              <label
                className={`choice${paymentMethod === 'direct_upi' ? ' selected' : ''}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="direct_upi"
                  checked={paymentMethod === 'direct_upi'}
                  onChange={() => setPaymentMethod('direct_upi')}
                />
                <div>
                  <strong>Direct UPI + WhatsApp click-to-chat</strong>
                  <div className="caption">
                    Order starts in awaiting verification until UPI credit is
                    confirmed.
                  </div>
                </div>
              </label>
            </div>

            {paymentMethod === 'direct_upi' && (
              <div className="notice warn" style={{ display: 'grid', gap: '12px' }}>
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={whatsAppConsent}
                    onChange={(e) => setWhatsAppConsent(e.target.checked)}
                  />
                  <span>
                    I consent to opening WhatsApp click-to-chat to share my
                    Direct UPI payment screenshot and order ID with THULI
                    support for manual verification.
                  </span>
                </label>
                {errors.whatsAppConsent && (
                  <span className="field-error">{errors.whatsAppConsent}</span>
                )}

                <label>
                  UTR / UPI Reference (optional if paying now)
                  <input
                    value={utrReference}
                    onChange={(e) => setUtrReference(e.target.value)}
                    placeholder="e.g. 435210987654"
                    maxLength={40}
                  />
                </label>
              </div>
            )}

            {submitError && (
              <p className="field-error" role="alert">
                {submitError}
              </p>
            )}

            <button className="btn full" type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? 'Processing...'
                : paymentMethod === 'paytm_gateway'
                  ? 'Simulate Paytm Payment'
                  : 'Place Direct UPI Order'}
            </button>
          </form>
        </div>

        <div className="panel yellow">
          <h3>Order total</h3>
          <div className="line">
            <span>{product.name}</span>
            <strong>
              {cartQuantity} × {formatPaise(product.pricePaise)}
            </strong>
          </div>
          <div className="line">
            <span>Tamil Nadu shipping</span>
            <strong>
              {quote.shippingPaise !== null
                ? formatPaise(quote.shippingPaise)
                : '—'}
            </strong>
          </div>
          <div className="line total">
            <span>Total</span>
            <span>{formatPaise(quote.totalPaise)}</span>
          </div>
          <p className="notice">
            {PHASE1_SIMULATION_NOTICE}. Please use fictional details. No real
            payments, WhatsApp messages, or courier dispatches are triggered.
          </p>
          <img
            className="checkoutart"
            src={PAATI_ASSETS.prepare}
            alt="Paati preparing your order"
          />
        </div>
      </div>
    </main>
  );
}
