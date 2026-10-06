export function PartyDoodles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-visible">
      <svg
        className="floaty absolute bottom-24 left-2 w-20 lg:bottom-auto lg:left-0 lg:top-28 lg:w-32"
        viewBox="0 0 140 180"
        fill="none"
      >
        <ellipse cx="70" cy="168" rx="28" ry="8" fill="#2c241c" opacity="0.08" />
        <path
          d="M42 86c-8 24 4 52 28 58 26 6 46-16 42-42-4-28-18-62-42-70-22-8-22 28-28 54Z"
          fill="#f3d9a4"
          stroke="#3d342c"
          strokeWidth="3"
        />
        <path d="M58 78c12-6 28-4 36 8" stroke="#d47d6d" strokeWidth="3" strokeLinecap="round" />
        <circle cx="62" cy="92" r="4" fill="#3d342c" />
        <circle cx="86" cy="90" r="4" fill="#3d342c" />
        <path d="M64 108c8 8 18 8 26 0" stroke="#3d342c" strokeWidth="3" strokeLinecap="round" />
        <path d="M70 38c-2-16 8-28 8-28s8 10 4 28" stroke="#8faf8a" strokeWidth="3" />
        <path d="M62 18h28l-6 12H70L62 18Z" fill="#e8a598" stroke="#3d342c" strokeWidth="3" />
      </svg>

      <svg
        className="wiggle absolute bottom-28 right-1 w-24 lg:bottom-auto lg:right-0 lg:top-16 lg:w-36"
        viewBox="0 0 160 220"
        fill="none"
      >
        <path d="M52 210 C52 140 52 90 52 70" stroke="#3d342c" strokeWidth="3" />
        <path d="M96 210 C96 150 118 100 118 72" stroke="#3d342c" strokeWidth="3" />
        <path d="M128 206 C128 150 84 110 84 74" stroke="#3d342c" strokeWidth="3" />
        <ellipse cx="52" cy="58" rx="22" ry="28" fill="#e8a598" stroke="#3d342c" strokeWidth="3" />
        <ellipse cx="118" cy="54" rx="20" ry="26" fill="#9ec5d4" stroke="#3d342c" strokeWidth="3" />
        <ellipse cx="84" cy="48" rx="24" ry="30" fill="#f0d48a" stroke="#3d342c" strokeWidth="3" />
      </svg>

      <svg
        className="floaty absolute bottom-8 left-16 w-16 lg:bottom-8 lg:left-16 lg:w-24"
        style={{ animationDelay: "1s" }}
        viewBox="0 0 120 80"
        fill="none"
      >
        <path
          d="M18 48c12-22 28-30 42-8 10-18 30-22 42 2 8 16-2 30-18 32H34C18 74 10 62 18 48Z"
          fill="#fffaf3"
          stroke="#3d342c"
          strokeWidth="3"
        />
        <circle cx="48" cy="44" r="3" fill="#3d342c" />
        <circle cx="72" cy="44" r="3" fill="#3d342c" />
        <path d="M52 56c8 6 16 6 24 0" stroke="#3d342c" strokeWidth="3" strokeLinecap="round" />
      </svg>

      <svg
        className="wiggle absolute bottom-14 right-12 w-10 lg:bottom-16 lg:right-20 lg:w-14"
        viewBox="0 0 64 64"
        fill="none"
      >
        <path
          d="M32 8l6 16h16l-13 10 5 16-14-9-14 9 5-16-13-10h16L32 8Z"
          fill="#f0d48a"
          stroke="#3d342c"
          strokeWidth="3"
        />
      </svg>
    </div>
  );
}
