import { useCallback, useEffect, useRef, useState } from 'react';
import { playSuperheroLanding } from '../character-actions/actions';
import { useReducedMotion } from '../hooks';
import { resetRigToNeutral } from '../poses/poses';
import { PaatiRig, type PaatiRigRefs } from '../rigs/PaatiRig';
import { withFailSafeTimeout } from '../utils/performance';

export const SUPERHERO_SEEN_STORAGE_KEY = 'thuli_superhero_seen_v1';
const SUPERHERO_MAX_DURATION_MS = 4000;

export interface SuperheroOpeningProps {
  forceOpen?: boolean;
  onComplete?: () => void;
}

function hasSeenIntro(): boolean {
  if (typeof window === 'undefined') {
    return true;
  }
  try {
    return window.sessionStorage.getItem(SUPERHERO_SEEN_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function markIntroSeen(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.sessionStorage.setItem(SUPERHERO_SEEN_STORAGE_KEY, '1');
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

/**
 * Full-viewport ~3.0s (capped at 4.0s) minimal sunrise-yellow superhero opening:
 * Paati holds the 100 ml bottle, crouches (0.00-0.40s), leaps cleanly off the top
 * (0.40-1.10s), descends from above (1.10-1.80s), lands on the ground plane at y=528
 * (1.80-2.15s), absorbs impact with dust clouds & impact rings (2.15-2.50s),
 * recovers to hero-idle, fades cleanly, and dissolves the yellow backdrop (2.50-3.00s).
 */
export function SuperheroOpening({
  forceOpen = false,
  onComplete,
}: SuperheroOpeningProps) {
  const reducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState<boolean>(() => {
    if (forceOpen) {
      return true;
    }
    return !hasSeenIntro();
  });
  const [isRevealing, setIsRevealing] = useState<boolean>(false);

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const paatiWrapperRef = useRef<HTMLDivElement | null>(null);
  const kickerRef = useRef<HTMLDivElement | null>(null);
  const groundPlaneRef = useRef<SVGSVGElement | null>(null);
  const groundShadowRef = useRef<SVGEllipseElement | null>(null);
  const dustCloudsRef = useRef<SVGGElement | null>(null);
  const impactRingsRef = useRef<SVGGElement | null>(null);
  const paatiRef = useRef<PaatiRigRefs | null>(null);
  const completedRef = useRef<boolean>(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finishSequence = useCallback(() => {
    if (completedRef.current) {
      return;
    }
    completedRef.current = true;
    markIntroSeen();
    setIsRevealing(true);
    setIsOpen(false);
    onCompleteRef.current?.();
  }, []);

  useEffect(() => {
    if (forceOpen) {
      completedRef.current = false;
      setIsRevealing(false);
      setIsOpen(true);
    }
  }, [forceOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (reducedMotion) {
      finishSequence();
      return;
    }

    const paatiRig = paatiRef.current;
    if (!paatiRig) {
      const fallback = withFailSafeTimeout(200, finishSequence);
      return fallback;
    }

    const tl = playSuperheroLanding(
      paatiRig,
      {
        dustClouds: dustCloudsRef.current,
        impactRings: impactRingsRef.current,
        groundShadow: groundShadowRef.current,
      },
      () => {
        setIsRevealing(true);
      },
      {
        overlay: overlayRef.current,
        paatiWrapper: paatiWrapperRef.current,
        kicker: kickerRef.current,
        groundPlane: groundPlaneRef.current,
      },
    );

    tl.call(finishSequence, undefined, 3.0);

    const cancelFailSafe = withFailSafeTimeout(
      SUPERHERO_MAX_DURATION_MS,
      finishSequence,
    );

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        finishSequence();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      cancelFailSafe();
      tl.kill();
      resetRigToNeutral(paatiRig);
    };
  }, [isOpen, reducedMotion, finishSequence]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      ref={overlayRef}
      className={`thuli-superhero-overlay${isRevealing ? ' is-revealing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Thuli Paati opening sequence"
    >
      <div className="thuli-superhero-stage">
        <div ref={kickerRef} className="thuli-superhero-kicker">
          <span>THULI.</span>
          <span lang="ta">துளி.</span>
        </div>

        <div className="thuli-superhero-actor-frame">
          <svg
            ref={groundPlaneRef}
            className="thuli-superhero-ground-svg"
            viewBox="0 -25 600 585"
            fill="none"
            aria-hidden="true"
          >
            {/* Subtle road ground bar + crisp ground line at exact feet contact y = 528 */}
            <rect
              x="-240"
              y="528"
              width="1080"
              height="10"
              rx="5"
              fill="#161616"
              opacity="0.12"
            />
            <line
              x1="-240"
              y1="528"
              x2="840"
              y2="528"
              stroke="#161616"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Responsive ground shadow anchored at feet contact (304, 528) */}
            <ellipse
              ref={groundShadowRef}
              cx="304"
              cy="528"
              rx="159"
              ry="12"
              fill="#161616"
              opacity="0.14"
              style={{ transformOrigin: '304px 528px' }}
            />

            {/* Subtle impact rings radiating from exact feet contact point */}
            <g
              ref={impactRingsRef}
              opacity="0"
              style={{ transformOrigin: '304px 528px' }}
            >
              <ellipse
                cx="304"
                cy="528"
                rx="96"
                ry="11"
                stroke="#161616"
                strokeWidth="3.5"
              />
              <ellipse
                cx="304"
                cy="528"
                rx="150"
                ry="16"
                stroke="#161616"
                strokeWidth="2.5"
                strokeDasharray="10 8"
                opacity="0.68"
              />
            </g>

            {/* Dust clouds expanding from exact feet contact point (y = 528) */}
            <g
              ref={dustCloudsRef}
              opacity="0"
              style={{ transformOrigin: '304px 528px' }}
            >
              <path
                d="M190 528c-22 0-34-14-24-28 8-12 24-11 32-3 10-12 28-8 34 6 6 12-4 25-20 25Z"
                fill="#ffffff"
                stroke="#161616"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M418 528c22 0 34-14 24-28-8-12-24-11-32-3-10-12-28-8-34 6-6 12 4 25 20 25Z"
                fill="#ffffff"
                stroke="#161616"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <circle
                cx="148"
                cy="516"
                r="8"
                fill="#ffffff"
                stroke="#161616"
                strokeWidth="2.5"
              />
              <circle
                cx="460"
                cy="516"
                r="8"
                fill="#ffffff"
                stroke="#161616"
                strokeWidth="2.5"
              />
            </g>
          </svg>

          <div ref={paatiWrapperRef} className="thuli-superhero-paati">
            <PaatiRig
              ref={paatiRef}
              showBottle
              className="thuli-rig"
              ariaLabel="Paati leaping with the 100 ml Authentic Aroma bottle"
            />
          </div>
        </div>
      </div>

      <button
        type="button"
        className="thuli-skip-intro-btn"
        onClick={finishSequence}
      >
        Skip Intro <span aria-hidden="true">· Esc</span>
      </button>
    </div>
  );
}
