import gsap from 'gsap';
import { applyExpression } from '../expressions/expressions';
import { poseToGsap, resetRigToNeutral } from '../poses/poses';
import type { ChildrenRigRefs } from '../rigs/ChildrenRig';
import type { PaatiRigRefs } from '../rigs/PaatiRig';
import type { SeatedScooterRigRefs } from '../rigs/ScooterRig';
import type { ParcelBoxRigRefs } from '../rigs/ShopPropsRig';
import type { TamilTownRigRefs } from '../rigs/TamilTownRig';

export interface SuperheroFxRefs {
  dustClouds?: SVGGElement | null;
  impactRings?: SVGGElement | null;
  particles?: SVGGElement | null;
  groundShadow?: SVGEllipseElement | null;
}

export interface SuperheroStageRefs {
  overlay?: HTMLElement | null;
  paatiWrapper?: HTMLElement | null;
  kicker?: HTMLElement | null;
  groundPlane?: SVGSVGElement | null;
}

export interface BottleThrowTrajectory {
  dx: number;
  dy: number;
  arcPeakY: number;
}

/**
 * Exact 3.0s (3000ms) minimal superhero opening sequence:
 * 0.00-0.40s: Paati holds the bottle (proud -> crouch-anticipate + focused).
 * 0.40-1.10s: Jumps upward and exits cleanly through the top (-105vh), shadow shrinks/fades.
 * 1.10-1.80s: Descends naturally from above (superhero-rise -> rapid descent).
 * 1.80-2.15s: Feet contact ground plane (y: 0, superhero-land, excited) with zero float/penetration.
 * 2.15-2.50s: Knees absorb impact, dust clouds & impact rings expand from feet contact point.
 * 2.50-3.00s: Recovers to hero-idle (proud), fades superhero Paati (2.62s), dissolves backdrop (2.65-3.00s).
 */
