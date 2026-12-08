import React from "react";

export default function TibebDivider() {
  return (
    <div className="my-2 flex items-center justify-center" aria-hidden="true">
      <svg
        viewBox="0 0 320 20"
        className="h-5 w-full max-w-xs text-[#C59B27]"
        fill="none"
      >
        {/* Left & Right Gold Lines */}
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

        {/* Central Woven Tibeb Diamond Motif */}
        <polygon points="135,10 143,3 151,10 143,17" fill="#8B1E24" />
        <polygon points="160,2 169,10 160,18 151,10" fill="#C59B27" />
        <circle cx="160" cy="10" r="2.2" fill="#FAF7F2" />
        <polygon points="169,10 177,3 185,10 177,17" fill="#1E5631" />
      </svg>
    </div>
  );
}
