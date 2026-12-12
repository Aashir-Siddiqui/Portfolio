import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Aashir Siddiqui | Full Stack Developer & Agentic AI Engineer",
    short_name: "Aashir",
    description:
      "Portfolio of Aashir Siddiqui, a Full Stack Developer and Agentic AI Engineer building scalable web platforms and intelligent AI systems.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#006a75",
    lang: "en",
    categories: ["portfolio", "developer", "technology"],
    icons: [
      {
        src: "/icons/avatar-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/avatar-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "Projects",
        short_name: "Projects",
        url: "/#projects",
        icons: [{ src: "/icons/avatar-192.png", sizes: "192x192" }],
      },
      {
        name: "Contact",
        short_name: "Contact",
        url: "/#contact",
        icons: [{ src: "/icons/avatar-192.png", sizes: "192x192" }],
      },
    ],
  };
}
