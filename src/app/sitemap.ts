import type { MetadataRoute } from "next";

// the pages Google should know about: /sitemap.xml
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://axg25.com/", changeFrequency: "weekly", priority: 1 },
    { url: "https://axg25.com/privacidad", changeFrequency: "yearly", priority: 0.2 },
  ];
}
