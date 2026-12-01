import { cache } from "react";
import { parsePost } from "./parser";
import {
  DEFAULT_LOCALE,
  getBlogPath,
  getPostSlugs,
  getPostSource,
  isPostLocale,
  SUPPORTED_LOCALES,
} from "./repository";
import { transformPost } from "./transformer";

import type { Post, PostLocale } from "./types";

export { DEFAULT_LOCALE, getBlogPath, isPostLocale, SUPPORTED_LOCALES };
export type { Post, PostLocale };

export function getPostBySlug(
  slug: string,
  locale: PostLocale = DEFAULT_LOCALE,
): Post | null {
  const source = getPostSource(slug, locale);

  if (!source) {
    return null;
  }

  const post = transformPost(parsePost(slug, source, locale));

  if (!post.metadata.published) {
    return null;
  }

  return post;
}

export const getAllPosts = cache((locale: PostLocale = DEFAULT_LOCALE) => {
  return getPostSlugs(locale)
    .map((slug) => getPostBySlug(slug, locale))
    .filter((post): post is Post => post !== null)
    .sort((a, b) => b.metadata.date.getTime() - a.metadata.date.getTime());
});

export function getAvailablePostLocales(slug: string): PostLocale[] {
  return SUPPORTED_LOCALES.filter(
    (locale) => getPostBySlug(slug, locale) !== null,
  );
}

export function getPostsByTag(
  tag: string,
  locale: PostLocale = DEFAULT_LOCALE,
) {
  return getAllPosts(locale).filter((post) => post.metadata.tags.includes(tag));
}

export function getAllTags(locale: PostLocale = DEFAULT_LOCALE) {
  const tags = new Set<string>();

  for (const post of getAllPosts(locale)) {
    for (const tag of post.metadata.tags) {
      tags.add(tag);
    }
  }

  return Array.from(tags).sort();
}
