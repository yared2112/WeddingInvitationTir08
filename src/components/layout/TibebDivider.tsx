import React from "react";

export default function TibebDivider() {
  return (
    <div className="my-2 flex items-center justify-center" aria-hidden="true">
      <svg
        viewBox="0 0 320 20"
        className="h-5 w-full max-w-xs text-[#C59B27]"
        fill="none"
      >
        <line
          x1="0"
          y1="10"
          x2="115"
          y2="10"
          stroke="#C59B27"
          strokeWidth="1"
          strokeOpacity="0.5"
        />
        <line
          x1="205"
          y1="10"
          x2="320"
          y2="10"
          stroke="#C59B27"
          strokeWidth="1"
          strokeOpacity="0.5"
        />

        <path
          d="M160 2 170 10 160 18 150 10Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M160 5 167 10 160 15 153 10Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.75"
        />
        <path
          d="M160 2V6M160 14V18M150 10H154M166 10H170"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.75"
          strokeLinecap="round"
        />
        <circle cx="160" cy="10" r="1.5" fill="currentColor" />
      </svg>
    </div>
  );
}
