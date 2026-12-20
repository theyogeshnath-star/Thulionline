import { useEffect, useRef } from 'react';
import { LAUNCH_PACKS } from '../../lib/catalogue';
import { formatPaise } from '../../lib/format';
import { getMockProduct } from '../../lib/mockApi';
import {
  CinematicLink,
  PaatiRig,
  ScooterTrackScene,
  startAmbientLife,
  useHomeScrollChoreography,
  useReducedMotion,
  useScrollProgress,
  type PaatiRigRefs,
} from '../../motion';
import { useCart } from './CartContext';

export interface HomePageProps {
  onReplayIntro?: () => void;
}

export function HomePage({ onReplayIntro }: HomePageProps) {
  const product = getMockProduct();
  const { addToCart } = useCart();
  const reducedMotion = useReducedMotion();

  const heroRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const motionRef = useRef<HTMLDivElement | null>(null);
  const heroPaatiRef = useRef<PaatiRigRefs | null>(null);

  const shopRef = useRef<HTMLElement | null>(null);
  const shopPaatiRef = useRef<PaatiRigRefs | null>(null);

  const storyRef = useRef<HTMLElement | null>(null);
  const storyPaatiRef = useRef<PaatiRigRefs | null>(null);

  const heroScroll = useScrollProgress(heroRef);

  useHomeScrollChoreography({
    shopSectionRef: shopRef,
    shopPaatiRef,
    storySectionRef: storyRef,
    storyPaatiRef,
    reducedMotion,
  });

  useEffect(() => {
    const cleanups: Array<() => void> = [];
    if (heroPaatiRef.current) {
      cleanups.push(startAmbientLife(heroPaatiRef.current, reducedMotion));
    }
    if (shopPaatiRef.current) {
      cleanups.push(startAmbientLife(shopPaatiRef.current, reducedMotion));
    }
    if (storyPaatiRef.current) {
      cleanups.push(startAmbientLife(storyPaatiRef.current, reducedMotion));
    }
    return () => {
      for (const stop of cleanups) {
        stop();
      }
    };
  }, [reducedMotion]);

  useEffect(() => {
    const stage = stageRef.current;
    const art = motionRef.current;
    if (!stage || !art) {
      return;
    }

    if (reducedMotion) {
      art.style.transform = 'rotate(-4deg)';
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return;
      }
      const x = ((event.clientX - rect.left - rect.width / 2) / rect.width) * 15;
      const y = ((event.clientY - rect.top - rect.height / 2) / rect.height) * 10;
      art.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(-4deg)`;
    };

    const handlePointerLeave = () => {
      art.style.transform = 'rotate(-4deg)';
    };

    stage.addEventListener('pointermove', handlePointerMove);
    stage.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      stage.removeEventListener('pointermove', handlePointerMove);
      stage.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [reducedMotion]);

  const titleDriftX = reducedMotion ? 0 : (heroScroll - 0.5) * -20;

  return (
    <main id="main-content">
      <div className="wrap">
        <section className="hero" ref={heroRef} aria-label="Hero">
          <div className="hero-kicker">
            <span>HAIR CARE, WITH TAMIL ROOTS.</span>
            <span lang="ta">வணக்கம்!</span>
          </div>

          <h1
            className="giant"
            style={
              reducedMotion
                ? undefined
                : { transform: `translate3d(${titleDriftX}px, 0, 0)` }
            }
          >
            <span className="thuli-kinetic-word" style={{ animationDelay: '0ms' }}>
              OLD
            </span>{' '}
            <span className="thuli-kinetic-word" style={{ animationDelay: '80ms' }}>
              ROOTS.
            </span>
            <span className="second">
              <span className="thuli-kinetic-word" style={{ animationDelay: '160ms' }}>
                NEW
              </span>{' '}
              <span className="thuli-kinetic-word" style={{ animationDelay: '240ms' }}>
                ERA.
              </span>
            </span>
          </h1>

          <div className="hero-stage" ref={stageRef}>
            <div className="hero-copy">
              <span className="float-label">Paati approved!</span>
              <p className="intro">
                Meet Authentic Aroma. A little tradition in every drop of your
                everyday hair care ritual.
              </p>
              <CinematicLink className="btn" to="/product/authentic-aroma">
                Shop the oil · {formatPaise(product.pricePaise)}
              </CinematicLink>
            </div>

            <div className="hero-main" ref={motionRef}>
              <PaatiRig
                ref={heroPaatiRef}
                showBottle
                interactiveEyeTrack
                className="thuli-rig"
                ariaLabel="Tamil Paati in a yellow sari holding the 100 ml Authentic Aroma bottle"
              />
            </div>

            <div className="hero-side">
              <div className="stamp">
                FROM TAMIL
                <b>{product.volumeMl}ml</b>
                WITH LOVE
              </div>
              <div className="tamil" lang="ta">
                துளி.
              </div>
            </div>
          </div>

          <div className="hero-bottom">
            <strong>
              <span className="dot" aria-hidden="true" />
              AUTHENTIC AROMA / HAIR GROWTH OIL
            </strong>
            <div className="hero-bottom-actions">
              {onReplayIntro && (
                <button
                  type="button"
                  className="replay-intro-btn"
                  onClick={onReplayIntro}
                >
                  Replay intro
                </button>
              )}
              <span>Scroll to meet Paati</span>
            </div>
          </div>
        </section>
      </div>

      <div className="ticker" aria-hidden="true">
        <div>
          <span>✳</span> OLD ROOTS. NEW ERA. <span>✳</span> தமிழின் மணம்{' '}
          <span>✳</span> AUTHENTIC AROMA <span>✳</span> EVERYDAY CARE{' '}
          <span>✳</span> OLD ROOTS. NEW ERA. <span>✳</span> தமிழின் மணம்{' '}
          <span>✳</span> AUTHENTIC AROMA <span>✳</span> EVERYDAY CARE{' '}
          <span>✳</span> OLD ROOTS. NEW ERA. <span>✳</span> தமிழின் மணம்{' '}
          <span>✳</span> AUTHENTIC AROMA <span>✳</span> EVERYDAY CARE{' '}
          <span>✳</span> OLD ROOTS. NEW ERA. <span>✳</span> தமிழின் மணம்{' '}
          <span>✳</span> AUTHENTIC AROMA <span>✳</span> EVERYDAY CARE
        </div>
      </div>

      <section
        className="section wrap shopgrid"
        ref={shopRef}
        aria-labelledby="home-product-heading"
      >
        <div className="showcase-stage thuli-home-paati-stage">
          <PaatiRig
            ref={shopPaatiRef}
            showBottle
            interactiveEyeTrack
            className="thuli-rig"
            ariaLabel="Paati presenting the 100 ml Authentic Aroma bottle"
          />
        </div>
        <div>
          <p className="tiny">Our first product</p>
          <h2 id="home-product-heading">
            <span className="thuli-kinetic-word" style={{ animationDelay: '0ms' }}>
              Care
            </span>{' '}
            <span className="thuli-kinetic-word" style={{ animationDelay: '90ms' }}>
              starts
            </span>
            <br />
            <span className="thuli-kinetic-word" style={{ animationDelay: '180ms' }}>
              with
            </span>{' '}
            <span className="thuli-kinetic-word" style={{ animationDelay: '270ms' }}>
              a
            </span>{' '}
            <span className="thuli-kinetic-word" style={{ animationDelay: '360ms' }}>
              drop.
            </span>
          </h2>
          <p className="details">
            {product.name}. {product.subtitle}
          </p>
          <p className="price">
            {formatPaise(product.pricePaise)}{' '}
            <small className="caption">/ {product.volumeMl} ml</small>
          </p>
          <CinematicLink className="btn" to="/product/authentic-aroma">
            Shop Authentic Aroma
          </CinematicLink>
        </div>
      </section>

      <section
        className="section wrap thuli-catalogue-section"
        aria-labelledby="home-catalogue-heading"
      >
        <div className="thuli-catalogue-head">
          <div>
            <p className="tiny">Launch collection · 100 ml bottles</p>
            <h2 id="home-catalogue-heading">
              Pick your THULI ritual.
            </h2>
          </div>
          <CinematicLink className="btn white" to="/combos">
            Explore Combos
          </CinematicLink>
        </div>

        <div className="thuli-catalogue-grid">
          {LAUNCH_PACKS.map((pack) => (
            <article
              key={pack.id}
              className={`thuli-pack-card${pack.badge ? ' is-featured' : ''}`}
            >
              <div>
                <div className="thuli-pack-photo">
                  <img src={pack.promoCreative} alt={pack.promoCreativeAlt} loading="lazy" />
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
                  {formatPaise(pack.effectivePerBottlePaise)} / bottle ·{' '}
                  {pack.checkoutEnabled
                    ? '₹60 Tamil Nadu shipping'
                    : 'Shipping quote on request'}
                </p>
                <div className="hero-actions" style={{ marginTop: '12px' }}>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => addToCart(pack.bottleCount)}
                  >
                    Add {pack.bottleCount} {pack.bottleCount === 1 ? 'bottle' : 'bottles'}
                  </button>
                  <CinematicLink
                    className="btn white"
                    to={`/combos?pack=${pack.bottleCount}`}
                  >
                    View
                  </CinematicLink>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        className="section story"
        ref={storyRef}
        aria-labelledby="home-story-heading"
      >
        <div className="wrap">
          <div>
            <h2 id="home-story-heading">
              A little tradition.
              <br />
              <span className="accent">A lot of character.</span>
            </h2>
            <p>
              Inspired by Tamil roots and the everyday ritual of care. Paati is
              the spirited face of our brand — she welcomes, helps and
              celebrates every order.
            </p>
            <CinematicLink to="/our-story" className="btn">
              Get to know us
            </CinematicLink>
          </div>
          <div className="artwork">
            <PaatiRig
              ref={storyPaatiRef}
              showBottle={false}
              className="thuli-rig"
              ariaLabel="Paati gesturing warmly as she shares the story of Thuli"
            />
          </div>
        </div>
      </section>

      <section
        className="section wrap delivery-strip"
        aria-labelledby="home-delivery-heading"
      >
        <div className="delivery-strip-card">
          <div className="delivery-strip-copy">
            <p className="tiny">Tamil Nadu parcel dispatch</p>
            <h2 id="home-delivery-heading">
              From Paati&apos;s pot
              <br />
              to your doorstep.
            </h2>
            <p className="details">
              Follow your order status step-by-step with your tracking token.
            </p>
            <CinematicLink className="btn" to="/track">
              Track your parcel
            </CinematicLink>
          </div>
          <div className="delivery-strip-stage">
            <ScooterTrackScene ariaLabel="Decorative illustration of Paati riding a yellow scooter across a Tamil town backdrop" />
          </div>
        </div>
      </section>
    </main>
  );
}
