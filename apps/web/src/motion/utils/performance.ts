import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export { useInViewPause, useReducedMotion, useScrollProgress } from '../hooks';

let scrollTriggerRegistered = false;

/**
 * Registers GSAP ScrollTrigger once safely on the client.
 */
export function registerGsapPlugins(): void {
  if (scrollTriggerRegistered || typeof window === 'undefined') {
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  scrollTriggerRegistered = true;
}

registerGsapPlugins();

const preloadedRoutes = new Set<string>();

type RouteLoader = () => Promise<unknown>;

const ROUTE_CHUNK_LOADERS: Record<string, RouteLoader> = {
  '/': () => import('../../features/storefront/HomePage'),
  '/product/authentic-aroma': () => import('../../features/storefront/ProductPage'),
  '/combos': () => import('../../features/storefront/CombosPage'),
  '/our-story': () => import('../../features/storefront/StoryPage'),
  '/cart': () => import('../../features/storefront/CartPage'),
  '/track': () => import('../../features/storefront/TrackPage'),
};

function normalizeRoutePath(path: string): string {
  const clean = path.split('?')[0]?.split('#')[0] ?? '/';
  if (clean.length > 1 && clean.endsWith('/')) {
    return clean.slice(0, -1);
  }
  return clean || '/';
}

/**
 * Preloads the route module chunk during transition animations so destination renders stay instant.
 */
export async function preloadRouteChunk(path: string): Promise<void> {
  const normalized = normalizeRoutePath(path);
  if (preloadedRoutes.has(normalized)) {
    return;
  }

  const loader = ROUTE_CHUNK_LOADERS[normalized];
  if (!loader) {
    return;
  }

  preloadedRoutes.add(normalized);
  try {
    await loader();
  } catch {
    preloadedRoutes.delete(normalized);
  }
}

/**
 * Guarantees content visibility if an intro or route animation fails to fire its completion callback.
 */
export function withFailSafeTimeout(ms: number, onTimeout: () => void): () => void {
  const safeMs = Math.max(0, ms);
  let fired = false;

  const timerId = globalThis.setTimeout(() => {
    if (fired) {
      return;
    }
    fired = true;
    onTimeout();
  }, safeMs);

  return () => {
    fired = true;
    globalThis.clearTimeout(timerId);
  };
}
