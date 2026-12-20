import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { applyExpression } from '../expressions/expressions';
import { useReducedMotion } from '../hooks';
import { poseToGsap, resetRigToNeutral } from '../poses/poses';
import { PaatiRig, type PaatiRigRefs } from '../rigs/PaatiRig';
import { ScooterRig, type ScooterRigRefs } from '../rigs/ScooterRig';
import { preloadRouteChunk, withFailSafeTimeout } from '../utils/performance';

type TransitionPhase = 'IDLE' | 'PREPARING' | 'ANIMATING' | 'SETTLING';
type TransitionAccent = 'none' | 'scooter-speed';
type TransitionAxis = 'x' | 'y';

interface RouteTransitionSpec {
  axis: TransitionAxis;
  durationSec: number;
  accent: TransitionAccent;
}

const FAIL_SAFE_TIMEOUT_MS = 2900;

export interface CinematicNavigationContextValue {
  isTransitioning: boolean;
  transitionPhase: TransitionPhase;
  motionViewportRef: RefObject<HTMLDivElement | null>;
  outgoingHostRef: RefObject<HTMLDivElement | null>;
  pageStageRef: RefObject<HTMLDivElement | null>;
  navigateWithTransition: (to: string) => void;
}

export const CinematicNavigationContext =
  createContext<CinematicNavigationContextValue | null>(null);

export interface CinematicNavigationProviderProps {
  children: ReactNode;
}

function normalizePath(path: string): string {
  const clean = path.split('?')[0]?.split('#')[0] ?? '/';
  if (clean.length > 1 && clean.endsWith('/')) {
    return clean.slice(0, -1);
  }
  return clean || '/';
}

function isImmediateRoute(path: string): boolean {
  const normalized = normalizePath(path);
  return (
    normalized.startsWith('/admin') ||
    normalized === '/checkout' ||
    normalized === '/order/confirmation' ||
    normalized === '/privacy' ||
    normalized === '/terms' ||
    normalized === '/shipping' ||
    normalized === '/refunds'
  );
}

function getRouteTransitionSpec(path: string): RouteTransitionSpec | null {
  const normalized = normalizePath(path);
  switch (normalized) {
    case '/':
      return { axis: 'x', durationSec: 2.25, accent: 'none' };
    case '/product/authentic-aroma':
      return { axis: 'y', durationSec: 2.25, accent: 'none' };
    case '/combos':
      return { axis: 'y', durationSec: 2.25, accent: 'none' };
    case '/our-story':
      return { axis: 'y', durationSec: 2.25, accent: 'none' };
    case '/cart':
      return { axis: 'y', durationSec: 2.25, accent: 'none' };
    case '/track':
      return { axis: 'y', durationSec: 2.25, accent: 'scooter-speed' };
    default:
      return null;
  }
}

function createInertOutgoingSurface(stageEl: HTMLElement): {
  surface: HTMLDivElement;
  initialScrollY: number;
} {
  const scrollY = window.scrollY;

  const surface = document.createElement('div');
  surface.className = 'thuli-outgoing-surface';
  surface.setAttribute('aria-hidden', 'true');
  surface.setAttribute('inert', '');

  const clone = stageEl.cloneNode(true) as HTMLElement;
  clone.removeAttribute('id');
  clone.classList.remove('thuli-page-stage');
  clone.classList.add('thuli-outgoing-clone');
  clone.style.transform = 'none';
  clone.style.opacity = '1';

  const elementsWithId = clone.querySelectorAll('[id]');
  for (const el of elementsWithId) {
    el.removeAttribute('id');
  }

  surface.appendChild(clone);
  return { surface, initialScrollY: scrollY };
}

function focusMainContentSafely(): void {
  const mainEl = document.getElementById('main-content');
  if (!mainEl) {
    return;
  }
  if (!mainEl.hasAttribute('tabindex')) {
    mainEl.setAttribute('tabindex', '-1');
  }
  mainEl.focus({ preventScroll: true });
}

