import React from "react";

interface WaxSealSvgProps {
  monogram: string;
}

export default function WaxSealSvg({ monogram }: WaxSealSvgProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      className="h-[clamp(5.5rem,24vw,7.5rem)] w-[clamp(5.5rem,24vw,7.5rem)] drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="waxBody" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#B82931" />
          <stop offset="65%" stopColor="#7E161B" />
          <stop offset="100%" stopColor="#4A0A0D" />
        </radialGradient>
        <linearGradient id="goldRim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F6E299" />
          <stop offset="50%" stopColor="#C59B27" />
          <stop offset="100%" stopColor="#8A6812" />
        </linearGradient>
      </defs>

      {/* Organic irregular outer wax silhouette */}
      <path
        d="M60,4 C73,3 85,9 95,17 C105,25 114,36 116,50 C118,64 113,78 105,90 C97,102 85,112 71,115 C57,118 42,115 30,107 C18,99 8,87 5,73 C2,59 6,44 14,32 C22,20 33,10 47,6 C51,5 56,4 60,4 Z"
        fill="url(#waxBody)"
        stroke="url(#goldRim)"
        strokeWidth="2.5"
      />

      {/* Inner stamped ring */}
      <circle
        cx="60"
        cy="60"
        r="43"
        fill="none"
        stroke="url(#goldRim)"
        strokeWidth="1.5"
        strokeDasharray="3 2"
      />
      <circle
        cx="60"
        cy="60"
        r="39"
        fill="none"
        stroke="url(#goldRim)"
        strokeWidth="1"
        opacity="0.7"
      />

      {/* Subtle Ethiopian Orthodox Cross crown */}
      <g stroke="url(#goldRim)" strokeWidth="1.8" strokeLinecap="round">
        <line x1="60" y1="27" x2="60" y2="39" />
        <line x1="55" y1="32" x2="65" y2="32" />
        <circle cx="60" cy="25" r="1.2" fill="#F6E299" stroke="none" />
      </g>

      {/* Couple Monogram */}
      <text
        x="60"
        y="68"
        textAnchor="middle"
        fill="url(#goldRim)"
        className="font-serif font-bold"
        style={{ fontSize: "21px", letterSpacing: "1.5px" }}
      >
        {monogram}
      </text>
    </svg>
  );
}
