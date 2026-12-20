import { useEffect, useRef } from 'react';
import {
  playStorytellingCycle,
  startAmbientLife,
} from '../character-actions/actions';
import { applyExpression } from '../expressions/expressions';
import { useInViewPause, useReducedMotion } from '../hooks';
import { poseToGsap } from '../poses/poses';
import { ChildrenRig, type ChildrenRigRefs } from '../rigs/ChildrenRig';
import { PaatiRig, type PaatiRigRefs } from '../rigs/PaatiRig';
import { TamilTownRig } from '../rigs/TamilTownRig';

export interface StoryNarrateSceneProps {
  className?: string;
  ariaLabel?: string;
}

/**
 * Minimal Tamil environment (TamilTownRig kolam & brass lamp + PaatiRig + ChildrenRig)
 * running coordinated storytelling and ambient life, paused automatically off-screen.
 */
export function StoryNarrateScene({
  className,
  ariaLabel = 'Paati narrating her traditional Tamil hair care story to two seated children beside a kolam and brass lamp',
}: StoryNarrateSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const paatiRef = useRef<PaatiRigRefs | null>(null);
  const childrenRef = useRef<ChildrenRigRefs | null>(null);
  const storyTlRef = useRef<gsap.core.Timeline | null>(null);

  const isPaused = useInViewPause(containerRef);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const paatiRig = paatiRef.current;
    const childrenRig = childrenRef.current;
    if (!paatiRig || !childrenRig) {
      return;
    }

    if (reducedMotion) {
      poseToGsap(paatiRig, 'story-gesture', 0);
      applyExpression(paatiRig, 'storytelling', 0);
      return;
    }

    const storyTl = playStorytellingCycle(paatiRig, childrenRig);
    storyTlRef.current = storyTl;
    const stopAmbient = startAmbientLife(paatiRig, reducedMotion);

    return () => {
      stopAmbient();
      storyTl.kill();
      storyTlRef.current = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    const tl = storyTlRef.current;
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
      className={`thuli-scene thuli-story-scene${className ? ` ${className}` : ''}`}
      role="img"
      aria-label={ariaLabel}
    >
      <div className="thuli-story-backdrop" aria-hidden="true">
        <TamilTownRig showImpactFx={false} className="thuli-story-town" />
      </div>
      <div className="thuli-story-characters">
        <div className="thuli-story-paati">
          <PaatiRig
            ref={paatiRef}
            showBottle={false}
            className="thuli-rig"
            ariaLabel="Paati gesturing while telling a story"
          />
        </div>
        <div className="thuli-story-kids">
          <ChildrenRig
            ref={childrenRef}
            className="thuli-rig"
            ariaLabel="Two Tamil children listening attentively on a woven mat"
          />
        </div>
      </div>
    </div>
  );
}
