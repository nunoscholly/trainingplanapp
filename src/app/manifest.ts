import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tempo Training",
    short_name: "Tempo",
    description: "Your training plan in a calendar.",
    start_url: "/",
    display: "standalone",
    background_color: "#100f0e",
    theme_color: "#100f0e",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
