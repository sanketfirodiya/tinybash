import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#fffaf3",
        }}
      >
        <svg width="52" height="52" viewBox="0 0 140 180" fill="none">
          <path
            d="M42 86c-8 24 4 52 28 58 26 6 46-16 42-42-4-28-18-62-42-70-22-8-22 28-28 54Z"
            fill="#f3d9a4"
            stroke="#3d342c"
            strokeWidth="6"
          />
          <circle cx="62" cy="92" r="5" fill="#3d342c" />
          <circle cx="86" cy="90" r="5" fill="#3d342c" />
          <path
            d="M64 108c8 8 18 8 26 0"
            stroke="#3d342c"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    ),
    { ...size },
  );
}
