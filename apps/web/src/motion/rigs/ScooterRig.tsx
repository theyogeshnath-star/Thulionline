import { forwardRef, useId, useImperativeHandle, useRef } from 'react';

export interface SeatedScooterRigRefs {
  root: SVGGElement | null;
  assembly: SVGGElement | null;
  wheelRear: SVGGElement | null;
  wheelFront: SVGGElement | null;
  eyes: SVGGElement | null;
  speedLines: SVGGElement | null;
}

export type ScooterRigRefs = SeatedScooterRigRefs;

export interface SeatedScooterRigProps {
  className?: string;
  viewBox?: string;
  ariaLabel?: string;
}

export type ScooterRigProps = SeatedScooterRigProps;

/**
 * Unified seated Paati + Retro Yellow Scooter rig built from the exact original
 * `paati-deliver.svg` vector artwork (`viewBox="0 0 600 560"`).
 * The entire seated Paati, sari, `thuli.` parcel box, scooter chassis, and both
 * wheels (`wheelRear` at 169,471 and `wheelFront` at 466,471) live inside
 * `<g ref={assemblyRef}>` so wheels and chassis always move together as one
 * connected unit.
 */
export const SeatedScooterRig = forwardRef<SeatedScooterRigRefs, SeatedScooterRigProps>(
  function SeatedScooterRig(
    {
      className,
      viewBox = '0 0 600 560',
      ariaLabel = 'Paati riding a retro yellow delivery scooter with a Thuli parcel',
    },
    ref,
  ) {
    const checksPatternId = useId();
    const rootRef = useRef<SVGGElement | null>(null);
    const assemblyRef = useRef<SVGGElement | null>(null);
    const wheelRearRef = useRef<SVGGElement | null>(null);
    const wheelFrontRef = useRef<SVGGElement | null>(null);
    const eyesRef = useRef<SVGGElement | null>(null);
    const speedLinesRef = useRef<SVGGElement | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        root: rootRef.current,
        assembly: assemblyRef.current,
        wheelRear: wheelRearRef.current,
        wheelFront: wheelFrontRef.current,
        eyes: eyesRef.current,
        speedLines: speedLinesRef.current,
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

        <g ref={rootRef}>
          <g ref={speedLinesRef} stroke="#161616" strokeWidth="6" strokeLinecap="round">
            <path d="M15 309h91M5 335h66M31 361h68" />
          </g>

          <g ref={assemblyRef}>
            <g transform="translate(40 0) scale(.78)">
              <g
                stroke="#161616"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path
                  d="M237 277q43 22 86-2l39 12q35 12 39 57l-1 47-35 12-10-32 18 94H176l14-111-28 15-19-29q13-37 52-52Z"
                  fill="#161616"
                />
                <path
                  d="M322 276q26-3 45 14c-14 61-68 108-141 162l-44 13-12-40c71-48 120-94 152-149Z"
                  fill="#ffc82f"
                />
                <path
                  d="M322 276q26-3 45 14c-14 61-68 108-141 162l-44 13-12-40c71-48 120-94 152-149Z"
                  fill={`url(#${checksPatternId})`}
                  stroke="none"
                />
                <path d="M351 285q-29 92-165 173" strokeWidth="3" />
                <path d="M194 421q55 14 155-11l25 55H173Z" fill="#ffc82f" />
                <path
                  d="M206 435l-12 27m37-25-8 27m33-29-4 29m32-32 3 32m25-37 9 37"
                  strokeWidth="3.5"
                />
                <path d="M247 279q25 30 64 5" stroke="#ffc82f" strokeWidth="3" />
              </g>

              <g
                stroke="#161616"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* bun and silver hair */}
                <path
                  d="M218 170c-32 3-65-15-65-46 0-32 31-55 62-44 5-51 53-87 114-80 88 10 121 77 94 145-15 38-48 61-86 63Z"
                  fill="#161616"
                />
                <path
                  d="M166 115q16-30 54-15M224 83q44-66 111-60M241 100q46-69 132-54M278 107q61-58 119-35"
                  fill="none"
                  stroke="white"
                  strokeWidth="4.5"
                />
                <path
                  d="M227 106c28 15 81 11 126-26 15 2 27 14 35 31l1 44c0 48-33 90-78 98-47 9-96-15-113-53l-8-38q-5-30 10-42Z"
                  fill="#fff"
                />
                <path
                  d="M198 153c-23-20-44-2-34 23 6 13 17 19 30 15"
                  fill="#fff"
                />
                <path d="M180 165q11-6 14 6" strokeWidth="3" />
                <circle cx="186" cy="198" r="13" fill="#ffc82f" />
                <path d="M212 132q17-12 35-5m58-2q22-9 35 4" strokeWidth="5" />
                <circle cx="239" cy="158" r="32" fill="#fff" />
                <circle cx="332" cy="158" r="32" fill="#fff" />
                <path d="M271 156q15-12 29 0M207 155l-23-11" fill="none" />
                <g ref={eyesRef} fill="#161616" stroke="none">
                  <ellipse cx="246" cy="160" rx="8" ry="13" />
                  <ellipse cx="325" cy="160" rx="8" ry="13" />
                  <circle cx="249" cy="156" r="3" fill="#fff" />
                  <circle cx="328" cy="156" r="3" fill="#fff" />
                </g>
                <path d="M286 156q-12 27 2 30l10-1" strokeWidth="5" />
                <path
                  d="M248 205q34 10 72-12-3 39-36 40-23 0-36-28Z"
                  fill="#161616"
                  strokeWidth="4"
                />
                <path
                  d="M252 205q32 7 64-10l-8 12q-26 13-51 6"
                  fill="white"
                  stroke="none"
                />
                <path d="M269 226q17-11 31-3" stroke="white" strokeWidth="3" />
                <path
                  d="M212 190l9 3m-10 7 8 5m132-16 8-4m-6 15 8-5"
                  strokeWidth="3"
                />
                <circle cx="286" cy="113" r="7" fill="#161616" stroke="none" />
                <path d="M252 247v27l-19 19 101 4-24-26v-25" fill="white" />
              </g>
            </g>

            <g
              stroke="#161616"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                d="M214 342q-17 39 5 67l79 44 51-18-49-47-44-50"
                fill="#ffc82f"
              />
              <path
                d="M301 436l57 0q16 0 16 14l-56 12-23-5"
                fill="white"
              />
              <path
                d="M330 267q15 24 26 48l89 9 2 29-113-5q-20-4-34-27l-16-23"
                fill="white"
              />
              <path d="M438 325q20-12 30 5l-4 17-23 4Z" fill="white" />
              <path d="M103 329h108v86H103Z" fill="#fff" />
              <path
                d="M103 329l24-24h108l-24 24Zm108 0 24-24v85l-24 25Z"
                fill="#ffc82f"
              />
              <path
                d="M143 329v50h29v-50m-29 0 24-24"
                fill="#ffc82f"
              />
              <g ref={wheelRearRef} style={{ transformOrigin: '169px 471px' }}>
                <circle cx="169" cy="471" r="53" fill="#161616" />
                <circle cx="169" cy="471" r="31" fill="#fff" />
                <path d="M138 471h62m-31-31v62" />
              </g>
              <g ref={wheelFrontRef} style={{ transformOrigin: '466px 471px' }}>
                <circle cx="466" cy="471" r="53" fill="#161616" />
                <circle cx="466" cy="471" r="31" fill="#fff" />
                <path d="M435 471h62m-31-31v62" />
              </g>
              <path
                d="M103 415h113q42-1 64 44h83q47-12 58-57l22-70 22-7 30 58q26 37 8 65h-77q-19 21-58 23H219q-19-55-56-42-32 2-44 20l-21-14q-12-12 5-20Z"
                fill="#ffc82f"
              />
              <path d="M434 334l-12-30h51" fill="none" />
              <circle cx="466" cy="367" r="22" fill="#fff" />
              <path d="M90 412h145" stroke="#161616" strokeWidth="13" />
            </g>
          </g>

          <path
            d="M75 529h470"
            stroke="#161616"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    );
  },
);

export const ScooterRig = SeatedScooterRig;