export function CinematicNavigationProvider({
  children,
}: CinematicNavigationProviderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  const [phase, setPhase] = useState<TransitionPhase>('IDLE');
  const [transitionAxis, setTransitionAxis] = useState<TransitionAxis>('y');
  const [transitionAccent, setTransitionAccent] =
    useState<TransitionAccent>('none');

  const phaseRef = useRef<TransitionPhase>('IDLE');
  const motionViewportRef = useRef<HTMLDivElement | null>(null);
  const pageStageRef = useRef<HTMLDivElement | null>(null);
  const outgoingHostRef = useRef<HTMLDivElement | null>(null);
  const paatiLayerRef = useRef<HTMLDivElement | null>(null);
  const scooterLayerRef = useRef<HTMLDivElement | null>(null);
  const paatiRef = useRef<PaatiRigRefs | null>(null);
  const scooterRef = useRef<ScooterRigRefs | null>(null);

  const activeTlRef = useRef<gsap.core.Timeline | null>(null);
  const cancelFailSafeRef = useRef<(() => void) | null>(null);
  const rafIdRef = useRef<number | null>(null);

  const setTransitionPhase = useCallback((next: TransitionPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const clearOutgoingSurfaces = useCallback(() => {
    const host = outgoingHostRef.current;
    if (host) {
      while (host.firstChild) {
        gsap.killTweensOf(host.firstChild);
        host.removeChild(host.firstChild);
      }
    }
    const straySurfaces = document.querySelectorAll('.thuli-outgoing-surface');
    for (const el of straySurfaces) {
      gsap.killTweensOf(el);
      el.remove();
    }
  }, []);

  const resetTransition = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    activeTlRef.current?.kill();
    activeTlRef.current = null;

    cancelFailSafeRef.current?.();
    cancelFailSafeRef.current = null;

    clearOutgoingSurfaces();

    const stageEl = pageStageRef.current;
    if (stageEl) {
      gsap.killTweensOf(stageEl);
      gsap.set(stageEl, { clearProps: 'all' });
    }

    if (paatiLayerRef.current) {
      gsap.killTweensOf(paatiLayerRef.current);
      gsap.set(paatiLayerRef.current, { clearProps: 'all' });
    }
    if (scooterLayerRef.current) {
      gsap.killTweensOf(scooterLayerRef.current);
      gsap.set(scooterLayerRef.current, { clearProps: 'all' });
    }
    if (paatiRef.current) {
      resetRigToNeutral(paatiRef.current);
    }

    setTransitionAccent('none');
    setTransitionAxis('y');
    setTransitionPhase('IDLE');
  }, [clearOutgoingSurfaces, setTransitionPhase]);

  useEffect(() => {
    const viewportEl = motionViewportRef.current;
    if (!viewportEl) {
      return;
    }

    const updateHeaderHeight = () => {
      const headerEl = document.querySelector('header');
      const height = headerEl
        ? Math.max(0, Math.round(headerEl.getBoundingClientRect().height))
        : 0;
      viewportEl.style.setProperty('--thuli-header-h', `${height}px`);
    };

    updateHeaderHeight();

    const headerEl = document.querySelector('header');
    if (!headerEl || typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver(updateHeaderHeight);
    observer.observe(headerEl);
    return () => {
      observer.disconnect();
    };
  }, [location.pathname]);

  useEffect(() => {
    const handlePopState = () => {
      resetTransition();
    };
    const handleResize = () => {
      if (phaseRef.current !== 'IDLE') {
        resetTransition();
      }
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('resize', handleResize);
      resetTransition();
    };
  }, [resetTransition]);

  const navigateWithTransition = useCallback(
    (to: string) => {
      const targetNormalized = normalizePath(to);
      const currentNormalized = normalizePath(location.pathname);

      if (
        to === `${location.pathname}${location.search}` &&
        phaseRef.current === 'IDLE'
      ) {
        return;
      }

      const spec = getRouteTransitionSpec(targetNormalized);

      if (
        reducedMotion ||
        isImmediateRoute(targetNormalized) ||
        isImmediateRoute(currentNormalized) ||
        !spec
      ) {
        resetTransition();
        navigate(to);
        return;
      }

      // Enforce one active transition at a time: clean up any in-flight transition first
      if (phaseRef.current !== 'IDLE') {
        resetTransition();
      }

      const motionViewport = motionViewportRef.current;
      const stageEl = pageStageRef.current;
      const outgoingHost = outgoingHostRef.current;
      if (!motionViewport || !stageEl || !outgoingHost) {
        resetTransition();
        navigate(to);
        return;
      }

      setTransitionPhase('PREPARING');
      void preloadRouteChunk(targetNormalized);

      // 1. Capture inert visual snapshot of the current outgoing surface before route swap
      const { surface: outgoingSurface, initialScrollY } =
        createInertOutgoingSurface(stageEl);
      outgoingHost.appendChild(outgoingSurface);
      outgoingSurface.scrollTop = initialScrollY;

      const vw = motionViewport.clientWidth || window.innerWidth;
      const vh = motionViewport.clientHeight || window.innerHeight;

      // 2. Position incoming stage just outside the protected motion viewport and swap route immediately
      if (spec.axis === 'x') {
        gsap.set(stageEl, { x: vw, y: 0, opacity: 1, zIndex: 4 });
      } else {
        gsap.set(stageEl, { x: 0, y: vh, opacity: 1, zIndex: 4 });
      }

      setTransitionAxis(spec.axis);
      setTransitionAccent(spec.accent);
      setTransitionPhase('ANIMATING');
      navigate(to);

      cancelFailSafeRef.current = withFailSafeTimeout(
        FAIL_SAFE_TIMEOUT_MS,
        resetTransition,
      );

      // 3. Run single coordinated GSAP timeline on next frame once transition rigs mount
      rafIdRef.current = window.requestAnimationFrame(() => {
        rafIdRef.current = null;
        const currentStage = pageStageRef.current;
        if (!currentStage) {
          resetTransition();
          return;
        }

        const tl = gsap.timeline({
          onComplete: () => {
            focusMainContentSafely();
            resetTransition();
          },
        });

        const paatiLayerEl = paatiLayerRef.current;
        const scooterLayerEl = scooterLayerRef.current;
        let scooterDestTop = 16;

        // 0.00-0.35s: Character approaches & aligns with incoming page edge
        if (spec.accent === 'scooter-speed' && scooterLayerEl) {
          const targetEl = currentStage.querySelector(
            '.thuli-track-scene-handoff',
          ) as HTMLElement | null;

          let destLeft = Math.round(vw * 0.56);
          let destTop = 16;
          let destWidth = Math.min(280, Math.round(vw * 0.36));
          let destHeight = 220;

          if (targetEl) {
            const vpRect = motionViewport.getBoundingClientRect();
            const targetRect = targetEl.getBoundingClientRect();
            if (targetRect.width > 0 && targetRect.height > 0) {
              destLeft = targetRect.left - vpRect.left;
              destTop = Math.max(8, targetRect.top - vpRect.top - vh);
              destWidth = targetRect.width;
              destHeight = targetRect.height;
            }
          }

          scooterDestTop = destTop;

          gsap.set(scooterLayerEl, {
            position: 'absolute',
            top: 0,
            left: destLeft,
            width: destWidth,
            maxWidth: destWidth,
            height: destHeight,
            xPercent: 0,
            x: -28,
            y: destTop + vh + 24,
            opacity: 1,
            rotation: 2,
          });
          tl.to(
            scooterLayerEl,
            {
              y: destTop + vh,
              x: -28,
              rotation: -2,
              duration: 0.35,
              ease: 'power2.out',
            },
            0,
          );
        } else if (spec.axis === 'y' && paatiLayerEl) {
          const paatiH = paatiLayerEl.getBoundingClientRect().height || 130;
          if (paatiRef.current) {
            poseToGsap(paatiRef.current, 'grab-edge', 0.22);
            applyExpression(paatiRef.current, 'excited', 0.2);
          }
          gsap.set(paatiLayerEl, { x: 0, y: vh + 24, opacity: 1 });
          tl.to(
            paatiLayerEl,
            {
              y: vh - Math.round(paatiH * 0.72),
              duration: 0.35,
              ease: 'power2.out',
            },
            0,
          );
        } else if (spec.axis === 'x' && paatiLayerEl) {
          const paatiW = paatiLayerEl.getBoundingClientRect().width || 130;
          if (paatiRef.current) {
            poseToGsap(paatiRef.current, 'run-a', 0.2);
            applyExpression(paatiRef.current, 'excited', 0.2);
          }
          gsap.set(paatiLayerEl, { x: vw + 24, y: 0, opacity: 1 });
          tl.to(
            paatiLayerEl,
            {
              x: vw - Math.round(paatiW * 0.75),
              duration: 0.35,
              ease: 'power2.out',
            },
            0,
          );
        }

        // 0.35-1.90s: Synchronized full-page slide (1.55s) with zero gap between outgoing & incoming sheets
        if (spec.axis === 'x') {
          tl.to(
            currentStage,
            { x: 0, duration: 1.55, ease: 'power3.inOut' },
            0.35,
          );
          tl.to(
            outgoingSurface,
            { x: -vw, duration: 1.55, ease: 'power3.inOut' },
            0.35,
          );
          if (paatiLayerEl) {
            tl.to(
              paatiLayerEl,
              { x: 16, duration: 1.55, ease: 'power3.inOut' },
              0.35,
            );
            tl.call(
              () => {
                if (paatiRef.current) {
                  poseToGsap(paatiRef.current, 'run-b', 0.25);
                }
              },
              [],
              0.75,
            );
            tl.call(
              () => {
                if (paatiRef.current) {
                  poseToGsap(paatiRef.current, 'run-a', 0.25);
                }
              },
              [],
              1.25,
            );
          }
        } else {
          tl.to(
            currentStage,
            { y: 0, duration: 1.55, ease: 'power3.inOut' },
            0.35,
          );
          tl.to(
            outgoingSurface,
            { y: -vh, duration: 1.55, ease: 'power3.inOut' },
            0.35,
          );
          if (spec.accent === 'scooter-speed' && scooterLayerEl) {
            tl.to(
              scooterLayerEl,
              {
                y: scooterDestTop,
                x: 0,
                rotation: 0,
                duration: 1.55,
                ease: 'power3.inOut',
              },
              0.35,
            );
          } else if (paatiLayerEl) {
            tl.to(
              paatiLayerEl,
              { y: 12, duration: 1.55, ease: 'power3.inOut' },
              0.35,
            );
            if (targetNormalized === '/combos') {
              tl.call(
                () => {
                  if (paatiRef.current) {
                    poseToGsap(paatiRef.current, 'pack-parcel', 0.28);
                    applyExpression(paatiRef.current, 'celebrating', 0.25);
                  }
                },
                [],
                1.25,
              );
            }
          }
        }

        // 1.90-2.25s: Settle incoming page at (0,0) and release character cleanly (0.35s)
        tl.call(() => setTransitionPhase('SETTLING'), [], 1.9);

        if (spec.accent === 'scooter-speed' && scooterLayerEl) {
          tl.to(
            scooterLayerEl,
            {
              y: scooterDestTop,
              x: 0,
              opacity: 0,
              rotation: 0,
              duration: 0.35,
              ease: 'power2.out',
            },
            1.9,
          );
        } else if (paatiLayerEl) {
          tl.call(
            () => {
              if (paatiRef.current) {
                poseToGsap(paatiRef.current, 'hero-idle', 0.24);
              }
            },
            [],
            1.9,
          );
          tl.to(
            paatiLayerEl,
            { opacity: 0, duration: 0.35, ease: 'power2.out' },
            1.9,
          );
        }

        activeTlRef.current = tl;
      });
    },
    [
      location.pathname,
      location.search,
      navigate,
      reducedMotion,
      resetTransition,
      setTransitionPhase,
    ],
  );

  const isTransitioning = phase !== 'IDLE';
  const motionViewportEl = motionViewportRef.current;

  return (
    <CinematicNavigationContext.Provider
      value={{
        isTransitioning,
        transitionPhase: phase,
        motionViewportRef,
        outgoingHostRef,
        pageStageRef,
        navigateWithTransition,
      }}
    >
      {children}

      {isTransitioning &&
        motionViewportEl &&
        createPortal(
          <div
            className={`thuli-nav-transition thuli-nav-transition--${transitionAxis} thuli-nav-transition--${transitionAccent}`}
            aria-hidden="true"
          >
            {transitionAccent === 'scooter-speed' ? (
              <div ref={scooterLayerRef} className="thuli-scooter-transition-layer">
                <div className="thuli-scooter-transition-rig">
                  <ScooterRig
                    ref={scooterRef}
                    className="thuli-rig"
                    ariaLabel=""
                  />
                </div>
              </div>
            ) : (
              <div
                ref={paatiLayerRef}
                className={`thuli-paati-transition-layer thuli-paati-transition-layer--${transitionAxis}`}
              >
                <PaatiRig
                  ref={paatiRef}
                  showBottle={false}
                  className="thuli-rig"
                  ariaLabel=""
                />
              </div>
            )}
          </div>,
          motionViewportEl,
        )}
    </CinematicNavigationContext.Provider>
  );
}

export function useCinematicNavigation(): CinematicNavigationContextValue {
  const ctx = useContext(CinematicNavigationContext);
  if (!ctx) {
    throw new Error(
      'useCinematicNavigation must be used within CinematicNavigationProvider',
    );
  }
  return ctx;
}
