import { useId } from "react";
import "./OilDrop.css";

const DROP = "M100 6 C82 52 26 108 26 172 A74 74 0 0 0 174 172 C174 108 118 52 100 6 Z";
// One wave period is 100 units, so sliding it by 100 loops seamlessly.
const WAVE =
  "M-200 198 Q-175 189 -150 198 T-100 198 T-50 198 T0 198 T50 198 T100 198 T150 198 T200 198 T250 198 T300 198 T350 198 T400 198 V270 H-200 Z";

/** The brand's oil drop: glossy black body with a lime meniscus that sloshes. */
export default function OilDrop({ className = "" }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg
      className={`oil-drop ${className}`}
      viewBox="0 0 200 252"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={`${id}b`} cx="0.36" cy="0.36" r="0.85">
          <stop offset="0" stopColor="#2b3b31" />
          <stop offset="0.42" stopColor="#0c140f" />
          <stop offset="1" stopColor="#020403" />
        </radialGradient>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cdea63" />
          <stop offset="1" stopColor="#5f9c2b" />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <path d={DROP} />
        </clipPath>
      </defs>
      <path d={DROP} fill={`url(#${id}b)`} />
      <g clipPath={`url(#${id}c)`}>
        <path className="oil-drop__wave oil-drop__wave--back" d={WAVE} fill="#3f7d2e" />
        <path className="oil-drop__wave" d={WAVE} fill={`url(#${id}l)`} />
      </g>
      <path
        d="M95 60 C68 96 52 132 61 168 C63 177 75 176 74 166 C71 130 82 98 100 66 C103 61 98 56 95 60 Z"
        fill="#fff"
        fillOpacity="0.92"
      />
      <path d={DROP} stroke="#fff" strokeOpacity="0.14" strokeWidth="1.5" />
    </svg>
  );
}
