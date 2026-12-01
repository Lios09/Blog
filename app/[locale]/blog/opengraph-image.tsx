import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { OG_IMAGE, SITE_INFO } from "@/config/site";
import { getAllPosts, isPostLocale } from "@/content";
import { BlogOgCard } from "@/lib/og/blog-card";
import { ogFonts } from "@/lib/og/fonts";

export const size = { width: OG_IMAGE.width, height: OG_IMAGE.height };
export const contentType = "image/png";

export async function generateImageMetadata() {
  return [
    {
      id: "card",
      alt: "Blog — zx's Garden",
      size,
      contentType,
    },
  ];
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isPostLocale(locale)) {
    notFound();
  }

  const count = getAllPosts(locale).length;

  return new ImageResponse(
    <BlogOgCard
      title="Posts"
      description={SITE_INFO.description}
      detail={count === 1 ? "1 note" : `${count} notes`}
    />,
    {
      ...size,
      fonts: ogFonts,
    },
  );
}
