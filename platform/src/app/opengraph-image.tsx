import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "{sharm} — компании, авторы, работы";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f3f0e8",
          color: "#111318",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ display: "flex", width: 26, height: 26, background: "#2447ff" }} />
          <div style={{ display: "flex", fontSize: 26, letterSpacing: 4, color: "#5b6070" }}>
            КАТАЛОГ ТВОРЧЕСКИХ ПРОФИЛЕЙ
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 150, fontWeight: 800, letterSpacing: -8 }}>
            {"{sharm}"}
          </div>
          <div style={{ display: "flex", fontSize: 44, color: "#3c4150" }}>
            Компании, авторы, работы
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#5b6070" }}>
          <span>АРХИВ РАБОТ</span>
          <span>ssharmm.vercel.app</span>
        </div>
      </div>
    ),
    size,
  );
}
