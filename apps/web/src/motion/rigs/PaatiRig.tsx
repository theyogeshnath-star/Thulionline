import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
} from 'react';
import gsap from 'gsap';
import transparentBottleImg from '../../assets/products/05-transparent-bottle.webp';
import { useReducedMotion } from '../hooks';

export interface PaatiRigRefs {
  root: SVGGElement | null;
  shadow: SVGEllipseElement | null;
  torso: SVGGElement | null;
  hips: SVGGElement | null;
  sariPallu: SVGGElement | null;
  sariPleats: SVGGElement | null;
  head: SVGGElement | null;
  earring: SVGGElement | null;
  eyebrowL: SVGPathElement | null;
  eyebrowR: SVGPathElement | null;
  eyeL: SVGGElement | null;
  eyeR: SVGGElement | null;
  pupilL: SVGGElement | null;
  pupilR: SVGGElement | null;
  mouthHappy: SVGGElement | null;
  mouthExcited: SVGGElement | null;
  mouthStory: SVGGElement | null;
  mouthFocused: SVGGElement | null;
  armLUpper: SVGGElement | null;
  armLFore: SVGGElement | null;
  handL: SVGGElement | null;
  armRUpper: SVGGElement | null;
  armRFore: SVGGElement | null;
  handR: SVGGElement | null;
  legL: SVGGElement | null;
  leftFoot: SVGGElement | null;
  legR: SVGGElement | null;
  rightFoot: SVGGElement | null;
  bottle: SVGGElement | null;
}

export interface PaatiRigProps {
  className?: string;
  showBottle?: boolean;
  interactiveEyeTrack?: boolean;
  viewBox?: string;
  ariaLabel?: string;
}

/**
 * Articulated vector character rig preserving the exact Paati SVG geometry,
 * strokes (#161616), fills (#ffc82f, #ffffff), and strict parent-child hierarchy.
 * Every joint <g> sits at local (0, 0) inside a translate(jx, jy) wrapper so
 * GSAP rotations never drift or detach limbs regardless of bounding-box changes.
 */
