import { forwardRef, useImperativeHandle, useRef } from 'react';

export interface TamilTownRigRefs {
  root: SVGGElement | null;
  gopuram: SVGGElement | null;
  palmTrees: SVGGElement | null;
  houses: SVGGElement | null;
  kolamLamp: SVGGElement | null;
  dustClouds: SVGGElement | null;
  impactRings: SVGGElement | null;
  particles: SVGGElement | null;
}

export interface TamilTownRigProps {
  className?: string;
  viewBox?: string;
  showImpactFx?: boolean;
  ariaLabel?: string;
}

/**
 * Minimal original Tamil environment backdrop + Neo-Brutalist impact FX:
 * temple gopuram silhouette, palm trees, tiled houses, kolam & brass lamp,
 * dust clouds, impact rings, and particles.
 */
export const TamilTownRig = forwardRef<TamilTownRigRefs, TamilTownRigProps>(function TamilTownRig(
  {
    className,
    viewBox = '0 0 960 320',
    showImpactFx = true,
    ariaLabel = 'Tamil town street backdrop',
  },
  ref,
) {
  const rootRef = useRef<SVGGElement | null>(null);
  const gopuramRef = useRef<SVGGElement | null>(null);
  const palmTreesRef = useRef<SVGGElement | null>(null);
  const housesRef = useRef<SVGGElement | null>(null);
  const kolamLampRef = useRef<SVGGElement | null>(null);
  const dustCloudsRef = useRef<SVGGElement | null>(null);
  const impactRingsRef = useRef<SVGGElement | null>(null);
  const particlesRef = useRef<SVGGElement | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      root: rootRef.current,
      gopuram: gopuramRef.current,
      palmTrees: palmTreesRef.current,
      houses: housesRef.current,
      kolamLamp: kolamLampRef.current,
      dustClouds: dustCloudsRef.current,
      impactRings: impactRingsRef.current,
      particles: particlesRef.current,
    }),
    [],
  );

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      fill="none"
      className={className}
      role="img"
      aria-label={ariaLabel}
    >
      <g
        ref={rootRef}
        stroke="#161616"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Temple Gopuram Silhouette */}
        <g ref={gopuramRef} style={{ transformOrigin: '170px 260px' }}>
          <path
            d="M110 260l14-42h92l14 42ZM126 218l10-36h68l10 36ZM140 182l8-32h44l8 32ZM154 150l6-24h20l6 24Z"
            fill="#161616"
          />
          {/* Kalasam finials */}
          <path d="M162 126v-10m8 10v-14m8 14v-10" stroke="#ffc82f" strokeWidth="4" />
          <path d="M126 218h88M140 182h60M154 150h32" stroke="#ffc82f" strokeWidth="3" />
        </g>

        {/* Palm Trees */}
        <g ref={palmTreesRef} style={{ transformOrigin: '340px 260px' }}>
          <path d="M320 260q16-64 6-132" strokeWidth="8" />
          <path
            d="M326 128q-34-18-56 4M326 128q-28-34-54-22M326 128q6-38 34-34M326 128q36-18 54 8M326 128q26 12 36 36"
            fill="none"
            strokeWidth="5"
          />
          <path d="M770 260q-12-56-4-112" strokeWidth="7" />
          <path
            d="M766 148q-28-14-46 6M766 148q-20-30-42-18M766 148q10-32 32-24M766 148q30-10 42 14"
            fill="none"
            strokeWidth="4.5"
          />
        </g>

        {/* Tiled Tamil Houses */}
        <g ref={housesRef} style={{ transformOrigin: '560px 260px' }}>
          {/* House 1 */}
          <path d="M430 188h136v72H430Z" fill="#fff" />
          <path d="M416 188l24-36h116l24 36Z" fill="#ffc82f" />
          <path d="M448 152v36m34-36v36m34-36v36m34-36v36" strokeWidth="3" />
          <rect x="484" y="210" width="28" height="50" fill="#161616" />
          <rect x="446" y="208" width="22" height="22" fill="#ffc82f" />

          {/* House 2 */}
          <path d="M586 198h114v62H586Z" fill="#fff" />
          <path d="M576 198l18-30h98l18 30Z" fill="#161616" />
          <rect x="628" y="216" width="24" height="44" fill="#ffc82f" />
        </g>

        {/* Kolam & Brass Kuthuvilakku Lamp */}
        <g ref={kolamLampRef} style={{ transformOrigin: '860px 260px' }}>
          {/* Kolam pattern on ground */}
          <path
            d="M812 276q24-14 48 0t-48 0ZM836 260q14 16 0 32t0-32Z"
            fill="none"
            stroke="#161616"
            strokeWidth="3"
          />
          {/* Brass lamp */}
          <path d="M862 246h32l-10-14h-12Z" fill="#ffc82f" />
          <path d="M878 232v-28" strokeWidth="5" />
          <path d="M862 204h32l-16 10Z" fill="#ffc82f" />
          {/* Flame */}
          <path d="M878 186q-8 10 0 14 8-4 0-14Z" fill="#ffc82f" strokeWidth="3" />
        </g>

        {/* Ground line */}
        <path d="M16 260h928" strokeWidth="6" />

        {/* Impact FX Layers (initially hidden for superhero landing / action bursts) */}
        {showImpactFx ? (
          <>
            <g ref={dustCloudsRef} style={{ opacity: 0, transformOrigin: '480px 260px' }}>
              <path
                d="M366 258q-16-24 10-34 12-16 32-4 14 10 8 38Z"
                fill="#fff"
              />
              <path
                d="M594 258q16-24-10-34-12-16-32-4-14 10-8 38Z"
                fill="#fff"
              />
            </g>
            <g ref={impactRingsRef} style={{ opacity: 0, transformOrigin: '480px 260px' }}>
              <ellipse cx="480" cy="262" rx="90" ry="14" fill="none" stroke="#161616" strokeWidth="4" />
              <ellipse cx="480" cy="262" rx="145" ry="22" fill="none" stroke="#ffc82f" strokeWidth="4" />
            </g>
            <g ref={particlesRef} style={{ opacity: 0, transformOrigin: '480px 220px' }}>
              <path
                d="M396 206l5 12 12 5-12 5-5 12-5-12-12-5 12-5Z"
                fill="#ffc82f"
                stroke="#161616"
                strokeWidth="3"
              />
              <path
                d="M564 202l5 12 12 5-12 5-5 12-5-12-12-5 12-5Z"
                fill="#ffc82f"
                stroke="#161616"
                strokeWidth="3"
              />
              <circle cx="426" cy="182" r="5" fill="#161616" stroke="none" />
              <circle cx="534" cy="186" r="5" fill="#161616" stroke="none" />
            </g>
          </>
        ) : null}
      </g>
    </svg>
  );
});