export function playSuperheroLanding(
  rig: PaatiRigRefs,
  fxRefs?: SuperheroFxRefs,
  onRevealHome?: () => void,
  stageRefs?: SuperheroStageRefs,
): gsap.core.Timeline {
  resetRigToNeutral(rig);
  const tl = gsap.timeline();

  const paatiTarget = stageRefs?.paatiWrapper ?? rig.root;
  const overlayEl = stageRefs?.overlay ?? null;
  const kickerEl = stageRefs?.kicker ?? null;
  const groundPlaneEl = stageRefs?.groundPlane ?? null;
  const shadowTarget = fxRefs?.groundShadow ?? rig.shadow;

  if (fxRefs?.groundShadow && rig.shadow) {
    gsap.set(rig.shadow, { opacity: 0 });
  }
  if (overlayEl) {
    gsap.set(overlayEl, { opacity: 1 });
  }
  if (stageRefs?.paatiWrapper) {
    gsap.set(stageRefs.paatiWrapper, {
      y: 0,
      scale: 1,
      scaleX: 1,
      scaleY: 1,
      opacity: 1,
      transformOrigin: '50% 94%',
    });
  }
  if (kickerEl) {
    gsap.set(kickerEl, { opacity: 1, y: 0 });
  }
  if (groundPlaneEl) {
    gsap.set(groundPlaneEl, { opacity: 1 });
  }
  if (shadowTarget) {
    gsap.set(shadowTarget, { opacity: 0.14, scaleX: 1, transformOrigin: '304px 528px' });
  }

  // 0.00 - 0.40s: Holds Authentic Aroma bottle (proud -> crouch-anticipate + focused)
  tl.add(applyExpression(rig, 'proud', 0.06), 0);
  tl.add(poseToGsap(rig, 'crouch-anticipate', 0.3, 'power2.inOut'), 0.08);
  tl.add(applyExpression(rig, 'focused', 0.22), 0.08);
  if (shadowTarget) {
    tl.to(shadowTarget, { scaleX: 1.14, opacity: 0.17, duration: 0.3, ease: 'power2.inOut' }, 0.08);
  }

  // 0.40 - 1.10s: Jumps upward and exits cleanly through the top of the screen (-105vh)
  tl.add(poseToGsap(rig, 'superhero-rise', 0.18, 'power2.out'), 0.4);
  if (paatiTarget) {
    tl.to(
      paatiTarget,
      {
        y: stageRefs?.paatiWrapper ? '-105vh' : -1050,
        scale: 0.92,
        duration: 0.68,
        ease: 'power2.out',
      },
      0.42,
    );
  }
  if (shadowTarget) {
    tl.to(shadowTarget, { opacity: 0.02, scaleX: 0.35, duration: 0.45, ease: 'power2.out' }, 0.42);
  }

  // 1.10 - 1.80s: Descends naturally from above (superhero-rise -> rapid descent)
  tl.add(poseToGsap(rig, 'superhero-land', 0.22, 'power2.out'), 1.1);
  tl.add(applyExpression(rig, 'excited', 0.18), 1.12);
  if (paatiTarget) {
    tl.to(
      paatiTarget,
      {
        y: 0,
        scale: 1,
        duration: 0.68,
        ease: 'power3.in',
      },
      1.12,
    );
  }
  if (shadowTarget) {
    tl.to(shadowTarget, { opacity: 0.22, scaleX: 1.25, duration: 0.65, ease: 'power3.in' }, 1.15);
  }

  // 1.80 - 2.15s: Feet contact ground plane (y: 0, superhero-land, excited)
  if (stageRefs?.paatiWrapper) {
    tl.to(
      stageRefs.paatiWrapper,
      { scaleX: 1.06, scaleY: 0.94, duration: 0.12, ease: 'power2.out' },
      1.8,
    ).to(
      stageRefs.paatiWrapper,
      { scaleX: 1.02, scaleY: 0.97, duration: 0.23, ease: 'sine.inOut' },
      1.92,
    );
  }

  // 2.15 - 2.50s: Knees absorb impact, dust clouds & impact rings expand from feet contact point
  if (stageRefs?.paatiWrapper) {
    tl.to(
      stageRefs.paatiWrapper,
      { scaleX: 1, scaleY: 1, duration: 0.22, ease: 'back.out(2)' },
      2.15,
    );
  }

  if (fxRefs?.dustClouds) {
    tl.fromTo(
      fxRefs.dustClouds,
      { opacity: 0, scale: 0.55 },
      { opacity: 1, scale: 1.18, duration: 0.28, ease: 'power2.out' },
      1.82,
    ).to(
      fxRefs.dustClouds,
      { opacity: 0, scale: 1.42, duration: 0.36, ease: 'power1.in' },
      2.15,
    );
  }
  if (fxRefs?.impactRings) {
    tl.fromTo(
      fxRefs.impactRings,
      { opacity: 0.92, scale: 0.42 },
      { opacity: 0, scale: 1.5, duration: 0.62, ease: 'power2.out' },
      1.82,
    );
  }
  if (fxRefs?.particles) {
    tl.fromTo(
      fxRefs.particles,
      { opacity: 0, y: 12, scale: 0.6 },
      { opacity: 1, y: -18, scale: 1.12, duration: 0.24, ease: 'back.out(2)' },
      1.84,
    ).to(fxRefs.particles, { opacity: 0, y: -30, duration: 0.24 }, 2.15);
  }
  if (shadowTarget) {
    tl.to(shadowTarget, { opacity: 0.14, scaleX: 1, duration: 0.28, ease: 'power2.out' }, 2.15);
  }

  // 2.50 - 3.00s: Recover to hero-idle (proud), fade Paati cleanly (2.62s), dissolve yellow backdrop (2.65-3.00s)
  tl.add(poseToGsap(rig, 'hero-idle', 0.16, 'back.out(1.4)'), 2.42);
  tl.add(applyExpression(rig, 'proud', 0.14), 2.44);

  if (paatiTarget) {
    tl.to(
      paatiTarget,
      { opacity: 0, scale: 0.96, duration: 0.14, ease: 'power2.in' },
      2.62,
    );
  }
  if (kickerEl) {
    tl.to(kickerEl, { opacity: 0, y: -8, duration: 0.14, ease: 'power2.in' }, 2.62);
  }
  if (groundPlaneEl) {
    tl.to(groundPlaneEl, { opacity: 0, duration: 0.14, ease: 'power2.in' }, 2.62);
  }

  if (onRevealHome) {
    tl.call(onRevealHome, undefined, 2.65);
  }
  if (overlayEl) {
    tl.to(
      overlayEl,
      {
        opacity: 0,
        duration: 0.35,
        ease: 'power2.out',
      },
      2.65,
    );
  }

  return tl;
}

