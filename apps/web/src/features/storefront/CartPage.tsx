import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ShippingQuoteResponse } from '@thuli/types';
import { fetchShippingQuoteApi } from '../../lib/apiClient';
import { getCartPackInfo } from '../../lib/catalogue';
import { formatPaise } from '../../lib/format';
import {
  getMockProduct,
  getMockShippingQuote,
  PHASE1_SIMULATION_NOTICE,
  SUPPORT_CONTACT_NOTE,
  SUPPORT_WHATSAPP_NUMBER,
} from '../../lib/mockApi';
import { CartPackScene, CinematicLink } from '../../motion';
import { useCart } from './CartContext';

export function CartPage() {
  const { cartQuantity, updateCartQuantity } = useCart();
  const navigate = useNavigate();
  const product = getMockProduct();
  const packInfo = getCartPackInfo(cartQuantity);
  const [quote, setQuote] = useState<ShippingQuoteResponse>(() =>
    getMockShippingQuote(cartQuantity),
  );

  useEffect(() => {
    let active = true;
    setQuote(getMockShippingQuote(cartQuantity));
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
        pinCode: '600001',
        state: 'Tamil Nadu',
      })
        .then((liveQuote) => {
          if (active) {
            setQuote(liveQuote);
          }
        })
        .catch(() => {
          // Keep deterministic fallback quote if API is offline
        });
    }
    return () => {
      active = false;
    };
  }, [cartQuantity, product.id]);

  const handleStep = (delta: number) => {
    updateCartQuantity(cartQuantity + delta);
  };

  return (
    <main id="main-content" className="wrap screen">
      <h1>Your bag.</h1>

      {cartQuantity === 0 ? (
        <div className="panel">
          <h3>Your bag is empty.</h3>
          <p className="details">
            Start with our 100 ml Authentic Aroma Hair Growth Oil.
          </p>
          <CinematicLink className="btn" to="/product/authentic-aroma">
            Shop the oil
          </CinematicLink>
        </div>
      ) : (
        <div className="layout">
          <div className="panel">
            <div className="item">
              <div className="thuli-cart-thumb">
                <img src={packInfo.thumbnail} alt={packInfo.thumbnailAlt} />
              </div>
              <div>
                <strong>{packInfo.packName}</strong>
                <p className="caption">
                  {cartQuantity} × {product.volumeMl} ml ·{' '}
                  {packInfo.comparatorLabel
                    ? `${formatPaise(packInfo.offerPaise)} (${packInfo.comparatorLabel})`
                    : formatPaise(product.pricePaise)}
                </p>
              </div>
              <div className="stepper" role="group" aria-label="Cart quantity">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  aria-label="Remove one"
                >
                  −
                </button>
                <span id="cartqty" aria-live="polite">
                  {cartQuantity}
                </span>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  aria-label="Add one"
                  disabled={cartQuantity >= 20}
                >
                  +
                </button>
              </div>
            </div>

            <div className="page-art">
              <CartPackScene
                count={cartQuantity}
                ariaLabel={`Paati collecting and packing ${cartQuantity} bottle${cartQuantity === 1 ? '' : 's'} of Thuli oil`}
              />
            </div>
          </div>

          <div className="panel yellow">
            <h3>Order summary</h3>
            <div className="line">
              <span>Subtotal ({cartQuantity} × {formatPaise(product.pricePaise)})</span>
              <strong id="subtotal">{formatPaise(quote.subtotalPaise)}</strong>
            </div>

            <div className="line">
              <span>Tamil Nadu shipping</span>
              <strong id="ship">
                {quote.shippingPaise !== null
                  ? formatPaise(quote.shippingPaise)
                  : 'Quote required'}
              </strong>
            </div>

            <div className="line total">
              <span>Total</span>
              <span id="total">
                {quote.totalPaise !== null
                  ? formatPaise(quote.totalPaise)
                  : 'Pending quote'}
              </span>
            </div>

            {quote.serviceable ? (
              <button
                type="button"
                className="btn white full"
                onClick={() => navigate('/checkout')}
              >
                Checkout
              </button>
            ) : (
              <div className="notice warn" role="alert">
                <p style={{ marginTop: 0 }}>
                  <strong>Checkout disabled for 3+ bottles:</strong>{' '}
                  {quote.message}
                </p>
                <p style={{ marginBottom: 0 }}>
                  {SUPPORT_CONTACT_NOTE}{' '}
                  <a
                    href={`https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
                      `Vanakkam THULI! I would like a shipping quote for ${cartQuantity} bottles of Authentic Aroma Hair Growth Oil.`,
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ textDecoration: 'underline', fontWeight: 800 }}
                  >
                    Contact support on WhatsApp
                  </a>
                  .
                </p>
              </div>
            )}

            <p className="caption" style={{ marginTop: '14px' }}>
              {PHASE1_SIMULATION_NOTICE}
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
