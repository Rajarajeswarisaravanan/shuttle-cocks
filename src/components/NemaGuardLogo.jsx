import React from 'react';

export default function NemaGuardLogo({ className = 'h-7 w-7' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="NemaGuard Worm on a Leaf Logo"
    >
      {/* Leaf Blade */}
      <path
        d="M12 49C11 31 23 15 51 11C49 34 36 49 16 49H12Z"
        fill="#166534"
        stroke="#0a1f14"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Leaf Highlight / Vein */}
      <path
        d="M9 53C18 42 30 29 47 16"
        stroke="#a3e635"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M23 39L21 31M32 30L30 23M28 35L36 36"
        stroke="#84cc16"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* Worm / Beneficial Nematode Resting on the Leaf */}
      <path
        d="M21 32C24 26 30 26 33 30C36 34 42 32 45 25"
        stroke="#fef9c3"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 32C24 26 30 26 33 30C36 34 42 32 45 25"
        stroke="#d9f99d"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Worm Segment Lines */}
      <path
        d="M26 27.5C27 28.5 27.5 30 27 31.2M32.5 27.5C33.5 29 33.5 30.8 32.5 32M38.5 29.5C39.5 31 39.5 32.5 38.8 33.5"
        stroke="#14532d"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.6"
      />

      {/* Friendly Worm Eye */}
      <circle cx="45.2" cy="24.2" r="1.2" fill="#0a1f14" />
    </svg>
  );
}