/**
 * Starts subtle, organic ambient life on Paati:
 * natural blinking, breathing, sari pallu sway, bottle float, and eye micro-glances.
 * Returns a cleanup function that kills all created tweens/timers.
 */
export function startAmbientLife(
  rig: PaatiRigRefs,
  reducedMotion: boolean,
): () => void {
  if (reducedMotion) {
    return () => {};
  }

  const tweens: gsap.core.Animation[] = [];
  let blinkTimer: ReturnType<typeof globalThis.setTimeout> | null = null;
  let glanceTimer: ReturnType<typeof globalThis.setTimeout> | null = null;
  let disposed = false;

  if (rig.torso) {
    tweens.push(
      gsap.to(rig.torso, {
        y: -4,
        scaleY: 1.015,
        duration: 1.8,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      }),
    );
  }

  if (rig.sariPallu) {
    tweens.push(
      gsap.to(rig.sariPallu, {
        rotation: 2.5,
        duration: 2.4,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      }),
    );
  }

  if (rig.earring) {
    tweens.push(
      gsap.to(rig.earring, {
        rotation: 4,
        duration: 2.1,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      }),
    );
  }

  if (rig.bottle) {
    tweens.push(
      gsap.to(rig.bottle, {
        y: -3,
        rotation: 2.5,
        duration: 2.6,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      }),
    );
  }

  const scheduleBlink = () => {
    if (disposed) {
      return;
    }
    const delayMs = 2600 + Math.random() * 2800;
    blinkTimer = globalThis.setTimeout(() => {
      if (disposed) {
        return;
      }
      const eyes = [rig.eyeL, rig.eyeR].filter((el): el is SVGGElement => el !== null);
      if (eyes.length > 0) {
        const blinkTl = gsap.timeline();
        blinkTl
          .to(eyes, { scaleY: 0.1, duration: 0.07, ease: 'power1.in' })
          .to(eyes, { scaleY: 1, duration: 0.1, ease: 'power1.out' });
        tweens.push(blinkTl);
      }
      scheduleBlink();
    }, delayMs);
  };

  const scheduleGlance = () => {
    if (disposed) {
      return;
    }
    const delayMs = 3400 + Math.random() * 3200;
    glanceTimer = globalThis.setTimeout(() => {
      if (disposed) {
        return;
      }
      const pupils = [rig.pupilL, rig.pupilR].filter((el): el is SVGGElement => el !== null);
      if (pupils.length > 0) {
        const dx = (Math.random() - 0.5) * 4;
        const dy = (Math.random() - 0.5) * 2;
        const glanceTl = gsap.timeline();
        glanceTl
          .to(pupils, { x: dx, y: dy, duration: 0.25, ease: 'power2.out' })
          .to(pupils, { x: 0, y: 0, duration: 0.35, delay: 0.7, ease: 'power2.inOut' });
        tweens.push(glanceTl);
      }
      scheduleGlance();
    }, delayMs);
  };

  scheduleBlink();
  scheduleGlance();

  return () => {
    disposed = true;
    if (blinkTimer !== null) {
      globalThis.clearTimeout(blinkTimer);
    }
    if (glanceTimer !== null) {
      globalThis.clearTimeout(glanceTimer);
    }
    for (const anim of tweens) {
      anim.kill();
    }
  };
}



