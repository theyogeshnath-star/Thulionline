import { useEffect, useRef } from 'react';
import { playScooterRideCycle } from '../character-actions/actions';
import { useInViewPause, useReducedMotion } from '../hooks';
import { SeatedScooterRig, type SeatedScooterRigRefs } from '../rigs/ScooterRig';
import { TamilTownRig, type TamilTownRigRefs } from '../rigs/TamilTownRig';

export interface ScooterTrackSceneProps {
  className?: string;
  ariaLabel?: string;
}

/**
 * Decorative Tamil town scooter dispatch scene: unified SeatedScooterRig (Paati seated
 * on the retro yellow scooter with parcel on the rear rack) riding across TamilTownRig,
 * paused automatically when outside the viewport.
 */
export function ScooterTrackScene({
  className,
  ariaLabel = 'Decorative illustration of Paati riding a yellow delivery scooter through a Tamil town',
}: ScooterTrackSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const scooterRef = useRef<SeatedScooterRigRefs | null>(null);
  const townRef = useRef<TamilTownRigRefs | null>(null);
  const rideTlRef = useRef<gsap.core.Timeline | null>(null);

  const isPaused = useInViewPause(containerRef);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const scooterRig = scooterRef.current;
    const townRig = townRef.current;
    if (!scooterRig || reducedMotion) {
      return;
    }

    const rideTl = playScooterRideCycle(scooterRig, townRig ?? undefined);
    rideTlRef.current = rideTl;

    return () => {
      rideTl.kill();
      rideTlRef.current = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    const tl = rideTlRef.current;
    if (!tl) {
      return;
    }
    if (isPaused || reducedMotion) {
      tl.pause();
    } else {
      tl.play();
    }
  }, [isPaused, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`thuli-scene thuli-scooter-scene${className ? ` ${className}` : ''}`}
      role="img"
      aria-label={ariaLabel}
    >
      <div className="thuli-scooter-backdrop" aria-hidden="true">
        <TamilTownRig
          ref={townRef}
          showImpactFx={false}
          className="thuli-scooter-town"
        />
      </div>
      <div className="thuli-scooter-rider">
        <div className="thuli-scooter-vehicle">
          <SeatedScooterRig
            ref={scooterRef}
            className="thuli-rig"
            ariaLabel="Paati riding yellow delivery scooter"
          />
        </div>
      </div>
    </div>
  );
}
