import { useEffect, useRef } from 'react';
import {
  playPackingCycle,
  startAmbientLife,
} from '../character-actions/actions';
import { applyExpression } from '../expressions/expressions';
import { useInViewPause, useReducedMotion } from '../hooks';
import { poseToGsap } from '../poses/poses';
import { PaatiRig, type PaatiRigRefs } from '../rigs/PaatiRig';
import { ParcelBoxRig, type ParcelBoxRigRefs } from '../rigs/ShopPropsRig';

export interface CartPackSceneProps {
  count: number;
  className?: string;
  ariaLabel?: string;
}

/**
 * Paati packing `count` Thuli bottles into the Neo-Brutalist parcel box,
 * paused automatically when scrolled out of view.
 */
export function CartPackScene({
  count,
  className,
  ariaLabel,
}: CartPackSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const paatiRef = useRef<PaatiRigRefs | null>(null);
  const parcelRef = useRef<ParcelBoxRigRefs | null>(null);
  const packTlRef = useRef<gsap.core.Timeline | null>(null);

  const isPaused = useInViewPause(containerRef);
  const reducedMotion = useReducedMotion();

  const safeCount = Math.max(1, Math.min(4, count));

  useEffect(() => {
    const paatiRig = paatiRef.current;
    const parcelRig = parcelRef.current;
    if (!paatiRig || !parcelRig) {
      return;
    }

    if (reducedMotion) {
      poseToGsap(paatiRig, 'pack-parcel', 0);
      applyExpression(paatiRig, 'happy', 0);
      return;
    }

    const packTl = playPackingCycle(paatiRig, parcelRig, safeCount);
    packTlRef.current = packTl;
    const stopAmbient = startAmbientLife(paatiRig, reducedMotion);

    return () => {
      stopAmbient();
      packTl.kill();
      packTlRef.current = null;
    };
  }, [safeCount, reducedMotion]);

  useEffect(() => {
    const tl = packTlRef.current;
    if (!tl) {
      return;
    }
    if (isPaused || reducedMotion) {
      tl.pause();
    } else {
      tl.play();
    }
  }, [isPaused, reducedMotion]);

  const resolvedLabel =
    ariaLabel ??
    `Paati packing ${count} bottle${count === 1 ? '' : 's'} of Thuli oil into a parcel box`;

  return (
    <div
      ref={containerRef}
      className={`thuli-scene thuli-pack-scene${className ? ` ${className}` : ''}`}
      role="img"
      aria-label={resolvedLabel}
    >
      <div className="thuli-pack-paati">
        <PaatiRig
          ref={paatiRef}
          showBottle={false}
          className="thuli-rig"
          ariaLabel="Paati packing your Thuli parcel"
        />
      </div>
      <div className="thuli-pack-box">
        <ParcelBoxRig
          ref={parcelRef}
          bottleCount={safeCount}
          className="thuli-rig"
          ariaLabel="Thuli parcel box"
        />
      </div>
    </div>
  );
}
