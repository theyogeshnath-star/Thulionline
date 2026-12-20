import { useEffect, useRef, useState } from 'react';
import type { ProductDto, ShippingQuoteResponse } from '@thuli/types';
import {
  fetchProductsApi,
  fetchShippingQuoteApi,
} from '../../lib/apiClient';
import {
  getPackGallery,
  LAUNCH_PACKS,
} from '../../lib/catalogue';
import { formatPaise } from '../../lib/format';
import {
  getMockProduct,
  getMockShippingQuote,
  PHASE1_SIMULATION_NOTICE,
  SUPPORT_CONTACT_NOTE,
} from '../../lib/mockApi';
import {
  applyExpression,
  CinematicLink,
  FlyingBottleSvg,
  PaatiRig,
  poseToGsap,
  startAmbientLife,
  useAddToBagThrow,
  useReducedMotion,
  type PaatiRigRefs,
} from '../../motion';
import { useCart } from './CartContext';

export function ProductPage() {
  const singlePack = LAUNCH_PACKS[0]!;
  const [product, setProduct] = useState<ProductDto>(() => getMockProduct());
  const { addToCart, cartQuantity } = useCart();
  const reducedMotion = useReducedMotion();

  const [quantity, setQuantity] = useState<number>(1);
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [addedCount, setAddedCount] = useState<number | null>(null);
  const [quote, setQuote] = useState<ShippingQuoteResponse>(() =>
    getMockShippingQuote(1),
  );

  const touchStartXRef = useRef<number | null>(null);
  const paatiRef = useRef<PaatiRigRefs | null>(null);
  const flyingBottleRef = useRef<SVGSVGElement | null>(null);

  const { triggerThrow } = useAddToBagThrow({
    paatiRef,
    flyingBottleRef,
  });

  // Shop page focuses on the individual Authentic Aroma 100 ml product: single bottle + Thodakkam creative + 4 care slides
  const slides = getPackGallery(singlePack);
  const safeSlideIndex = Math.min(slideIndex, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeSlideIndex] ?? slides[0]!;

  useEffect(() => {
    let active = true;
    fetchProductsApi()
      .then((products) => {
        if (active && products[0]) {
          setProduct(products[0]);
        }
      })
      .catch(() => {
        // Keep fallback product snapshot if local API is offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setQuote(getMockShippingQuote(quantity));
    fetchShippingQuoteApi({
      productId: product.id,
      quantity,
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
    return () => {
      active = false;
    };
  }, [product.id, quantity]);

  useEffect(() => {
    const rig = paatiRef.current;
    if (!rig) {
      return;
    }
    poseToGsap(rig, 'present-bottle', reducedMotion ? 0 : 0.3);
    applyExpression(rig, 'proud', reducedMotion ? 0 : 0.25);
    return startAmbientLife(rig, reducedMotion);
  }, [reducedMotion]);

  const handlePrevSlide = () => {
    setSlideIndex((prev) => (prev <= 0 ? slides.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setSlideIndex((prev) => (prev >= slides.length - 1 ? 0 : prev + 1));
  };

  const handleGalleryKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handlePrevSlide();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleNextSlide();
    }
  };

  const handleAdd = () => {
    triggerThrow(() => {
      addToCart(quantity);
    });
    setAddedCount(quantity);
  };

  return (
    <main id="main-content" className="wrap screen">
      <div className="shopgrid">
        {/* Left: Structured Square Product Gallery + Paati Throw Companion */}
        <div>
          <div
            className="thuli-shop-gallery"
            tabIndex={0}
            role="region"
            aria-label="Authentic Aroma 100 ml product gallery"
            onKeyDown={handleGalleryKeyDown}
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const startX = touchStartXRef.current;
              const endX = e.changedTouches[0]?.clientX ?? null;
              touchStartXRef.current = null;
              if (startX === null || endX === null) return;
              const delta = endX - startX;
              if (Math.abs(delta) > 40) {
                if (delta < 0) handleNextSlide();
                else handlePrevSlide();
              }
            }}
          >
            <div className="thuli-gallery-main">
              <img src={currentSlide.src} alt={currentSlide.alt} />
            </div>

            {currentSlide.caption && (
              <p className="caption" style={{ margin: 0 }}>
                <strong>{currentSlide.label}:</strong> {currentSlide.caption}
              </p>
            )}

            <div className="thuli-gallery-controls">
              <button
                type="button"
                className="thuli-gallery-nav-btn"
                onClick={handlePrevSlide}
                aria-label="Previous gallery image"
              >
                ← Prev
              </button>
              <span className="caption" aria-live="polite">
                {safeSlideIndex + 1} / {slides.length} · {currentSlide.label}
              </span>
              <button
                type="button"
                className="thuli-gallery-nav-btn"
                onClick={handleNextSlide}
                aria-label="Next gallery image"
              >
                Next →
              </button>
            </div>

            <div
              className="thuli-gallery-thumbs"
              role="group"
              aria-label="Product gallery thumbnails"
            >
              {slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  className={`thuli-gallery-thumb${idx === safeSlideIndex ? ' is-active' : ''}`}
                  onClick={() => setSlideIndex(idx)}
                  aria-label={slide.label}
                  aria-pressed={idx === safeSlideIndex}
                >
                  <img src={slide.src} alt={slide.alt} loading="lazy" />
                </button>
              ))}
            </div>
          </div>

          <div className="thuli-paati-throw-dock">
            <div className="thuli-product-paati">
              <PaatiRig
                ref={paatiRef}
                showBottle
                interactiveEyeTrack
                className="thuli-rig"
                ariaLabel={`Paati presenting ${quantity === 2 ? 'two bottles' : 'a bottle'} of 100 ml Authentic Aroma`}
              />
            </div>
            <div>
              <strong>Paati packs your bottle</strong>
              <p className="caption" style={{ margin: '4px 0 0' }}>
                {quantity} × {product.volumeMl} ml Authentic Aroma. Click Add to
                bag to toss it into your bag.
              </p>
            </div>
            <div className="thuli-flying-bottle-layer" aria-hidden="true">
              <FlyingBottleSvg
                ref={flyingBottleRef}
                className="thuli-flying-bottle"
              />
            </div>
          </div>
        </div>

        {/* Right: Individual Product Details & Purchase Controls + Link to Combos */}
        <div>
          <p className="tiny">Hair care · {product.volumeMl} ml</p>
          <h1>
            Authentic
            <br />
            Aroma.
          </h1>
          <p className="details">
            {product.name} · {product.volumeMl} ml. {product.disclaimer}
          </p>
          <p className="price">{formatPaise(product.pricePaise)}</p>

          <div className="hero-actions">
            <div className="stepper" role="group" aria-label="Select bottle quantity">
              <button
                type="button"
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
              >
                −
              </button>
              <span aria-live="polite">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((prev) => Math.min(10, prev + 1))}
                aria-label="Increase quantity"
                disabled={quantity >= 10}
              >
                +
              </button>
            </div>
            <button type="button" className="btn" onClick={handleAdd}>
              Add to bag
            </button>
          </div>

          {addedCount !== null && (
            <div className="thuli-added-feedback" role="status" aria-live="polite">
              <span>
                Added {addedCount} bottle{addedCount === 1 ? '' : 's'} to your bag
                ({cartQuantity} total).
              </span>
              <CinematicLink className="btn white" to="/cart">
                View bag
              </CinematicLink>
            </div>
          )}

          <p className="caption">
            Tamil Nadu shipping is ₹60 per parcel for 1–2 bottles.
          </p>

          {!quote.serviceable && quantity >= 3 && (
            <p className="notice warn" role="status">
              <strong>3+ bottles:</strong> {quote.message} {SUPPORT_CONTACT_NOTE}
            </p>
          )}

          <div
            className="panel yellow"
            style={{ marginTop: '20px', padding: '20px' }}
          >
            <p className="tiny" style={{ margin: '0 0 6px' }}>
              <span lang="ta">தொடக்கம் · அன்பு · நலம்</span>
            </p>
            <strong style={{ display: 'block', fontSize: '20px' }}>
              Looking for multi-bottle packs?
            </strong>
            <p className="caption" style={{ margin: '6px 0 14px' }}>
              Explore Anbu Duo (₹489) and Nalam Trio (₹699) on our dedicated
              Combos page.
            </p>
            <CinematicLink className="btn" to="/combos">
              Explore Combos
            </CinematicLink>
          </div>

          <p className="notice warn">{PHASE1_SIMULATION_NOTICE}</p>
        </div>
      </div>
    </main>
  );
}
