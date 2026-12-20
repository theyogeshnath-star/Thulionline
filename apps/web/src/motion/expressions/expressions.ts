import gsap from 'gsap';
import type { PaatiRigRefs } from '../rigs/PaatiRig';

export type PaatiExpression =
  | 'proud'
  | 'happy'
  | 'excited'
  | 'storytelling'
  | 'focused'
  | 'winking'
  | 'celebrating';

type MouthKey = 'mouthHappy' | 'mouthExcited' | 'mouthStory' | 'mouthFocused';

interface ExpressionPreset {
  eyebrowL: { y: number; rotation: number };
  eyebrowR: { y: number; rotation: number };
  pupilScale: number;
  pupilOffset: { x: number; y: number };
  eyeRScaleY: number;
  headTilt: number;
  activeMouth: MouthKey;
  mouthScale: number;
}

const EXPRESSION_PRESETS: Record<PaatiExpression, ExpressionPreset> = {
  proud: {
    eyebrowL: { y: -4, rotation: -5 },
    eyebrowR: { y: -4, rotation: 5 },
    pupilScale: 1.05,
    pupilOffset: { x: 0, y: -1 },
    eyeRScaleY: 1,
    headTilt: -3,
    activeMouth: 'mouthHappy',
    mouthScale: 1.04,
  },
  happy: {
    eyebrowL: { y: -2, rotation: -2 },
    eyebrowR: { y: -2, rotation: 2 },
    pupilScale: 1,
    pupilOffset: { x: 0, y: 0 },
    eyeRScaleY: 1,
    headTilt: 2,
    activeMouth: 'mouthHappy',
    mouthScale: 1,
  },
  excited: {
    eyebrowL: { y: -7, rotation: -8 },
    eyebrowR: { y: -7, rotation: 8 },
    pupilScale: 1.14,
    pupilOffset: { x: 0, y: -1.5 },
    eyeRScaleY: 1,
    headTilt: 4,
    activeMouth: 'mouthExcited',
    mouthScale: 1.03,
  },
  storytelling: {
    eyebrowL: { y: -5, rotation: -6 },
    eyebrowR: { y: -1, rotation: 4 },
    pupilScale: 1.04,
    pupilOffset: { x: 1.5, y: -1 },
    eyeRScaleY: 1,
    headTilt: -5,
    activeMouth: 'mouthStory',
    mouthScale: 1,
  },
  focused: {
    eyebrowL: { y: 3, rotation: 6 },
    eyebrowR: { y: 3, rotation: -6 },
    pupilScale: 0.94,
    pupilOffset: { x: 2, y: 1.5 },
    eyeRScaleY: 0.92,
    headTilt: 3,
    activeMouth: 'mouthFocused',
    mouthScale: 1,
  },
  winking: {
    eyebrowL: { y: -4, rotation: -4 },
    eyebrowR: { y: 4, rotation: -8 },
    pupilScale: 1.05,
    pupilOffset: { x: 1, y: 0 },
    eyeRScaleY: 0.12,
    headTilt: 6,
    activeMouth: 'mouthHappy',
    mouthScale: 1.06,
  },
  celebrating: {
    eyebrowL: { y: -8, rotation: -10 },
    eyebrowR: { y: -8, rotation: 10 },
    pupilScale: 1.16,
    pupilOffset: { x: 0, y: -2 },
    eyeRScaleY: 1,
    headTilt: -4,
    activeMouth: 'mouthExcited',
    mouthScale: 1.04,
  },
};

const MOUTH_KEYS: readonly MouthKey[] = [
  'mouthHappy',
  'mouthExcited',
  'mouthStory',
  'mouthFocused',
];

/**
 * Animates Paati's facial rig (eyebrows, pupils, eyes, head tilt) smoothly
 * while switching mouths with strict mutual exclusivity (no overlapping mouths).
 */
export function applyExpression(
  rig: PaatiRigRefs,
  expr: PaatiExpression,
  duration = 0.28,
): gsap.core.Timeline {
  const preset = EXPRESSION_PRESETS[expr];
  const tl = gsap.timeline({ defaults: { duration, ease: 'power2.out' } });

  if (rig.eyebrowL) {
    tl.to(rig.eyebrowL, { y: preset.eyebrowL.y, rotation: preset.eyebrowL.rotation }, 0);
  }
  if (rig.eyebrowR) {
    tl.to(rig.eyebrowR, { y: preset.eyebrowR.y, rotation: preset.eyebrowR.rotation }, 0);
  }

  const pupils = [rig.pupilL, rig.pupilR].filter((el): el is SVGGElement => el !== null);
  if (pupils.length > 0) {
    tl.to(
      pupils,
      {
        scale: preset.pupilScale,
        x: preset.pupilOffset.x,
        y: preset.pupilOffset.y,
      },
      0,
    );
  }

  if (rig.eyeR) {
    tl.to(rig.eyeR, { scaleY: preset.eyeRScaleY }, 0);
  }
  if (rig.eyeL) {
    tl.to(rig.eyeL, { scaleY: 1 }, 0);
  }

  if (rig.head) {
    tl.to(rig.head, { rotation: preset.headTilt }, 0);
  }

  for (const key of MOUTH_KEYS) {
    const mouthEl = rig[key];
    if (!mouthEl) {
      continue;
    }
    const isActive = key === preset.activeMouth;
    if (isActive) {
      tl.set(
        mouthEl,
        {
          visibility: 'visible',
          display: 'inline',
          opacity: 1,
        },
        0,
      );
      tl.to(
        mouthEl,
        {
          scale: preset.mouthScale,
          duration: Math.max(0, duration * 0.8),
        },
        0,
      );
    } else {
      tl.set(
        mouthEl,
        {
          visibility: 'hidden',
          display: 'none',
          opacity: 0,
          scale: 1,
        },
        0,
      );
    }
  }

  return tl;
}