/**
 * Looping articulated walk cycle.
 */
export function playWalkCycle(rig: PaatiRigRefs): gsap.core.Timeline {
  const tl = gsap.timeline({ repeat: -1 });
  tl.add(poseToGsap(rig, 'walk-a', 0.28, 'sine.inOut'));
  tl.add(poseToGsap(rig, 'walk-b', 0.28, 'sine.inOut'));
  return tl;
}

/**
 * Looping articulated run cycle.
 */
export function playRunCycle(rig: PaatiRigRefs): gsap.core.Timeline {
  const tl = gsap.timeline({ repeat: -1 });
  tl.add(poseToGsap(rig, 'run-a', 0.18, 'sine.inOut'));
  tl.add(poseToGsap(rig, 'run-b', 0.18, 'sine.inOut'));
  return tl;
}

/**
 * Windup (0.0-0.22s) -> bottle throw arc into measured Bag target (0.24-0.78s) ->
 * bag bounce (0.76-1.06s) -> happy/celebrating expression (0.78-1.04s).
 */
export function playBottleThrow(
  rig: PaatiRigRefs,
  bottleEl: Element | null,
  bagEl: Element | null,
  trajectory?: BottleThrowTrajectory,
): gsap.core.Timeline {
  resetRigToNeutral(rig);
  const tl = gsap.timeline();

  tl.add(poseToGsap(rig, 'throw-windup', 0.2, 'power2.in'), 0);
  tl.add(applyExpression(rig, 'focused', 0.16), 0);

  tl.add(poseToGsap(rig, 'throw-release', 0.16, 'power3.out'), 0.22);
  tl.add(applyExpression(rig, 'excited', 0.16), 0.22);

  if (bottleEl) {
    const resolved = trajectory ?? (() => {
      const bottleRect = bottleEl.getBoundingClientRect();
      const bagRect = bagEl ? bagEl.getBoundingClientRect() : null;
      const startCenterX = bottleRect.left + bottleRect.width / 2;
      const startCenterY = bottleRect.top + bottleRect.height / 2;
      // Stop ~18px below/left of the Bag pill so the icon & Bag (N) count are never obscured
      const targetX = bagRect ? bagRect.left - 18 : startCenterX + 180;
      const targetY = bagRect ? bagRect.bottom + 18 : startCenterY - 120;
      const dx = targetX - startCenterX;
      const dy = targetY - startCenterY;
      const arcPeakY = Math.min(0, dy) - Math.max(56, Math.min(140, Math.abs(dx) * 0.22));
      return { dx, dy, arcPeakY };
    })();

    tl.set(bottleEl, { x: 0, y: 0, rotation: -15, scale: 1, opacity: 1 }, 0.22);
    tl.to(
      bottleEl,
      {
        x: resolved.dx,
        scale: 0.35,
        rotation: 340,
        duration: 0.48,
        ease: 'power1.inOut',
      },
      0.24,
    );
    tl.to(
      bottleEl,
      {
        y: resolved.arcPeakY,
        duration: 0.24,
        ease: 'power2.out',
      },
      0.24,
    ).to(
      bottleEl,
      {
        y: resolved.dy,
        duration: 0.24,
        ease: 'power2.in',
      },
      0.48,
    );
    // Fade out completely by 0.68s before reaching the Bag pill text/count
    tl.to(
      bottleEl,
      {
        opacity: 0,
        duration: 0.1,
        ease: 'power1.in',
      },
      0.58,
    );
  }

  if (bagEl) {
    tl.to(
      bagEl,
      { scale: 1.14, y: -4, duration: 0.12, ease: 'back.out(2.5)' },
      0.76,
    ).to(bagEl, { scale: 1, y: 0, duration: 0.18, ease: 'elastic.out(1, 0.5)' }, 0.88);
  }

  tl.add(poseToGsap(rig, 'hero-idle', 0.26, 'power2.out'), 0.78);
  tl.add(applyExpression(rig, 'happy', 0.22), 0.8);

  return tl;
}

