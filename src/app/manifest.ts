import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/** Имя и значок сайта, когда его добавляют на рабочий стол телефона */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: SITE.shortName,
    description: SITE.description,
    lang: "ru",
    start_url: "/",
    display: "browser",
    background_color: "#1C41B0",
    theme_color: "#1C41B0",
    icons: [
      { src: "/brand/icon-192.png?v=3", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png?v=3", sizes: "512x512", type: "image/png" },
      { src: "/brand/icon-maskable-512.png?v=3", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
