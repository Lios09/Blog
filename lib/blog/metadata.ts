import type { Metadata } from "next";
import {
  getAvailablePostLocales,
  getBlogPath,
  getPostBySlug,
  type PostLocale,
} from "@/content";

export function buildPostLanguageAlternates(
  slug: string,
  availableLocales: PostLocale[] = getAvailablePostLocales(slug),
): Record<string, string> {
  const languages: Record<string, string> = {};

  if (availableLocales.includes("en")) {
    languages.en = getBlogPath("en", slug);
    languages["x-default"] = getBlogPath("en", slug);
  }

  if (availableLocales.includes("zh")) {
    languages["zh-CN"] = getBlogPath("zh", slug);
    if (!languages["x-default"]) {
      languages["x-default"] = getBlogPath("zh", slug);
    }
  }

  return languages;
}

export function buildPostMetadata(slug: string, locale: PostLocale): Metadata {
  const post = getPostBySlug(slug, locale);

  if (!post) {
    return {};
  }

  return {
    title: post.metadata.title,
    description: post.metadata.description,
    alternates: {
      canonical: getBlogPath(locale, slug),
      languages: buildPostLanguageAlternates(slug),
      types: {
        "application/rss+xml": "/rss",
      },
    },
    openGraph: {
      type: "article",
      locale: locale === "zh" ? "zh_CN" : "en_US",
      title: post.metadata.title,
      description: post.metadata.description,
      publishedTime: post.metadata.date.toISOString(),
      modifiedTime: post.metadata.updated?.toISOString(),
      tags: post.metadata.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.metadata.title,
      description: post.metadata.description,
    },
  };
}