/**
 * Coordinated storytelling loop between Paati and the two seated Tamil children.
 */
export function playStorytellingCycle(
  paatiRig: PaatiRigRefs,
  childrenRig: ChildrenRigRefs,
): gsap.core.Timeline {
  resetRigToNeutral(paatiRig);
  const tl = gsap.timeline({ repeat: -1, yoyo: true });

  tl.add(poseToGsap(paatiRig, 'story-gesture', 0.55, 'sine.inOut'), 0);
  tl.add(applyExpression(paatiRig, 'storytelling', 0.35), 0);

  if (childrenRig.child1Head) {
    tl.to(
      childrenRig.child1Head,
      { rotation: -5, svgOrigin: '122 142', duration: 0.55, ease: 'sine.inOut' },
      0.1,
    );
  }
  if (childrenRig.child2Head) {
    tl.to(
      childrenRig.child2Head,
      { rotation: 6, svgOrigin: '295 140', duration: 0.55, ease: 'sine.inOut' },
      0.18,
    );
  }
  if (childrenRig.child1Body) {
    tl.to(
      childrenRig.child1Body,
      { rotation: 3, svgOrigin: '122 225', duration: 0.6, ease: 'sine.inOut' },
      0.15,
    );
  }
  if (childrenRig.child2Body) {
    tl.to(
      childrenRig.child2Body,
      { rotation: -3, svgOrigin: '295 225', duration: 0.6, ease: 'sine.inOut' },
      0.2,
    );
  }

  // Subtle child eye blink mid-cycle
  const childEyes = [
    childrenRig.child1EyeL,
    childrenRig.child1EyeR,
    childrenRig.child2EyeL,
    childrenRig.child2EyeR,
  ].filter((el): el is SVGGElement => el !== null);

  if (childEyes.length > 0) {
    tl.to(childEyes, { scaleY: 0.12, duration: 0.08, ease: 'power1.in' }, 0.7)
      .to(childEyes, { scaleY: 1, duration: 0.1, ease: 'power1.out' }, 0.78);
  }

  return tl;
}

/**
 * Paati packs `count` (1-4) Thuli bottles into the parcel box and closes the flaps.
 */
export function playPackingCycle(
  paatiRig: PaatiRigRefs,
  parcelRefs: ParcelBoxRigRefs,
  count: number,
): gsap.core.Timeline {
  resetRigToNeutral(paatiRig);
  const tl = gsap.timeline();
  const clampedCount = Math.max(1, Math.min(4, count));

  tl.add(poseToGsap(paatiRig, 'pack-parcel', 0.3, 'power2.out'), 0);
  tl.add(applyExpression(paatiRig, 'focused', 0.2), 0);

  // Open flaps
  if (parcelRefs.flapLeft) {
    tl.to(parcelRefs.flapLeft, { rotation: -28, duration: 0.22, ease: 'power2.out' }, 0.1);
  }
  if (parcelRefs.flapRight) {
    tl.to(parcelRefs.flapRight, { rotation: 28, duration: 0.22, ease: 'power2.out' }, 0.1);
  }

  // Drop bottles into slots sequentially
  for (let i = 0; i < parcelRefs.slots.length; i += 1) {
    const slotEl = parcelRefs.slots[i];
    if (!slotEl) {
      continue;
    }
    if (i < clampedCount) {
      tl.fromTo(
        slotEl,
        { y: -28, opacity: 0, scale: 0.9 },
        { y: 0, opacity: 1, scale: 1, duration: 0.24, ease: 'back.out(1.7)' },
        0.28 + i * 0.14,
      );
    } else {
      tl.set(slotEl, { opacity: 0 }, 0);
    }
  }

  const closeAt = 0.4 + clampedCount * 0.14;
  if (parcelRefs.flapLeft) {
    tl.to(parcelRefs.flapLeft, { rotation: 0, duration: 0.24, ease: 'power2.inOut' }, closeAt);
  }
  if (parcelRefs.flapRight) {
    tl.to(parcelRefs.flapRight, { rotation: 0, duration: 0.24, ease: 'power2.inOut' }, closeAt);
  }
  if (parcelRefs.root) {
    tl.to(
      parcelRefs.root,
      { scaleY: 0.94, duration: 0.1, ease: 'power2.in' },
      closeAt + 0.22,
    ).to(
      parcelRefs.root,
      { scaleY: 1, duration: 0.2, ease: 'elastic.out(1, 0.5)' },
      closeAt + 0.32,
    );
  }

  tl.add(applyExpression(paatiRig, 'celebrating', 0.25), closeAt + 0.24);
  return tl;
}

