import { useEffect, useState, type RefObject } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function getInitialReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Subscribes to the OS / browser `prefers-reduced-motion: reduce` media query.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(getInitialReducedMotion);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    setReduced(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setReduced(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  return reduced;
}

/**
 * Pauses SVG/CSS/GSAP rigs when their target element is outside the viewport.
 */
export function useInViewPause<T extends Element>(
  ref: RefObject<T | null>,
  rootMargin = '120px 0px',
): boolean {
  const [isPaused, setIsPaused] = useState<boolean>(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) {
          return;
        }
        setIsPaused(!entry.isIntersecting);
      },
      {
        root: null,
        rootMargin,
        threshold: 0.01,
      },
    );

    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [ref, rootMargin]);

  return isPaused;
}

/**
 * Lightweight rAF-throttled scroll progress in [0, 1] as `ref` traverses the viewport.
 */
export function useScrollProgress<T extends Element>(
  ref: RefObject<T | null>,
): number {
  const reducedMotion = useReducedMotion();
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setProgress(0);
      return;
    }

    let frameId: number | null = null;

    const measure = () => {
      frameId = null;
      const element = ref.current;
      if (!element) {
        return;
      }
      const rect = element.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 1;
      const totalTravel = viewportHeight + rect.height;
      if (totalTravel <= 0) {
        setProgress(0);
        return;
      }
      const raw = (viewportHeight - rect.top) / totalTravel;
      const clamped = Math.min(1, Math.max(0, raw));
      setProgress((prev) => (Math.abs(prev - clamped) < 0.002 ? prev : clamped));
    };

    const scheduleMeasure = () => {
      if (frameId !== null) {
        return;
      }
      frameId = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', scheduleMeasure, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });

    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
      window.removeEventListener('scroll', scheduleMeasure);
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, [ref, reducedMotion]);

  return progress;
}
