import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

function PearGuy() {
  return (
    <svg width="220" height="280" viewBox="0 0 140 180" fill="none">
      <ellipse cx="70" cy="168" rx="28" ry="8" fill="#2c241c" opacity="0.08" />
      <path
        d="M42 86c-8 24 4 52 28 58 26 6 46-16 42-42-4-28-18-62-42-70-22-8-22 28-28 54Z"
        fill="#f3d9a4"
        stroke="#3d342c"
        strokeWidth="3"
      />
      <path
        d="M58 78c12-6 28-4 36 8"
        stroke="#d47d6d"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="62" cy="92" r="4" fill="#3d342c" />
      <circle cx="86" cy="90" r="4" fill="#3d342c" />
      <path
        d="M64 108c8 8 18 8 26 0"
        stroke="#3d342c"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M70 38c-2-16 8-28 8-28s8 10 4 28" stroke="#8faf8a" strokeWidth="3" />
      <path
        d="M62 18h28l-6 12H70L62 18Z"
        fill="#e8a598"
        stroke="#3d342c"
        strokeWidth="3"
      />
    </svg>
  );
}

export function ogCardImage(title: string, subtitle?: string) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#efe4cf",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: 56,
            top: 140,
          }}
        >
          <PearGuy />
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            background: "#fffaf3",
            border: "5px solid #3d342c",
            borderRadius: 36,
            padding: "52px 60px",
            width: 720,
            marginLeft: 180,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: title.length > 28 ? 48 : 68,
              fontWeight: 700,
              color: "#2c241c",
              fontFamily: "Georgia, serif",
              lineHeight: 1.1,
            }}
          >
            {title}
          </div>
          {subtitle ? (
            <div
              style={{
                display: "flex",
                marginTop: 16,
                fontSize: 26,
                fontWeight: 700,
                color: "#5c4f42",
                lineHeight: 1.3,
              }}
            >
              {subtitle}
            </div>
          ) : null}
        </div>
      </div>
    ),
    { ...ogSize },
  );
}
