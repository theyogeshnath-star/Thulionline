import { forwardRef, useImperativeHandle, useRef } from 'react';

export interface ChildrenRigRefs {
  root: SVGGElement | null;
  child1Body: SVGGElement | null;
  child1Head: SVGGElement | null;
  child1EyeL: SVGGElement | null;
  child1EyeR: SVGGElement | null;
  child2Body: SVGGElement | null;
  child2Head: SVGGElement | null;
  child2EyeL: SVGGElement | null;
  child2EyeR: SVGGElement | null;
}

export interface ChildrenRigProps {
  className?: string;
  viewBox?: string;
  ariaLabel?: string;
}

/**
 * Two seated Tamil children listening to Paati's storytelling,
 * with articulated heads, blinking eyes, and leaning bodies.
 */
export const ChildrenRig = forwardRef<ChildrenRigRefs, ChildrenRigProps>(function ChildrenRig(
  {
    className,
    viewBox = '0 0 420 260',
    ariaLabel = 'Two children listening to Paati',
  },
  ref,
) {
  const rootRef = useRef<SVGGElement | null>(null);
  const child1BodyRef = useRef<SVGGElement | null>(null);
  const child1HeadRef = useRef<SVGGElement | null>(null);
  const child1EyeLRef = useRef<SVGGElement | null>(null);
  const child1EyeRRef = useRef<SVGGElement | null>(null);
  const child2BodyRef = useRef<SVGGElement | null>(null);
  const child2HeadRef = useRef<SVGGElement | null>(null);
  const child2EyeLRef = useRef<SVGGElement | null>(null);
  const child2EyeRRef = useRef<SVGGElement | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      root: rootRef.current,
      child1Body: child1BodyRef.current,
      child1Head: child1HeadRef.current,
      child1EyeL: child1EyeLRef.current,
      child1EyeR: child1EyeRRef.current,
      child2Body: child2BodyRef.current,
      child2Head: child2HeadRef.current,
      child2EyeL: child2EyeLRef.current,
      child2EyeR: child2EyeRRef.current,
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
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Woven mat */}
        <path
          d="M28 228h364l-18 18H46Z"
          fill="#ffc82f"
        />
        <path
          d="M72 237h276"
          strokeWidth="3"
          strokeDasharray="10 10"
        />

        {/* Child 1 (Left, girl with braided pigtails) */}
        <g ref={child1BodyRef} style={{ transformOrigin: '122px 225px' }}>
          {/* Crossed legs */}
          <path
            d="M78 214q20-16 44-10t44 10q12 12-6 18H84q-18-6-6-18Z"
            fill="#161616"
          />
          {/* Dress */}
          <path
            d="M96 146q26-8 52 0l16 64H80Z"
            fill="#ffc82f"
          />
          {/* Resting hands on knees */}
          <path d="M95 162l-18 32 16 8" fill="#fff" />
          <path d="M149 162l18 32-16 8" fill="#fff" />
          {/* Neck connector */}
          <path d="M113 136v16h18v-16" fill="#fff" />

          <g ref={child1HeadRef} style={{ transformOrigin: '122px 142px' }}>
            {/* Extended neck inside head group so nodding never detaches */}
            <path d="M113 134v24h18v-24" fill="#fff" />
            {/* Hair & pigtails */}
            <path
              d="M84 112q-18 8-14 28l12-6m76-22q18 8 14 28l-12-6"
              fill="#161616"
            />
            <circle cx="72" cy="118" r="6" fill="#ffc82f" />
            <circle cx="172" cy="118" r="6" fill="#ffc82f" />
            <path
              d="M82 110c0-28 20-46 40-46s40 18 40 46c0 6-3 12-6 16H88c-3-4-6-10-6-16Z"
              fill="#161616"
            />
            {/* Face */}
            <circle cx="122" cy="112" r="34" fill="#fff" />
            <path d="M88 106q34-18 68 0" fill="#161616" />
            {/* Bindi */}
            <circle cx="122" cy="98" r="3.5" fill="#161616" stroke="none" />
            {/* Eyes */}
            <g ref={child1EyeLRef} style={{ transformOrigin: '108px 113px' }}>
              <ellipse cx="108" cy="113" rx="4.5" ry="6.5" fill="#161616" stroke="none" />
              <circle cx="109.5" cy="111" r="1.8" fill="#fff" stroke="none" />
            </g>
            <g ref={child1EyeRRef} style={{ transformOrigin: '136px 113px' }}>
              <ellipse cx="136" cy="113" rx="4.5" ry="6.5" fill="#161616" stroke="none" />
              <circle cx="137.5" cy="111" r="1.8" fill="#fff" stroke="none" />
            </g>
            {/* Smile */}
            <path d="M112 128q10 9 20 0" fill="none" strokeWidth="4" />
          </g>
        </g>

        {/* Child 2 (Right, boy leaning forward in wonder) */}
        <g ref={child2BodyRef} style={{ transformOrigin: '295px 225px' }}>
          {/* Crossed legs */}
          <path
            d="M250 214q22-16 45-10t45 10q12 12-6 18h-78q-18-6-6-18Z"
            fill="#161616"
          />
          {/* Shirt */}
          <path
            d="M270 144q25-8 50 0l14 66h-78Z"
            fill="#fff"
          />
          <path d="M270 144q25 14 50 0" stroke="#ffc82f" strokeWidth="4" />
          {/* Chin-prop / curious arms */}
          <path d="M270 156l-14 34 18 10" fill="#fff" />
          <path d="M320 156l14 34-18 10" fill="#fff" />
          {/* Neck connector */}
          <path d="M286 134v16h18v-16" fill="#fff" />

          <g ref={child2HeadRef} style={{ transformOrigin: '295px 140px' }}>
            {/* Extended neck inside head group so nodding never detaches */}
            <path d="M286 132v24h18v-24" fill="#fff" />
            {/* Hair */}
            <path
              d="M256 108c-2-32 18-50 40-50 23 0 42 18 38 50Z"
              fill="#161616"
            />
            {/* Face */}
            <circle cx="295" cy="112" r="34" fill="#fff" />
            <path d="M262 98q24-18 66-2c-4-20-20-34-34-34-18 0-30 14-32 36Z" fill="#161616" />
            {/* Eyes */}
            <g ref={child2EyeLRef} style={{ transformOrigin: '281px 113px' }}>
              <ellipse cx="281" cy="113" rx="4.5" ry="6.5" fill="#161616" stroke="none" />
              <circle cx="282.5" cy="111" r="1.8" fill="#fff" stroke="none" />
            </g>
            <g ref={child2EyeRRef} style={{ transformOrigin: '309px 113px' }}>
              <ellipse cx="309" cy="113" rx="4.5" ry="6.5" fill="#161616" stroke="none" />
              <circle cx="310.5" cy="111" r="1.8" fill="#fff" stroke="none" />
            </g>
            {/* Curious open smile */}
            <path d="M286 127q9 8 18 0" fill="none" strokeWidth="4" />
          </g>
        </g>
      </g>
    </svg>
  );
});
