import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/app-url";

export default function manifest(): MetadataRoute.Manifest {
  const base = appUrl().replace(/\/$/, "");
  return {
    name: "{sharm} — каталог творческих профилей",
    short_name: "{sharm}",
    description: "Компании, музыканты, 3D-художники и авторы в одном каталоге.",
    lang: "ru",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f3f0e8",
    theme_color: "#f3f0e8",
    icons: [
      { src: `${base}/icons/icon-192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `${base}/icons/icon-512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `${base}/icons/icon-512-maskable.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
