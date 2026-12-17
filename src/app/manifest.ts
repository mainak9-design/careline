import type { MetadataRoute } from "next";

/** Makes Careline installable: full screen, its own icon and splash, opens straight to Home. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Careline",
    short_name: "Careline",
    description: "Log symptoms in ten seconds a day. Your doctor reads the summary before your follow-up.",
    start_url: "/patient",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f6f4f1",
    theme_color: "#f6f4f1",
    categories: ["health", "medical", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Log today", short_name: "Log", url: "/patient", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Timeline", url: "/patient/timeline", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
