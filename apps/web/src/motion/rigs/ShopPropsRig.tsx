import { forwardRef, useImperativeHandle, useRef } from 'react';
import transparentBottleImg from '../../assets/products/05-transparent-bottle.webp';

export interface FlyingBottleSvgProps {
  className?: string;
  ariaLabel?: string;
}

/**
 * Throw-trajectory Thuli 100 ml bottle matching Paati's vector aesthetic.
 */
export const FlyingBottleSvg = forwardRef<SVGSVGElement, FlyingBottleSvgProps>(
  function FlyingBottleSvg({ className, ariaLabel = 'Thuli bottle' }, ref) {
    return (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="-12 -10 124 252"
        fill="none"
        className={className}
        role="img"
        aria-label={ariaLabel}
      >
        <image
          href={transparentBottleImg}
          x="-12"
          y="-10"
          width="124"
          height="252"
          preserveAspectRatio="xMidYMid meet"
        />
      </svg>
    );
  },
);

export interface ParcelBoxRigRefs {
  root: SVGGElement | null;
  boxBody: SVGGElement | null;
  flapLeft: SVGGElement | null;
  flapRight: SVGGElement | null;
  slots: Array<SVGGElement | null>;
}

export interface ParcelBoxRigProps {
  className?: string;
  bottleCount?: number;
  viewBox?: string;
  ariaLabel?: string;
}

/**
 * Articulated Neo-Brutalist parcel box rig with open/close flaps and bottle slots.
 */
export const ParcelBoxRig = forwardRef<ParcelBoxRigRefs, ParcelBoxRigProps>(
  function ParcelBoxRig(
    {
      className,
      bottleCount = 1,
      viewBox = '0 0 260 220',
      ariaLabel = 'Thuli parcel box',
    },
    ref,
  ) {
    const rootRef = useRef<SVGGElement | null>(null);
    const boxBodyRef = useRef<SVGGElement | null>(null);
    const flapLeftRef = useRef<SVGGElement | null>(null);
    const flapRightRef = useRef<SVGGElement | null>(null);
    const slot0Ref = useRef<SVGGElement | null>(null);
    const slot1Ref = useRef<SVGGElement | null>(null);
    const slot2Ref = useRef<SVGGElement | null>(null);
    const slot3Ref = useRef<SVGGElement | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        root: rootRef.current,
        boxBody: boxBodyRef.current,
        flapLeft: flapLeftRef.current,
        flapRight: flapRightRef.current,
        slots: [slot0Ref.current, slot1Ref.current, slot2Ref.current, slot3Ref.current],
      }),
      [],
    );

    const clampedCount = Math.max(0, Math.min(4, bottleCount));
    const slotRefs = [slot0Ref, slot1Ref, slot2Ref, slot3Ref];
    const slotOffsets = [64, 96, 128, 160];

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
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ transformOrigin: '130px 180px' }}
        >
          {/* Interior back wall */}
          <path d="M52 74h156v42H52Z" fill="#161616" />

          {/* Bottle Slots */}
          {slotOffsets.map((xPos, idx) => (
            <g
              key={xPos}
              ref={slotRefs[idx]}
              style={{
                transformOrigin: `${xPos + 16}px 104px`,
                opacity: idx < clampedCount ? 1 : 0,
              }}
            >
              <image
                href={transparentBottleImg}
                x={xPos - 1}
                y="30"
                width="34"
                height="74"
                preserveAspectRatio="xMidYMid meet"
              />
            </g>
          ))}

          {/* Box Body */}
          <g ref={boxBodyRef}>
            <path d="M44 96h172v96H44Z" fill="#ffc82f" />
            <path d="M74 120h112v48H74Z" fill="#fff" />
            <text
              x="130"
              y="152"
              textAnchor="middle"
              fontFamily="Arial, sans-serif"
              fontWeight="900"
              fontSize="24"
              fill="#161616"
              stroke="none"
            >
              thuli.
            </text>
          </g>

          {/* Left Flap */}
          <g ref={flapLeftRef} style={{ transformOrigin: '44px 96px' }}>
            <path d="M44 96l-24-32h88l22 32Z" fill="#ffcd32" />
          </g>

          {/* Right Flap */}
          <g ref={flapRightRef} style={{ transformOrigin: '216px 96px' }}>
            <path d="M216 96l24-32h-88l-22 32Z" fill="#ffcd32" />
          </g>
        </g>
      </svg>
    );
  },
);

export interface PaperTearMaskSvgProps {
  className?: string;
  fill?: string;
  stroke?: string;
}

/**
 * Jagged torn paper edge SVG for Neo-Brutalist transitions and reveals.
 */
export function PaperTearMaskSvg({
  className,
  fill = '#ffcd32',
  stroke = '#161616',
}: PaperTearMaskSvgProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1200 120"
      preserveAspectRatio="none"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M0 0h1200v68l-46 18-52-24-48 26-56-22-44 28-60-26-50 22-54-28-48 24-58-22-46 26-54-24-52 28-56-24-48 22-54-26-50 24-56-22-46 26-56-24-50 22-52-26-44 24L0 68Z"
        fill={fill}
      />
      <path
        d="M0 68l30-16 52 26 50-22 56 24 46-26 56 22 50-24 54 26 48-22 56 24 52-28 54 24 46-26 58 22 48-24 54 28 50-22 60 26 44-28 56 22 48-26 52 24 46-18"
        stroke={stroke}
        strokeWidth="6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