/**
 * Looping unified seated scooter ride on the exact `paati-deliver.svg` assembly:
 * - Spoked wheels rotate smoothly around exact axle centers (169,471 and 466,471)
 * - Whole-assembly suspension bounce keeps wheels, chassis, parcel, and Paati locked together
 * - Natural eye blink, subtle speed-line pulse, and gentle parallax town backdrop scroll
 */
export function playScooterRideCycle(
  scooterRig: SeatedScooterRigRefs,
  townRefs?: TamilTownRigRefs,
): gsap.core.Timeline {
  const tl = gsap.timeline();

  if (scooterRig.wheelRear) {
    tl.to(
      scooterRig.wheelRear,
      {
        rotation: 360,
        svgOrigin: '169 471',
        duration: 0.78,
        ease: 'none',
        repeat: -1,
      },
      0,
    );
  }

  if (scooterRig.wheelFront) {
    tl.to(
      scooterRig.wheelFront,
      {
        rotation: 360,
        svgOrigin: '466 471',
        duration: 0.78,
        ease: 'none',
        repeat: -1,
      },
      0,
    );
  }

  if (scooterRig.assembly) {
    tl.to(
      scooterRig.assembly,
      {
        y: -3.5,
        rotation: -0.8,
        svgOrigin: '318 471',
        duration: 0.28,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      },
      0,
    );
  }

  if (scooterRig.eyes) {
    tl.to(
      scooterRig.eyes,
      {
        svgOrigin: '286 160',
        keyframes: [
          { scaleY: 0.12, duration: 0.08, ease: 'power1.in' },
          { scaleY: 1, duration: 0.1, ease: 'power1.out' },
        ],
        repeat: -1,
        repeatDelay: 3.4,
      },
      1.2,
    );
  }

  if (scooterRig.speedLines) {
    tl.fromTo(
      scooterRig.speedLines,
      { x: 0, opacity: 0.9 },
      {
        x: -4,
        opacity: 0.3,
        duration: 0.45,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      },
      0,
    );
  }

  if (townRefs?.houses) {
    tl.fromTo(
      townRefs.houses,
      { x: 24 },
      { x: -24, duration: 2.0, ease: 'none', repeat: -1 },
      0,
    );
  }
  if (townRefs?.palmTrees) {
    tl.fromTo(
      townRefs.palmTrees,
      { x: 18 },
      { x: -18, duration: 2.8, ease: 'none', repeat: -1 },
      0,
    );
  }
  if (townRefs?.gopuram) {
    tl.fromTo(
      townRefs.gopuram,
      { x: 10 },
      { x: -10, duration: 4.2, ease: 'none', repeat: -1 },
      0,
    );
  }

  return tl;
}
