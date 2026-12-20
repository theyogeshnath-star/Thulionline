import { useCallback, useEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { playBottleThrow } from '../character-actions/actions';
import { useReducedMotion } from '../hooks';
import { resetRigToNeutral } from '../poses/poses';
import type { PaatiRigRefs } from '../rigs/PaatiRig';

export interface AddToBagThrowOptions {
  paatiRef: RefObject<PaatiRigRefs | null>;
  flyingBottleRef: RefObject<SVGSVGElement | null>;
}

export interface AddToBagThrowResult {
  triggerThrow: (onImmediateAdd: () => void) => void;
}

/**
 * Coordinates `playBottleThrow` from ProductPage -> `FlyingBottleSvg` parabolic
 * arc toward `[data-thuli-bag="true"]` in Header -> Bag bounce -> `happy` expression.
 * Never delays or duplicates `onImmediateAdd`.
 */
export function useAddToBagThrow({
  paatiRef,
  flyingBottleRef,
}: AddToBagThrowOptions): AddToBagThrowResult {
  const reducedMotion = useReducedMotion();
  const activeTlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const rig = paatiRef.current;
    const bottleEl = flyingBottleRef.current;
    return () => {
      activeTlRef.current?.kill();
      activeTlRef.current = null;
      if (bottleEl) {
        gsap.set(bottleEl, { opacity: 0, x: 0, y: 0, scale: 1, rotation: 0 });
      }
      if (rig) {
        resetRigToNeutral(rig);
      }
    };
  }, [paatiRef, flyingBottleRef]);

  const triggerThrow = useCallback(
    (onImmediateAdd: () => void) => {
      // Always update cart immediately without delaying or duplicating
      onImmediateAdd();

      if (reducedMotion) {
        return;
      }

      const paatiRig = paatiRef.current;
      const bottleEl = flyingBottleRef.current;
      const bagEl =
        typeof document !== 'undefined'
          ? document.querySelector('[data-thuli-bag="true"]')
          : null;

      if (!paatiRig || !bottleEl) {
        return;
      }

      activeTlRef.current?.kill();

      // Reset bottle to its neutral hand origin before measuring bounding rect
      gsap.set(bottleEl, { opacity: 1, x: 0, y: 0, scale: 1, rotation: -15 });

      const bottleRect = bottleEl.getBoundingClientRect();
      const bagRect = bagEl ? bagEl.getBoundingClientRect() : null;

      const startCenterX = bottleRect.left + bottleRect.width / 2;
      const startCenterY = bottleRect.top + bottleRect.height / 2;
      const targetCenterX = bagRect
        ? bagRect.left + bagRect.width / 2
        : startCenterX + 180;
      const targetCenterY = bagRect
        ? bagRect.top + bagRect.height / 2
        : startCenterY - 120;

      const rawDx = targetCenterX - startCenterX;
      const rawDy = targetCenterY - startCenterY;
      const dx = Number.isFinite(rawDx) ? rawDx : 180;
      const dy = Number.isFinite(rawDy) ? rawDy : -120;
      const arcPeakY =
        Math.min(0, dy) - Math.max(56, Math.min(140, Math.abs(dx) * 0.22));

      activeTlRef.current = playBottleThrow(paatiRig, bottleEl, bagEl, {
        dx,
        dy,
        arcPeakY,
      });
    },
    [paatiRef, flyingBottleRef, reducedMotion],
  );

  return { triggerThrow };
}
