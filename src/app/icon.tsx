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
          borderRadius: 32,
          border: "4px solid #3d342c",
        }}
      >
        <div
          style={{
            width: 28,
            height: 34,
            borderRadius: 999,
            background: "#f0d48a",
            border: "3px solid #3d342c",
            marginBottom: 6,
          }}
        />
      </div>
    ),
    { ...size },
  );
}
