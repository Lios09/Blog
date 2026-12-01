import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { OG_IMAGE } from "@/config/site";
import { getPostBySlug, isPostLocale } from "@/content";
import { BlogOgCard } from "@/lib/og/blog-card";
import { ogFonts } from "@/lib/og/fonts";
import { formatDate } from "@/lib/utils";

export const size = { width: OG_IMAGE.width, height: OG_IMAGE.height };
export const contentType = "image/png";

export async function generateImageMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const post = isPostLocale(locale) ? getPostBySlug(slug, locale) : null;

  return [
    {
      id: "card",
      alt: post?.metadata.title ?? "Blog",
      size,
      contentType,
    },
  ];
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;

  if (!isPostLocale(locale)) {
    notFound();
  }

  const post = getPostBySlug(slug, locale);

  if (!post) {
    notFound();
  }

  return new ImageResponse(
    <BlogOgCard
      title={post.metadata.title}
      description={post.metadata.description}
      category={post.metadata.category}
      date={formatDate(post.metadata.date)}
      detail={post.readingTime.text}
    />,
    {
      ...size,
      fonts: ogFonts,
    },
  );
}
