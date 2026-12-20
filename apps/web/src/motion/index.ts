import '../styles/motion.css';

// 1. Rigs
export {
  PaatiRig,
  type PaatiRigProps,
  type PaatiRigRefs,
} from './rigs/PaatiRig';
export {
  ChildrenRig,
  type ChildrenRigProps,
  type ChildrenRigRefs,
} from './rigs/ChildrenRig';
export {
  ScooterRig,
  SeatedScooterRig,
  type ScooterRigProps,
  type ScooterRigRefs,
  type SeatedScooterRigProps,
  type SeatedScooterRigRefs,
} from './rigs/ScooterRig';
export {
  FlyingBottleSvg,
  PaperTearMaskSvg,
  ParcelBoxRig,
  type FlyingBottleSvgProps,
  type PaperTearMaskSvgProps,
  type ParcelBoxRigProps,
  type ParcelBoxRigRefs,
} from './rigs/ShopPropsRig';
export {
  TamilTownRig,
  type TamilTownRigProps,
  type TamilTownRigRefs,
} from './rigs/TamilTownRig';

// 2. Expressions
export {
  applyExpression,
  type PaatiExpression,
} from './expressions/expressions';

// 3. Poses
export {
  poseToGsap,
  resetRigToNeutral,
  type PaatiPose,
} from './poses/poses';

// 4. Character Actions
export {
  playBottleThrow,
  playPackingCycle,
  playRunCycle,
  playScooterRideCycle,
  playStorytellingCycle,
  playSuperheroLanding,
  playWalkCycle,
  startAmbientLife,
  type SuperheroFxRefs,
} from './character-actions/actions';

// 5. Scenes
export {
  SUPERHERO_SEEN_STORAGE_KEY,
  SuperheroOpening,
  type SuperheroOpeningProps,
} from './scenes/SuperheroOpening';
export {
  StoryNarrateScene,
  type StoryNarrateSceneProps,
} from './scenes/StoryNarrateScene';
export {
  CartPackScene,
  type CartPackSceneProps,
} from './scenes/CartPackScene';
export {
  ScooterTrackScene,
  type ScooterTrackSceneProps,
} from './scenes/ScooterTrackScene';

// 6. Timelines
export {
  useHomeScrollChoreography,
  type HomeScrollChoreographyOptions,
} from './timelines/useHomeScrollChoreography';
export {
  useAddToBagThrow,
  type AddToBagThrowOptions,
  type AddToBagThrowResult,
} from './timelines/useAddToBagThrow';

// 7. Transitions
export {
  CinematicNavigationContext,
  CinematicNavigationProvider,
  useCinematicNavigation,
  type CinematicNavigationContextValue,
  type CinematicNavigationProviderProps,
} from './transitions/CinematicNavigationProvider';
export {
  CinematicLink,
  type CinematicLinkProps,
} from './transitions/CinematicLink';

// 8. Hooks
export {
  useInViewPause,
  useReducedMotion,
  useScrollProgress,
} from './hooks';

// 9. Utils
export {
  preloadRouteChunk,
  registerGsapPlugins,
  withFailSafeTimeout,
} from './utils/performance';
