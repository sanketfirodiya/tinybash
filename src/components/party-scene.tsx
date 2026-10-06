export function PartyScene() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f6efe2" />
            <stop offset="55%" stopColor="#efe4cf" />
            <stop offset="100%" stopColor="#d7e0c8" />
          </linearGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#sky)" />
        <ellipse cx="220" cy="140" rx="90" ry="36" fill="#fff8ee" opacity="0.85" />
        <ellipse cx="280" cy="140" rx="50" ry="28" fill="#fff8ee" opacity="0.8" />
        <ellipse cx="1180" cy="90" rx="110" ry="40" fill="#fff8ee" opacity="0.75" />
        <ellipse cx="1240" cy="90" rx="55" ry="30" fill="#fff8ee" opacity="0.7" />
        <path
          d="M0 620 C180 540 320 700 520 610 C720 520 880 700 1100 600 C1280 530 1380 620 1440 580 L1440 900 L0 900 Z"
          fill="#c5d4b0"
        />
        <path
          d="M0 700 C220 640 400 780 640 690 C880 600 1040 780 1280 700 C1360 670 1410 710 1440 700 L1440 900 L0 900 Z"
          fill="#b4c79c"
        />
        <path
          d="M0 790 C260 740 480 860 760 790 C1000 730 1220 850 1440 800 L1440 900 L0 900 Z"
          fill="#9fb586"
        />
      </svg>
    </div>
  );
}
