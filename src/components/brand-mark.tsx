export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden
    >
      <ellipse
        cx="18"
        cy="14"
        rx="10"
        ry="12"
        fill="#f0d48a"
        stroke="#3d342c"
        strokeWidth="2"
      />
      <path
        d="M18 26c0 0-1 3 0 6"
        stroke="#3d342c"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
