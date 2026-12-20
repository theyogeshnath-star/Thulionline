import gsap from 'gsap';
import { applyExpression } from '../expressions/expressions';
import type { PaatiRigRefs } from '../rigs/PaatiRig';

export type PaatiPose =
  | 'hero-idle'
  | 'crouch-anticipate'
  | 'superhero-rise'
  | 'superhero-land'
  | 'walk-a'
  | 'walk-b'
  | 'run-a'
  | 'run-b'
  | 'present-bottle'
  | 'story-gesture'
  | 'grab-edge'
  | 'throw-windup'
  | 'throw-release'
  | 'pack-parcel'
  | 'scooter-ride';

interface TorsoTransform {
  y?: number;
  rotation?: number;
  scaleX?: number;
  scaleY?: number;
}

interface HipsTransform {
  y?: number;
  rotation?: number;
}

interface RotationTransform {
  rotation?: number;
  scaleX?: number;
  scaleY?: number;
}

interface PosePreset {
  torso: TorsoTransform;
  hips: HipsTransform;
  head: RotationTransform;
  armLUpper: RotationTransform;
  armLFore: RotationTransform;
  handL: RotationTransform;
  armRUpper: RotationTransform;
  armRFore: RotationTransform;
  handR: RotationTransform;
  legL: RotationTransform;
  leftFoot: RotationTransform;
  legR: RotationTransform;
  rightFoot: RotationTransform;
  sariPallu: RotationTransform;
  sariPleats: RotationTransform;
  earring: RotationTransform;
  shadowScaleX?: number;
}

