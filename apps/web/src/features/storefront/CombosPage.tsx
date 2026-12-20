import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { ProductDto, ShippingQuoteResponse } from '@thuli/types';
import {
  fetchProductsApi,
  fetchShippingQuoteApi,
} from '../../lib/apiClient';
import {
  getPackGallery,
  LAUNCH_PACKS,
  type LaunchPack,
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

function resolveComboPack(param: string | null): LaunchPack {
  if (param === 'anbu-duo' || param === '2') return LAUNCH_PACKS[1]!;
  if (param === 'nalam-trio' || param === '3') return LAUNCH_PACKS[2]!;
  return LAUNCH_PACKS[0]!;
}

export function CombosPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [product, setProduct] = useState<ProductDto>(() => getMockProduct());
  const { addToCart, cartQuantity } = useCart();
  const reducedMotion = useReducedMotion();

  const [selectedPack, setSelectedPack] = useState<LaunchPack>(() =>
    resolveComboPack(searchParams.get('pack')),
  );
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [addedPackName, setAddedPackName] = useState<string | null>(null);
  const [quote, setQuote] = useState<ShippingQuoteResponse>(() =>
    getMockShippingQuote(selectedPack.bottleCount),
  );

  const touchStartXRef = useRef<number | null>(null);
  const paatiRef = useRef<PaatiRigRefs | null>(null);
  const flyingBottleRef = useRef<SVGSVGElement | null>(null);

  const { triggerThrow } = useAddToBagThrow({
    paatiRef,
    flyingBottleRef,
  });

  // Combos page leads with the Funky Catalogue V2 creative artwork, then clean packshot + 4 care slides
  const rawSlides = getPackGallery(selectedPack);
  const slides =
    rawSlides.length >= 2
      ? [rawSlides[1]!, rawSlides[0]!, ...rawSlides.slice(2)]
      : rawSlides;
  const safeSlideIndex = Math.min(slideIndex, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeSlideIndex] ?? slides[0]!;

  useEffect(() => {
    const param = searchParams.get('pack');
    if (param) {
      setSelectedPack(resolveComboPack(param));
      setSlideIndex(0);
    }
  }, [searchParams]);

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
    setQuote(getMockShippingQuote(selectedPack.bottleCount));
    fetchShippingQuoteApi({
      productId: product.id,
      quantity: selectedPack.bottleCount,
      pinCode: '600001',
      state: 'Tamil Nadu',
    })
      .then((liveQuote) => {
        if (active) {
          setQuote(liveQuote);
        }
      })
      .catch(() => {
        // Keep deterministic fallback quote
      });
    return () => {
      active = false;
    };
  }, [product.id, selectedPack.bottleCount]);

  useEffect(() => {
    const rig = paatiRef.current;
    if (!rig) {
      return;
    }
    poseToGsap(
      rig,
      selectedPack.bottleCount >= 2 ? 'pack-parcel' : 'present-bottle',
      reducedMotion ? 0 : 0.3,
    );
    applyExpression(
      rig,
      selectedPack.bottleCount === 3 ? 'excited' : 'proud',
      reducedMotion ? 0 : 0.25,
    );
    return startAmbientLife(rig, reducedMotion);
  }, [selectedPack.bottleCount, reducedMotion]);

  const handleSelectPack = (pack: LaunchPack) => {
    setSelectedPack(pack);
    setSlideIndex(0);
    setSearchParams({ pack: String(pack.bottleCount) });
  };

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

  const handleAddPack = (pack: LaunchPack) => {
    setSelectedPack(pack);
    triggerThrow(() => {
      addToCart(pack.bottleCount);
    });
    setAddedPackName(`${pack.name} (${pack.bottleCount} × ${pack.volumeMlPerBottle} ml)`);
  };

  return (
    <main id="main-content" className="wrap screen">
      <div style={{ marginBottom: '28px' }}>
        <p className="tiny">
          <span lang="ta">தொடக்கம் · அன்பு · நலம்</span> · Authentic Aroma 100 ml
        </p>
        <h1>THULI Combos.</h1>
        <p className="intro">
          Three Tamil-inspired ways to bring Authentic Aroma home — from your
          first bottle to the three-bottle Nalam Trio.
        </p>
      </div>

      <div className="shopgrid">
        {/* Left: Funky Catalogue V2 Creative + Clean Packshot + 4 Care Slides */}
        <div>
          <div
            className="thuli-shop-gallery"
            tabIndex={0}
            role="region"
            aria-label={`${selectedPack.name} combo gallery`}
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
                aria-label="Previous combo gallery image"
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
                aria-label="Next combo gallery image"
              >
                Next →
              </button>
            </div>

            <div
              className="thuli-gallery-thumbs"
              role="group"
              aria-label="Combo gallery thumbnails"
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
                ariaLabel={`Paati grouping ${selectedPack.name}`}
              />
            </div>
            <div>
              <strong>
                Paati groups {selectedPack.bottleCount}{' '}
                {selectedPack.bottleCount === 1 ? 'bottle' : 'bottles'}
              </strong>
              <p className="caption" style={{ margin: '4px 0 0' }}>
                {selectedPack.name} ({selectedPack.bottleCount} × {product.volumeMl} ml).
                Add directly to your bag with one click.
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

        {/* Right: Combo Selection, Comparator Pricing & Purchase Controls */}
        <div>
          <p className="tiny">
            <span lang="ta">{selectedPack.tamilName}</span> · {selectedPack.bottleCount} ×{' '}
            {product.volumeMl} ml
          </p>
          <h2 style={{ marginTop: 0 }}>{selectedPack.name}</h2>
          <p className="details">
            {selectedPack.description} {product.disclaimer}
          </p>

          <div
            className="thuli-pack-selector"
            role="radiogroup"
            aria-label="Choose THULI combo pack"
          >
            {LAUNCH_PACKS.map((pack) => {
              const isSelected = pack.id === selectedPack.id;
              return (
                <button
                  key={pack.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`thuli-pack-option${isSelected ? ' is-selected' : ''}`}
                  onClick={() => handleSelectPack(pack)}
                >
                  <span className="caption" lang="ta">
                    {pack.tamilName}
                    {pack.badge ? ` · ${pack.badge}` : ''}
                  </span>
                  <strong>{pack.name}</strong>
                  <span>
                    {formatPaise(pack.offerPricePaise)} · {pack.bottleCount} × 100 ml
                  </span>
                </button>
              );
            })}
          </div>

          <div className="thuli-pack-pricing" style={{ marginBottom: '12px' }}>
            <span className="price" style={{ margin: 0 }}>
              {formatPaise(selectedPack.offerPricePaise)}
            </span>
            {selectedPack.comparatorLabel && (
              <span className="thuli-pack-strike">
                {formatPaise(selectedPack.regularPricePaise)}
              </span>
            )}
          </div>
          {selectedPack.comparatorLabel && (
            <p className="caption" style={{ marginTop: 0 }}>
              Compared with {selectedPack.comparatorLabel} (
              {formatPaise(selectedPack.effectivePerBottlePaise)} / bottle)
            </p>
          )}

          <div className="hero-actions" style={{ marginTop: '18px' }}>
            <button
              type="button"
              className="btn"
              onClick={() => handleAddPack(selectedPack)}
            >
              Add {selectedPack.name} to bag
            </button>
            <CinematicLink className="btn white" to="/product/authentic-aroma">
              Single bottle page
            </CinematicLink>
          </div>

          {addedPackName && (
            <div className="thuli-added-feedback" role="status" aria-live="polite">
              <span>
                Added {addedPackName} to your bag ({cartQuantity} total).
              </span>
              <CinematicLink className="btn white" to="/cart">
                View bag
              </CinematicLink>
            </div>
          )}

          <p className="caption">
            Tamil Nadu shipping is ₹60 per parcel for 1–2 bottles.
          </p>

          {!quote.serviceable && selectedPack.bottleCount >= 3 && (
            <p className="notice warn" role="status">
              <strong>3+ bottles:</strong> {quote.message} {SUPPORT_CONTACT_NOTE}
            </p>
          )}

          <p className="notice warn">{PHASE1_SIMULATION_NOTICE}</p>
        </div>
      </div>

      {/* 3-Column Launch Comparison */}
      <section
        className="thuli-catalogue-section"
        aria-labelledby="combos-compare-heading"
      >
        <div className="thuli-catalogue-head">
          <div>
            <p className="tiny">Compare all three launch packs</p>
            <h2 id="combos-compare-heading">
              <span lang="ta">தொடக்கம் · அன்பு · நலம்</span>
            </h2>
          </div>
        </div>

        <div className="thuli-catalogue-grid">
          {LAUNCH_PACKS.map((pack) => (
            <article
              key={pack.id}
              className={`thuli-pack-card${pack.badge ? ' is-featured' : ''}`}
            >
              <div>
                <div className="thuli-pack-photo">
                  <img
                    src={pack.promoCreative}
                    alt={pack.promoCreativeAlt}
                    loading="lazy"
                  />
                </div>
                <div className="thuli-pack-top" style={{ marginTop: '14px' }}>
                  <span className="thuli-pack-tamil" lang="ta">
                    {pack.tamilName}
                  </span>
                  {pack.badge && (
                    <span className="thuli-pack-badge">{pack.badge}</span>
                  )}
                </div>
                <h3 className="thuli-pack-title">{pack.name}</h3>
                <p className="caption">
                  {pack.bottleCount} × {pack.volumeMlPerBottle} ml · {pack.description}
                </p>
              </div>

              <div>
                <div className="thuli-pack-pricing">
                  <span className="thuli-pack-price">
                    {formatPaise(pack.offerPricePaise)}
                  </span>
                  {pack.comparatorLabel && (
                    <span className="thuli-pack-strike">
                      {formatPaise(pack.regularPricePaise)}
                    </span>
                  )}
                </div>
                <p className="caption" style={{ marginTop: '6px' }}>
                  {pack.comparatorLabel ? `${pack.comparatorLabel} · ` : ''}
                  {formatPaise(pack.effectivePerBottlePaise)} / bottle
                </p>
                <div className="hero-actions" style={{ marginTop: '12px' }}>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => handleAddPack(pack)}
                  >
                    Add {pack.bottleCount} {pack.bottleCount === 1 ? 'bottle' : 'bottles'}
                  </button>
                  <button
                    type="button"
                    className="btn white"
                    onClick={() => {
                      handleSelectPack(pack);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    Inspect
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
