import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { playRunCycle, playWalkCycle } from '../character-actions/actions';
import { applyExpression } from '../expressions/expressions';
import { poseToGsap, resetRigToNeutral } from '../poses/poses';
import type { PaatiRigRefs } from '../rigs/PaatiRig';
import { registerGsapPlugins } from '../utils/performance';

export interface HomeScrollChoreographyOptions {
  shopSectionRef: RefObject<HTMLElement | null>;
  shopPaatiRef: RefObject<PaatiRigRefs | null>;
  storySectionRef: RefObject<HTMLElement | null>;
  storyPaatiRef: RefObject<PaatiRigRefs | null>;
  reducedMotion: boolean;
}

/**
 * Natural scroll-triggered character choreography for HomePage.
 * Never hijacks scroll, never uses `pin: true` or scroll snapping.
 * Uses `toggleActions: 'play none none reverse'` so Paati enters naturally
 * as each section enters the viewport.
 */
export function useHomeScrollChoreography({
  shopSectionRef,
  shopPaatiRef,
  storySectionRef,
  storyPaatiRef,
  reducedMotion,
}: HomeScrollChoreographyOptions): void {
  useEffect(() => {
    registerGsapPlugins();

    const shopEl = shopSectionRef.current;
    const shopRig = shopPaatiRef.current;
    const storyEl = storySectionRef.current;
    const storyRig = storyPaatiRef.current;

    if (reducedMotion) {
      if (shopRig) {
        if (shopRig.root) {
          gsap.set(shopRig.root, { x: 0, opacity: 1 });
        }
        poseToGsap(shopRig, 'present-bottle', 0);
        applyExpression(shopRig, 'proud', 0);
      }
      if (storyRig) {
        if (storyRig.root) {
          gsap.set(storyRig.root, { x: 0, opacity: 1 });
        }
        poseToGsap(storyRig, 'story-gesture', 0);
        applyExpression(storyRig, 'storytelling', 0);
      }
      return;
    }

    const ctx = gsap.context(() => {
      if (shopEl && shopRig?.root) {
        const shopRun = playRunCycle(shopRig);
        shopRun.pause();

        const shopTl = gsap.timeline({
          scrollTrigger: {
            trigger: shopEl,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        });

        shopTl
          .call(() => {
            shopRun.play();
          })
          .fromTo(
            shopRig.root,
            { x: -72, opacity: 0.25 },
            { x: 0, opacity: 1, duration: 0.55, ease: 'power2.out' },
          )
          .call(() => {
            shopRun.pause();
          })
          .add(poseToGsap(shopRig, 'present-bottle', 0.35, 'back.out(1.4)'))
          .add(applyExpression(shopRig, 'proud', 0.25), '<');
      }

      if (storyEl && storyRig?.root) {
        const storyWalk = playWalkCycle(storyRig);
        storyWalk.pause();

        const storyTl = gsap.timeline({
          scrollTrigger: {
            trigger: storyEl,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        });

        storyTl
          .call(() => {
            storyWalk.play();
          })
          .fromTo(
            storyRig.root,
            { x: 64, opacity: 0.25 },
            { x: 0, opacity: 1, duration: 0.6, ease: 'power2.out' },
          )
          .call(() => {
            storyWalk.pause();
          })
          .add(poseToGsap(storyRig, 'story-gesture', 0.38, 'power2.out'))
          .add(applyExpression(storyRig, 'storytelling', 0.28), '<');
      }
    });

    return () => {
      ctx.revert();
      if (shopRig) {
        resetRigToNeutral(shopRig);
      }
      if (storyRig) {
        resetRigToNeutral(storyRig);
      }
      ScrollTrigger.refresh();
    };
  }, [
    shopSectionRef,
    shopPaatiRef,
    storySectionRef,
    storyPaatiRef,
    reducedMotion,
  ]);
}