const POSE_PRESETS: Record<PaatiPose, PosePreset> = {
  'hero-idle': {
    torso: { y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
    hips: { y: 0, rotation: 0 },
    head: { rotation: 0 },
    armLUpper: { rotation: 0 },
    armLFore: { rotation: 0 },
    handL: { rotation: 0 },
    armRUpper: { rotation: 0 },
    armRFore: { rotation: 0 },
    handR: { rotation: 0 },
    legL: { rotation: 0 },
    leftFoot: { rotation: 0 },
    legR: { rotation: 0 },
    rightFoot: { rotation: 0 },
    sariPallu: { rotation: 0, scaleY: 1 },
    sariPleats: { rotation: 0, scaleX: 1 },
    earring: { rotation: 0 },
    shadowScaleX: 1,
  },
  'crouch-anticipate': {
    torso: { y: 34, rotation: 7, scaleX: 1.05, scaleY: 0.91 },
    hips: { y: 6, rotation: -4 },
    head: { rotation: -9 },
    armLUpper: { rotation: -24 },
    armLFore: { rotation: 30 },
    handL: { rotation: -10 },
    armRUpper: { rotation: 22 },
    armRFore: { rotation: -28 },
    handR: { rotation: 8 },
    legL: { rotation: 16 },
    leftFoot: { rotation: -14 },
    legR: { rotation: -16 },
    rightFoot: { rotation: 14 },
    sariPallu: { rotation: 10, scaleY: 0.94 },
    sariPleats: { rotation: 0, scaleX: 1.08 },
    earring: { rotation: -12 },
    shadowScaleX: 1.14,
  },
  'superhero-rise': {
    torso: { y: -18, rotation: -6, scaleX: 0.94, scaleY: 1.06 },
    hips: { y: 0, rotation: 2 },
    head: { rotation: 8 },
    armLUpper: { rotation: -20 },
    armLFore: { rotation: 14 },
    handL: { rotation: -6 },
    armRUpper: { rotation: -24 },
    armRFore: { rotation: 16 },
    handR: { rotation: 10 },
    legL: { rotation: -16 },
    leftFoot: { rotation: 14 },
    legR: { rotation: 20 },
    rightFoot: { rotation: -14 },
    sariPallu: { rotation: -18, scaleY: 1.08 },
    sariPleats: { rotation: -4, scaleX: 0.94 },
    earring: { rotation: 16 },
    shadowScaleX: 0.55,
  },
  'superhero-land': {
    torso: { y: 26, rotation: 9, scaleX: 1.08, scaleY: 0.89 },
    hips: { y: 6, rotation: -5 },
    head: { rotation: -8 },
    armLUpper: { rotation: -18 },
    armLFore: { rotation: 14 },
    handL: { rotation: 6 },
    armRUpper: { rotation: -20 },
    armRFore: { rotation: 16 },
    handR: { rotation: -6 },
    legL: { rotation: 18 },
    leftFoot: { rotation: -16 },
    legR: { rotation: -20 },
    rightFoot: { rotation: 16 },
    sariPallu: { rotation: 16, scaleY: 0.95 },
    sariPleats: { rotation: 2, scaleX: 1.1 },
    earring: { rotation: -20 },
    shadowScaleX: 1.25,
  },
  'walk-a': {
    torso: { y: -5, rotation: 4, scaleX: 1, scaleY: 1 },
    hips: { y: 0, rotation: -2 },
    head: { rotation: -3 },
    armLUpper: { rotation: 22 },
    armLFore: { rotation: -14 },
    handL: { rotation: 4 },
    armRUpper: { rotation: -20 },
    armRFore: { rotation: 14 },
    handR: { rotation: -4 },
    legL: { rotation: 18 },
    leftFoot: { rotation: -10 },
    legR: { rotation: -16 },
    rightFoot: { rotation: 8 },
    sariPallu: { rotation: 6, scaleY: 1 },
    sariPleats: { rotation: -3, scaleX: 1 },
    earring: { rotation: 8 },
    shadowScaleX: 0.95,
  },
  'walk-b': {
    torso: { y: -5, rotation: -3, scaleX: 1, scaleY: 1 },
    hips: { y: 0, rotation: 2 },
    head: { rotation: 3 },
    armLUpper: { rotation: -18 },
    armLFore: { rotation: 12 },
    handL: { rotation: -4 },
    armRUpper: { rotation: 20 },
    armRFore: { rotation: -14 },
    handR: { rotation: 4 },
    legL: { rotation: -16 },
    leftFoot: { rotation: 8 },
    legR: { rotation: 18 },
    rightFoot: { rotation: -10 },
    sariPallu: { rotation: -6, scaleY: 1 },
    sariPleats: { rotation: 3, scaleX: 1 },
    earring: { rotation: -8 },
    shadowScaleX: 0.95,
  },
  'run-a': {
    torso: { y: -10, rotation: 9, scaleX: 0.98, scaleY: 1.02 },
    hips: { y: 0, rotation: -4 },
    head: { rotation: -8 },
    armLUpper: { rotation: 38 },
    armLFore: { rotation: -32 },
    handL: { rotation: 8 },
    armRUpper: { rotation: -36 },
    armRFore: { rotation: 28 },
    handR: { rotation: -8 },
    legL: { rotation: 26 },
    leftFoot: { rotation: -16 },
    legR: { rotation: -24 },
    rightFoot: { rotation: 14 },
    sariPallu: { rotation: 16, scaleY: 1.03 },
    sariPleats: { rotation: -6, scaleX: 1.02 },
    earring: { rotation: 18 },
    shadowScaleX: 0.85,
  },
  'run-b': {
    torso: { y: -10, rotation: 7, scaleX: 0.98, scaleY: 1.02 },
    hips: { y: 0, rotation: 4 },
    head: { rotation: -6 },
    armLUpper: { rotation: -34 },
    armLFore: { rotation: 28 },
    handL: { rotation: -8 },
    armRUpper: { rotation: 36 },
    armRFore: { rotation: -28 },
    handR: { rotation: 8 },
    legL: { rotation: -24 },
    leftFoot: { rotation: 14 },
    legR: { rotation: 26 },
    rightFoot: { rotation: -16 },
    sariPallu: { rotation: -10, scaleY: 1.03 },
    sariPleats: { rotation: 6, scaleX: 1.02 },
    earring: { rotation: -16 },
    shadowScaleX: 0.85,
  },
  'present-bottle': {
    torso: { y: -4, rotation: -3, scaleX: 1, scaleY: 1 },
    hips: { y: 0, rotation: 2 },
    head: { rotation: 5 },
    armLUpper: { rotation: 10 },
    armLFore: { rotation: -8 },
    handL: { rotation: 0 },
    armRUpper: { rotation: -22 },
    armRFore: { rotation: -14 },
    handR: { rotation: 8 },
    legL: { rotation: 0 },
    leftFoot: { rotation: 0 },
    legR: { rotation: 0 },
    rightFoot: { rotation: 0 },
    sariPallu: { rotation: -4, scaleY: 1 },
    sariPleats: { rotation: 0, scaleX: 1 },
    earring: { rotation: 6 },
    shadowScaleX: 1,
  },
  'story-gesture': {
    torso: { y: 4, rotation: 5, scaleX: 1, scaleY: 0.98 },
    hips: { y: 0, rotation: -2 },
    head: { rotation: -7 },
    armLUpper: { rotation: 22 },
    armLFore: { rotation: 14 },
    handL: { rotation: -10 },
    armRUpper: { rotation: -14 },
    armRFore: { rotation: -18 },
    handR: { rotation: 6 },
    legL: { rotation: 4 },
    leftFoot: { rotation: -4 },
    legR: { rotation: -4 },
    rightFoot: { rotation: 4 },
    sariPallu: { rotation: 5, scaleY: 1 },
    sariPleats: { rotation: 2, scaleX: 1 },
    earring: { rotation: 10 },
    shadowScaleX: 1.02,
  },
  'grab-edge': {
    torso: { y: 6, rotation: -7, scaleX: 1, scaleY: 1 },
    hips: { y: 2, rotation: 3 },
    head: { rotation: 8 },
    armLUpper: { rotation: 38 },
    armLFore: { rotation: -12 },
    handL: { rotation: -8 },
    armRUpper: { rotation: -12 },
    armRFore: { rotation: 16 },
    handR: { rotation: 4 },
    legL: { rotation: 10 },
    leftFoot: { rotation: -8 },
    legR: { rotation: -12 },
    rightFoot: { rotation: 8 },
    sariPallu: { rotation: -10, scaleY: 1.02 },
    sariPleats: { rotation: -4, scaleX: 1 },
    earring: { rotation: -12 },
    shadowScaleX: 0.9,
  },
  'throw-windup': {
    torso: { y: 6, rotation: -11, scaleX: 1.02, scaleY: 0.96 },
    hips: { y: 2, rotation: 4 },
    head: { rotation: 10 },
    armLUpper: { rotation: 16 },
    armLFore: { rotation: -10 },
    handL: { rotation: 0 },
    armRUpper: { rotation: 34 },
    armRFore: { rotation: 24 },
    handR: { rotation: 10 },
    legL: { rotation: 10 },
    leftFoot: { rotation: -8 },
    legR: { rotation: -12 },
    rightFoot: { rotation: 10 },
    sariPallu: { rotation: -12, scaleY: 1 },
    sariPleats: { rotation: -3, scaleX: 1.02 },
    earring: { rotation: -16 },
    shadowScaleX: 1.05,
  },
  'throw-release': {
    torso: { y: -4, rotation: 11, scaleX: 0.98, scaleY: 1.02 },
    hips: { y: 0, rotation: -4 },
    head: { rotation: -6 },
    armLUpper: { rotation: -18 },
    armLFore: { rotation: 14 },
    handL: { rotation: -6 },
    armRUpper: { rotation: -42 },
    armRFore: { rotation: -22 },
    handR: { rotation: -12 },
    legL: { rotation: -8 },
    leftFoot: { rotation: 6 },
    legR: { rotation: 12 },
    rightFoot: { rotation: -10 },
    sariPallu: { rotation: 14, scaleY: 1.02 },
    sariPleats: { rotation: 4, scaleX: 1 },
    earring: { rotation: 18 },
    shadowScaleX: 1,
  },
  'pack-parcel': {
    torso: { y: 12, rotation: 8, scaleX: 1.02, scaleY: 0.95 },
    hips: { y: 2, rotation: -3 },
    head: { rotation: 9 },
    armLUpper: { rotation: 30 },
    armLFore: { rotation: 22 },
    handL: { rotation: -8 },
    armRUpper: { rotation: -22 },
    armRFore: { rotation: 24 },
    handR: { rotation: 8 },
    legL: { rotation: 4 },
    leftFoot: { rotation: -4 },
    legR: { rotation: -4 },
    rightFoot: { rotation: 4 },
    sariPallu: { rotation: 7, scaleY: 0.98 },
    sariPleats: { rotation: 0, scaleX: 1.03 },
    earring: { rotation: 8 },
    shadowScaleX: 1.05,
  },
  'scooter-ride': {
    torso: { y: 8, rotation: 7, scaleX: 1, scaleY: 0.98 },
    hips: { y: 0, rotation: -3 },
    head: { rotation: -5 },
    armLUpper: { rotation: 32 },
    armLFore: { rotation: 16 },
    handL: { rotation: -6 },
    armRUpper: { rotation: -26 },
    armRFore: { rotation: -12 },
    handR: { rotation: 6 },
    legL: { rotation: -22 },
    leftFoot: { rotation: 18 },
    legR: { rotation: -18 },
    rightFoot: { rotation: 14 },
    sariPallu: { rotation: -20, scaleY: 1.04 },
    sariPleats: { rotation: -8, scaleX: 1 },
    earring: { rotation: -18 },
    shadowScaleX: 0.95,
  },
};

const ROTATION_JOINTS: ReadonlyArray<
  keyof Omit<PosePreset, 'torso' | 'hips' | 'shadowScaleX'>
> = [
  'head',
  'armLUpper',
  'armLFore',
  'handL',
  'armRUpper',
  'armRFore',
  'handR',
  'legL',
  'leftFoot',
  'legR',
  'rightFoot',
  'sariPallu',
  'sariPleats',
  'earring',
];

interface JointState {
  y: number;
  rot: number;
  sx: number;
  sy: number;
}

const jointStateMap = new WeakMap<SVGGElement, JointState>();

function getJointState(el: SVGGElement): JointState {
  let state = jointStateMap.get(el);
  if (!state) {
    state = { y: 0, rot: 0, sx: 1, sy: 1 };
    jointStateMap.set(el, state);
  }
  return state;
}

function applySvgJointTransform(el: SVGGElement, s: JointState): void {
  el.setAttribute(
    'transform',
    `translate(0 ${s.y.toFixed(2)}) rotate(${s.rot.toFixed(2)}) scale(${s.sx.toFixed(3)} ${s.sy.toFixed(3)})`,
  );
}

/**
 * Transitions Paati's articulated joints using native SVG `transform` attributes
 * around each joint's local (0, 0) pivot so GSAP's CSSPlugin getBBox() never
 * shifts transform-origin or detaches limbs.
 */
export function poseToGsap(
  rig: PaatiRigRefs,
  pose: PaatiPose,
  duration = 0.35,
  ease = 'power2.out',
): gsap.core.Timeline {
  const preset = POSE_PRESETS[pose];
  const tl = gsap.timeline({ defaults: { duration, ease } });

  if (rig.torso) {
    const el = rig.torso;
    const state = getJointState(el);
    tl.to(
      state,
      {
        y: preset.torso.y ?? 0,
        rot: preset.torso.rotation ?? 0,
        sx: preset.torso.scaleX ?? 1,
        sy: preset.torso.scaleY ?? 1,
        onUpdate: () => applySvgJointTransform(el, state),
      },
      0,
    );
  }

  if (rig.hips) {
    const el = rig.hips;
    const state = getJointState(el);
    tl.to(
      state,
      {
        y: preset.hips.y ?? 0,
        rot: preset.hips.rotation ?? 0,
        sx: 1,
        sy: 1,
        onUpdate: () => applySvgJointTransform(el, state),
      },
      0,
    );
  }

  for (const joint of ROTATION_JOINTS) {
    const el = rig[joint];
    if (!el) {
      continue;
    }
    const target = preset[joint];
    const state = getJointState(el);
    const isSecondary = joint === 'sariPallu' || joint === 'sariPleats' || joint === 'earring';
    tl.to(
      state,
      {
        y: 0,
        rot: target.rotation ?? 0,
        sx: target.scaleX ?? 1,
        sy: target.scaleY ?? 1,
        duration: isSecondary ? duration * 1.15 : duration,
        onUpdate: () => applySvgJointTransform(el, state),
      },
      isSecondary ? 0.04 : 0,
    );
  }

  if (rig.shadow && preset.shadowScaleX !== undefined) {
    tl.to(rig.shadow, { scaleX: preset.shadowScaleX }, 0);
  }

  return tl;
}

/**
 * Kills all active GSAP tweens on Paati's rig refs and resets immediately to
 * neutral ('hero-idle' + 'happy') to prevent accumulated transform drift.
 */
export function resetRigToNeutral(rig: PaatiRigRefs): void {
  const elements = [
    rig.root,
    rig.shadow,
    rig.torso,
    rig.hips,
    rig.sariPallu,
    rig.sariPleats,
    rig.head,
    rig.earring,
    rig.eyebrowL,
    rig.eyebrowR,
    rig.eyeL,
    rig.eyeR,
    rig.pupilL,
    rig.pupilR,
    rig.mouthHappy,
    rig.mouthExcited,
    rig.mouthStory,
    rig.mouthFocused,
    rig.armLUpper,
    rig.armLFore,
    rig.handL,
    rig.armRUpper,
    rig.armRFore,
    rig.handR,
    rig.legL,
    rig.leftFoot,
    rig.legR,
    rig.rightFoot,
    rig.bottle,
  ].filter((el): el is NonNullable<typeof el> => el !== null);

  if (elements.length > 0) {
    gsap.killTweensOf(elements);
  }
  for (const el of elements) {
    if (el instanceof SVGGElement) {
      const state = jointStateMap.get(el);
      if (state) {
        gsap.killTweensOf(state);
        state.y = 0;
        state.rot = 0;
        state.sx = 1;
        state.sy = 1;
        el.removeAttribute('transform');
      }
    }
  }

  if (rig.root) {
    gsap.set(rig.root, { x: 0, y: 0, rotation: 0, scale: 1 });
  }
  if (rig.shadow) {
    gsap.set(rig.shadow, { x: 0, y: 0, scaleX: 1, opacity: 0.12 });
  }
  if (rig.bottle) {
    gsap.set(rig.bottle, { x: 0, y: 0, rotation: 0, scale: 1 });
  }

  poseToGsap(rig, 'hero-idle', 0);
  applyExpression(rig, 'happy', 0);
}
