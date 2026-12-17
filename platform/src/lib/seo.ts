import type { Metadata } from "next";
import { appUrl } from "@/lib/app-url";

type PageSeoInput = {
  title: string;
  description: string;
  path: string;
  ogTitle?: string;
  type?: "website" | "profile";
  image?: string;
};

export function pageSeo({
  title,
  description,
  path,
  ogTitle,
  type = "website",
  image,
}: PageSeoInput): Metadata {
  const url = `${appUrl()}${path}`;
  const socialTitle = ogTitle ?? title;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type,
      locale: "ru_RU",
      siteName: "{sharm}",
      title: socialTitle,
      description,
      url,
      images: image
        ? [{ url: image }]
        : [{ url: "/opengraph-image", width: 1200, height: 630, alt: socialTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [image ?? "/opengraph-image"],
    },
  };
}
