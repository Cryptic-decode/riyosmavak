import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  return [
    {
      url: siteUrl,
      changeFrequency: "monthly",
      priority: 1,
      images: [`${siteUrl}/images/materials-yard-lagos.webp`],
    },
    {
      url: `${siteUrl}/order-request`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
