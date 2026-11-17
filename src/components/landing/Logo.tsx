// The mark: a circle of sky over a curve of field, with the sun up.

export function LogoMark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="os-mark-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a4cc2" />
          <stop offset="1" stopColor="#8cc0ff" />
        </linearGradient>
        <clipPath id="os-mark-clip">
          <circle cx="16" cy="16" r="15" />
        </clipPath>
      </defs>
      <g clipPath="url(#os-mark-clip)">
        <rect width="32" height="32" fill="url(#os-mark-sky)" />
        <circle cx="21.5" cy="11" r="3.4" fill="#ffd36b" />
        <path d="M-2 22 C 6 17, 13 18.5, 18 20 S 28 19, 34 17 V34 H-2 Z" fill="#62c067" />
        <path d="M-2 26 C 7 23, 16 24.5, 24 25 S 31 24, 34 23 V34 H-2 Z" fill="#2b9653" />
      </g>
      <circle cx="16" cy="16" r="15" fill="none" stroke="rgb(255 255 255 / 0.35)" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <LogoMark />
      <span>Atmospheric Groups</span>
    </span>
  );
}
