import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Plachiki Museum — Plachiki Benali",
    short_name: "Plachiki",
    description:
      "Portfolio de Plachiki Benali, artiste visuel, auteur de bande dessinée et illustrateur, et musée virtuel en 3D.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f4ea",
    theme_color: "#0d3b32",
    lang: "fr",
    icons: [
      { src: "/apple-icon.png", sizes: "272x272", type: "image/png" },
      { src: "/icons/icon-light.svg", sizes: "any", type: "image/svg+xml" },
    ],
    related_applications: [],
  };
}