export const PaatiRig = forwardRef<PaatiRigRefs, PaatiRigProps>(function PaatiRig(
  {
    className,
    showBottle = true,
    interactiveEyeTrack = false,
    viewBox = '0 -25 600 585',
    ariaLabel = 'Thuli Paati character',
  },
  ref,
) {
  const checksPatternId = useId();
  const reducedMotion = useReducedMotion();
  const svgRef = useRef<SVGSVGElement | null>(null);

  const rootRef = useRef<SVGGElement | null>(null);
  const shadowRef = useRef<SVGEllipseElement | null>(null);
  const torsoRef = useRef<SVGGElement | null>(null);
  const hipsRef = useRef<SVGGElement | null>(null);
  const sariPalluRef = useRef<SVGGElement | null>(null);
  const sariPleatsRef = useRef<SVGGElement | null>(null);
  const headRef = useRef<SVGGElement | null>(null);
  const earringRef = useRef<SVGGElement | null>(null);
  const eyebrowLRef = useRef<SVGPathElement | null>(null);
  const eyebrowRRef = useRef<SVGPathElement | null>(null);
  const eyeLRef = useRef<SVGGElement | null>(null);
  const eyeRRef = useRef<SVGGElement | null>(null);
  const eyeTrackLRef = useRef<SVGGElement | null>(null);
  const eyeTrackRRef = useRef<SVGGElement | null>(null);
  const pupilLRef = useRef<SVGGElement | null>(null);
  const pupilRRef = useRef<SVGGElement | null>(null);
  const mouthHappyRef = useRef<SVGGElement | null>(null);
  const mouthExcitedRef = useRef<SVGGElement | null>(null);
  const mouthStoryRef = useRef<SVGGElement | null>(null);
  const mouthFocusedRef = useRef<SVGGElement | null>(null);
  const armLUpperRef = useRef<SVGGElement | null>(null);
  const armLForeRef = useRef<SVGGElement | null>(null);
  const handLRef = useRef<SVGGElement | null>(null);
  const armRUpperRef = useRef<SVGGElement | null>(null);
  const armRForeRef = useRef<SVGGElement | null>(null);
  const handRRef = useRef<SVGGElement | null>(null);
  const legLRef = useRef<SVGGElement | null>(null);
  const leftFootRef = useRef<SVGGElement | null>(null);
  const legRRef = useRef<SVGGElement | null>(null);
  const rightFootRef = useRef<SVGGElement | null>(null);
  const bottleRef = useRef<SVGGElement | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      root: rootRef.current,
      shadow: shadowRef.current,
      torso: torsoRef.current,
      hips: hipsRef.current,
      sariPallu: sariPalluRef.current,
      sariPleats: sariPleatsRef.current,
      head: headRef.current,
      earring: earringRef.current,
      eyebrowL: eyebrowLRef.current,
      eyebrowR: eyebrowRRef.current,
      eyeL: eyeLRef.current,
      eyeR: eyeRRef.current,
      pupilL: pupilLRef.current,
      pupilR: pupilRRef.current,
      mouthHappy: mouthHappyRef.current,
      mouthExcited: mouthExcitedRef.current,
      mouthStory: mouthStoryRef.current,
      mouthFocused: mouthFocusedRef.current,
      armLUpper: armLUpperRef.current,
      armLFore: armLForeRef.current,
      handL: handLRef.current,
      armRUpper: armRUpperRef.current,
      armRFore: armRForeRef.current,
      handR: handRRef.current,
      legL: legLRef.current,
      leftFoot: leftFootRef.current,
      legR: legRRef.current,
      rightFoot: rightFootRef.current,
      bottle: bottleRef.current,
    }),
    [],
  );

  useEffect(() => {
    const trackL = eyeTrackLRef.current;
    const trackR = eyeTrackRRef.current;
    if (!interactiveEyeTrack || reducedMotion || typeof window === 'undefined' || !trackL || !trackR) {
      return;
    }

    const qxL = gsap.quickTo(trackL, 'x', { duration: 0.2, ease: 'power2.out' });
    const qyL = gsap.quickTo(trackL, 'y', { duration: 0.2, ease: 'power2.out' });
    const qxR = gsap.quickTo(trackR, 'x', { duration: 0.2, ease: 'power2.out' });
    const qyR = gsap.quickTo(trackR, 'y', { duration: 0.2, ease: 'power2.out' });

    const handlePointerMove = (event: PointerEvent) => {
      const svg = svgRef.current;
      if (!svg) {
        return;
      }
      const rect = svg.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return;
      }
      const centerX = rect.left + rect.width * 0.48;
      const centerY = rect.top + rect.height * 0.32;
      const normX = Math.max(-1, Math.min(1, (event.clientX - centerX) / (rect.width * 0.6)));
      const normY = Math.max(-1, Math.min(1, (event.clientY - centerY) / (rect.height * 0.6)));
      const ox = normX * 3.5;
      const oy = normY * 2.5;
      qxL(ox);
      qyL(oy);
      qxR(ox);
      qyR(oy);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      gsap.killTweensOf([trackL, trackR]);
      gsap.set([trackL, trackR], { x: 0, y: 0 });
    };
  }, [interactiveEyeTrack, reducedMotion]);

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      fill="none"
      className={className}
      role="img"
      aria-label={ariaLabel}
    >
      <defs>
        <pattern
          id={checksPatternId}
          width="28"
          height="28"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(18)"
        >
          <path d="M0 0V28M0 0H28" stroke="#171717" strokeWidth="1.5" opacity=".4" />
        </pattern>
      </defs>

      <ellipse
        ref={shadowRef}
        cx="304"
        cy="528"
        rx="159"
        ry="12"
        fill="#161616"
        opacity=".12"
        style={{ transformOrigin: '304px 528px' }}
      />

      {/* Root */}
      <g transform="translate(300 460)">
        <g ref={rootRef} style={{ transformOrigin: '0px 0px' }}>
          {/* Torso */}
          <g transform="translate(-20 -40)">
            <g ref={torsoRef} style={{ transformOrigin: '0px 0px' }}>
              {/* Hips -> Legs -> Feet (relative to torso at 280, 420) */}
              <g transform="translate(-5 28)">
                <g
                  ref={hipsRef}
                  stroke="#161616"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ transformOrigin: '0px 0px' }}
                >
                  {/* Left Leg (hip at -60, 4 -> world 215, 452) */}
                  <g transform="translate(-60 4)">
                    <g ref={legLRef} style={{ transformOrigin: '0px 0px' }}>
                      <path d="M-8 -12l-9 48 38 9 9-54Z" fill="#fff" />
                      {/* Left Foot (ankle at -13, 42 -> world 202, 494) */}
                      <g transform="translate(-13 42)">
                        <g ref={leftFootRef} style={{ transformOrigin: '0px 0px' }}>
                          <path
                            d="M6 -14l-48 23q-13 10 7 18l64-1q12-2 9-17l-10-23Z"
                            fill="#fff"
                          />
                          <path d="M-47 10q31 4 59-7l14 15" stroke="#161616" strokeWidth="4" />
                        </g>
                      </g>
                    </g>
                  </g>

                  {/* Right Leg (hip at 37, 4 -> world 312, 452) */}
                  <g transform="translate(37 4)">
                    <g ref={legRRef} style={{ transformOrigin: '0px 0px' }}>
                      <path d="M-3 -10l18 41 14 11 11-12-21-40Z" fill="#fff" />
                      {/* Right Foot (ankle at 23, 40 -> world 335, 492) */}
                      <g transform="translate(23 40)">
                        <g ref={rightFootRef} style={{ transformOrigin: '0px 0px' }}>
                          <path
                            d="M-12 -12l19 19 26-14q15-5 17 9l-28 30q-8 6-23-7l-19-24Z"
                            fill="#fff"
                          />
                          <path d="M14 5l15 9" stroke="#161616" strokeWidth="4" />
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </g>

              {/* Viewer-Left Arm (shoulder at -88, -116 -> world 192, 304) */}
              <g transform="translate(-88 -116)">
                <g
                  ref={armLUpperRef}
                  stroke="#161616"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ transformOrigin: '0px 0px' }}
                >
                  <path d="M8 -8l-73-18q-5-12 12-22l34 22 38 14Z" fill="#fff" />
                  {/* Forearm (elbow at -52, -36 -> world 140, 268) */}
                  <g transform="translate(-52 -36)">
                    <g ref={armLForeRef} style={{ transformOrigin: '0px 0px' }}>
                      <path d="M-11 16l-18-61 28-16 29 54Z" fill="#fff" />
                      {/* Hand (wrist at -16, -52 -> world 124, 216) */}
                      <g transform="translate(-16 -52)">
                        <g ref={handLRef} style={{ transformOrigin: '0px 0px' }}>
                          <path
                            d="M-12 14q-13-19-22-33l-15-21q-8-13 3-19 8-3 18 10l10 12-3-34q-1-15 10-16 10 0 12 14l5 30 8-28q4-13 15-9 10 4 5 18l-8 28 16-12q12-6 17 5 3 8-7 16l-25 22-14 24Z"
                            fill="#fff"
                          />
                          <path d="M-13 1l29-13m-25 24 29-13" stroke="#ffc82f" strokeWidth="6" />
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </g>

              {/* Viewer-Right Arm (shoulder at 106, -84 -> world 386, 336) */}
              <g transform="translate(106 -84)">
                <g
                  ref={armRUpperRef}
                  stroke="#161616"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ transformOrigin: '0px 0px' }}
                >
                  <path d="M-14 -10l64-7q10 20 8 44l-65 7Z" fill="#fff" />
                  {/* Forearm (elbow at 56, 4 -> world 442, 340) */}
                  <g transform="translate(56 4)">
                    <g ref={armRForeRef} style={{ transformOrigin: '0px 0px' }}>
                      <path d="M-12 -14l25-42 28 12-17 56q-7 10-24 12Z" fill="#fff" />
                      {/* Hand (wrist at 27, -50 -> world 469, 290) */}
                      <g transform="translate(27 -50)">
                        <g ref={handRRef} style={{ transformOrigin: '0px 0px' }}>
                          {showBottle ? (
                            <g
                              ref={bottleRef}
                              transform="translate(-25 -224)"
                              style={{ transformOrigin: '49px 115px' }}
                            >
                              <image
                                href={transparentBottleImg}
                                x="-12"
                                y="-6"
                                width="122"
                                height="244"
                                preserveAspectRatio="xMidYMid meet"
                              />
                            </g>
                          ) : null}

                          <path
                            d="M-14 -5q-8-18 2-28l17-14q9-5 13 3l-5 12 14-3q15 1 11 15l-13 19-11 7Z"
                            fill="#fff"
                          />
                          <path d="M-20 8l27 9m-30 1 27 9" stroke="#ffc82f" strokeWidth="6" />
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </g>

              {/* Sari & Blouse (relative to torso 280, 420) */}
              <g
                transform="translate(-280 -420)"
                stroke="#161616"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path
                  d="M237 277q43 22 86-2l39 12q35 12 39 57l-1 47-35 12-10-32 18 94H176l14-111-28 15-19-29q13-37 52-52Z"
                  fill="#161616"
                />
                <g transform="translate(275 415)">
                  <g ref={sariPleatsRef} style={{ transformOrigin: '0px 0px' }}>
                    <path d="M-81 6q55 14 155-11l25 55H-102Z" fill="#ffc82f" />
                    <path
                      d="M-69 20l-12 27m37-25-8 27m33-29-4 29m32-32 3 32m25-37 9 37"
                      strokeWidth="3.5"
                    />
                  </g>
                </g>
                <g transform="translate(322 282)">
                  <g ref={sariPalluRef} style={{ transformOrigin: '0px 0px' }}>
                    <path
                      d="M0 -6q26-3 45 14c-14 61-68 108-141 162l-44 13-12-40c71-48 120-94 152-149Z"
                      fill="#ffc82f"
                    />
                    <path
                      d="M0 -6q26-3 45 14c-14 61-68 108-141 162l-44 13-12-40c71-48 120-94 152-149Z"
                      fill={`url(#${checksPatternId})`}
                      stroke="none"
                    />
                    <path d="M29 3q-29 92-165 173" strokeWidth="3" />
                  </g>
                </g>
                <path d="M247 279q25 30 64 5" stroke="#ffc82f" strokeWidth="3" />
              </g>

              {/* Articulated Head (neck pivot at 6, -160 -> world 286, 260) */}
              <g transform="translate(6 -160)">
                <g
                  ref={headRef}
                  stroke="#161616"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ transformOrigin: '0px 0px' }}
                >
                  <g transform="translate(-286 -260)">
                    {/* Neck */}
                    <path d="M252 247v27l-19 19 101 4-24-26v-25" fill="#fff" />

                    {/* Bun and silver hair */}
                    <path
                      d="M218 170c-32 3-65-15-65-46 0-32 31-55 62-44 5-51 53-87 114-80 88 10 121 77 94 145-15 38-48 61-86 63Z"
                      fill="#161616"
                    />
                    <path
                      d="M166 115q16-30 54-15M224 83q44-66 111-60M241 100q46-69 132-54M278 107q61-58 119-35"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="4.5"
                    />

                    {/* Face & Ear */}
                    <path
                      d="M227 106c28 15 81 11 126-26 15 2 27 14 35 31l1 44c0 48-33 90-78 98-47 9-96-15-113-53l-8-38q-5-30 10-42Z"
                      fill="#fff"
                    />
                    <path d="M198 153c-23-20-44-2-34 23 6 13 17 19 30 15" fill="#fff" />
                    <path d="M180 165q11-6 14 6" strokeWidth="3" />

                    {/* Gold Earring */}
                    <g transform="translate(186 186)">
                      <g ref={earringRef} style={{ transformOrigin: '0px 0px' }}>
                        <circle cx="0" cy="12" r="13" fill="#ffc82f" />
                      </g>
                    </g>

                    {/* Eyebrows */}
                    <path
                      ref={eyebrowLRef}
                      d="M212 132q17-12 35-5"
                      strokeWidth="5"
                      style={{ transformOrigin: '230px 128px' }}
                    />
                    <path
                      ref={eyebrowRRef}
                      d="M305 125q22-9 35 4"
                      strokeWidth="5"
                      style={{ transformOrigin: '322px 127px' }}
                    />

                    {/* Round Glasses */}
                    <circle cx="239" cy="158" r="32" fill="#fff" />
                    <circle cx="332" cy="158" r="32" fill="#fff" />
                    <path d="M271 156q15-12 29 0M207 155l-23-11" fill="none" />

                    {/* Articulated Eyes & Pupils */}
                    <g ref={eyeLRef} style={{ transformOrigin: '246px 160px' }}>
                      <g ref={eyeTrackLRef}>
                        <g ref={pupilLRef} style={{ transformOrigin: '246px 160px' }}>
                          <ellipse cx="246" cy="160" rx="8" ry="13" fill="#161616" stroke="none" />
                          <circle cx="249" cy="156" r="3" fill="#fff" stroke="none" />
                        </g>
                      </g>
                    </g>
                    <g ref={eyeRRef} style={{ transformOrigin: '325px 160px' }}>
                      <g ref={eyeTrackRRef}>
                        <g ref={pupilRRef} style={{ transformOrigin: '325px 160px' }}>
                          <ellipse cx="325" cy="160" rx="8" ry="13" fill="#161616" stroke="none" />
                          <circle cx="328" cy="156" r="3" fill="#fff" stroke="none" />
                        </g>
                      </g>
                    </g>

                    {/* Nose */}
                    <path d="M286 156q-12 27 2 30l10-1" strokeWidth="5" />

                    {/* Mutually Exclusive Expression Mouths */}
                    <g
                      ref={mouthHappyRef}
                      data-mouth="happy"
                      style={{ transformOrigin: '284px 216px', visibility: 'visible', display: 'inline' }}
                    >
                      <path
                        d="M248 209q34 10 72-12-3 39-36 40-23 0-36-28Z"
                        fill="#161616"
                        strokeWidth="4"
                      />
                      <path d="M252 209q32 7 64-10l-8 12q-26 13-51 6" fill="#fff" stroke="none" />
                      <path d="M269 230q17-11 31-3" stroke="#fff" strokeWidth="3" />
                    </g>

                    <g
                      ref={mouthExcitedRef}
                      data-mouth="excited"
                      style={{ transformOrigin: '284px 218px', visibility: 'hidden', display: 'none' }}
                    >
                      <path
                        d="M246 210q38 11 74-12-4 42-38 43-24 0-36-31Z"
                        fill="#161616"
                        strokeWidth="4"
                      />
                      <path d="M251 210q33 8 64-10l-7 12q-26 13-52 6" fill="#fff" stroke="none" />
                      <path d="M266 234q19-11 34-2" stroke="#ffc82f" strokeWidth="4" />
                    </g>

                    <g
                      ref={mouthStoryRef}
                      data-mouth="story"
                      style={{ transformOrigin: '284px 214px', visibility: 'hidden', display: 'none' }}
                    >
                      <ellipse cx="284" cy="214" rx="14" ry="11" fill="#161616" strokeWidth="4" />
                      <ellipse cx="284" cy="218" rx="7" ry="4" fill="#ffc82f" stroke="none" />
                    </g>

                    <g
                      ref={mouthFocusedRef}
                      data-mouth="focused"
                      style={{ transformOrigin: '284px 210px', visibility: 'hidden', display: 'none' }}
                    >
                      <path
                        d="M256 208q28 10 56-4"
                        fill="none"
                        stroke="#161616"
                        strokeWidth="5"
                      />
                    </g>

                    {/* Cheek lines & Bindi */}
                    <path d="M212 190l9 3m-10 7 8 5m132-16 8-4m-6 15 8-5" strokeWidth="3" />
                    <circle cx="286" cy="113" r="7" fill="#161616" stroke="none" />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
});
