import { ImageResponse } from "next/og";

export const alt = "TinyBash — Beautiful birthday invites for little humans";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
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
            left: 72,
            top: 90,
            gap: 12,
          }}
        >
          <div
            style={{
              width: 72,
              height: 92,
              borderRadius: 999,
              background: "#e8a598",
              border: "4px solid #3d342c",
            }}
          />
          <div
            style={{
              width: 80,
              height: 100,
              borderRadius: 999,
              background: "#f0d48a",
              border: "4px solid #3d342c",
              marginTop: -18,
            }}
          />
          <div
            style={{
              width: 68,
              height: 88,
              borderRadius: 999,
              background: "#9ec5d4",
              border: "4px solid #3d342c",
            }}
          />
        </div>
        <div
          style={{
            display: "flex",
            position: "absolute",
            right: 80,
            bottom: 70,
            width: 96,
            height: 72,
            borderRadius: 40,
            background: "#fffaf3",
            border: "4px solid #3d342c",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            background: "#fffaf3",
            border: "5px solid #3d342c",
            borderRadius: 36,
            padding: "56px 64px",
            width: 820,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 76,
              fontWeight: 700,
              color: "#2c241c",
              fontFamily: "Georgia, serif",
              lineHeight: 1.05,
            }}
          >
            TinyBash
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 18,
              fontSize: 30,
              fontWeight: 700,
              color: "#5c4f42",
              lineHeight: 1.3,
              maxWidth: 640,
            }}
          >
            Beautiful birthday invites for little humans.
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
