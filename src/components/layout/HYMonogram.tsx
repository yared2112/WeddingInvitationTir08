interface HYMonogramProps {
  monogram: string;
  variant?: "master" | "seal";
  className?: string;
}

export default function HYMonogram({
  monogram,
  variant = "master",
  className = "",
}: HYMonogramProps) {
  if (variant === "seal") {
    return (
      <svg
        viewBox="0 0 160 160"
        className={className}
        role="img"
        aria-label={`${monogram} monogram`}
      >
        <circle
          cx="80"
          cy="80"
          r="68"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <circle
          cx="80"
          cy="80"
          r="57"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.75"
          opacity="0.72"
        />
        <path
          d="M80 20v18M71 29h18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <text
          x="80"
          y="94"
          textAnchor="middle"
          fill="currentColor"
          className="font-cormorant"
          fontSize="42"
          fontWeight="600"
          letterSpacing="1"
        >
          {monogram}
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 240 90"
      className={className}
      role="img"
      aria-label={`${monogram} monogram`}
    >
      <path
        d="M18 45h62M160 45h62"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.55"
      />
      <path
        d="M120 12 132 24 120 36 108 24Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path
        d="M120 18 126 24 120 30 114 24Z"
        fill="currentColor"
        opacity="0.18"
      />
      <text
        x="120"
        y="65"
        textAnchor="middle"
        fill="currentColor"
        className="font-cormorant"
        fontSize="38"
        fontWeight="600"
        letterSpacing="2"
      >
        {monogram}
      </text>
    </svg>
  );
}
