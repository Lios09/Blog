import fs from "node:fs";
import path from "node:path";

import type { PostLocale } from "./types";

export const DEFAULT_LOCALE: PostLocale = "en";
export const SUPPORTED_LOCALES: readonly PostLocale[] = ["en", "zh"];

/**
 * Must stay a static `path.join(process.cwd(), …)` so Turbopack can scope
 * file tracing to `content/posts` instead of the whole project.
 */
const DEFAULT_POSTS_DIRECTORY = path.join(process.cwd(), "content", "posts");

/** Post filenames are `slug.mdx` (en) or `slug.zh.mdx` (zh); only plain slug segments are allowed. */
const SAFE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/i;

/** Test-only override; never set in production. */
let postsDirectoryOverride: string | null = null;

export function setPostsDirectory(directory: string) {
  postsDirectoryOverride = directory;
}

export function resetPostsDirectory() {
  postsDirectoryOverride = null;
}

export function isPostLocale(value: string): value is PostLocale {
  return value === "en" || value === "zh";
}

export function isSafePostSlug(slug: string): boolean {
  return SAFE_SLUG.test(slug);
}

export function getBlogPath(
  locale: PostLocale = DEFAULT_LOCALE,
  slug?: string,
): string {
  const base = locale === "zh" ? "/zh/blog" : "/blog";
  return slug ? `${base}/${slug}` : base;
}

function resolvePostFilepath(
  root: string,
  slug: string,
  locale: PostLocale,
): string | null {
  if (!isSafePostSlug(slug)) {
    return null;
  }

  const filename = locale === "zh" ? `${slug}.zh.mdx` : `${slug}.mdx`;
  const filepath = path.join(root, filename);
  const relative = path.relative(root, filepath);

  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    return null;
  }

  return filepath;
}

export function getPostSource(
  slug: string,
  locale: PostLocale = DEFAULT_LOCALE,
) {
  if (postsDirectoryOverride) {
    const root = path.resolve(
      /* turbopackIgnore: true */ postsDirectoryOverride,
    );
    const filepath = resolvePostFilepath(root, slug, locale);

    if (!filepath || !fs.existsSync(/* turbopackIgnore: true */ filepath)) {
      return null;
    }

    return fs.readFileSync(/* turbopackIgnore: true */ filepath, "utf8");
  }

  if (!isSafePostSlug(slug)) {
    return null;
  }

  const filename = locale === "zh" ? `${slug}.zh.mdx` : `${slug}.mdx`;
  const filepath = path.join(DEFAULT_POSTS_DIRECTORY, filename);

  if (!fs.existsSync(filepath)) {
    return null;
  }

  return fs.readFileSync(filepath, "utf8");
}

function extractSlugsFromFiles(files: string[], locale: PostLocale): string[] {
  if (locale === "zh") {
    return files
      .filter((file) => file.endsWith(".zh.mdx"))
      .map((file) => file.replace(/\.zh\.mdx$/, ""))
      .filter(isSafePostSlug);
  }

  return files
    .filter((file) => file.endsWith(".mdx") && !file.endsWith(".zh.mdx"))
    .map((file) => file.replace(/\.mdx$/, ""))
    .filter(isSafePostSlug);
}

export function getPostSlugs(locale: PostLocale = DEFAULT_LOCALE) {
  if (postsDirectoryOverride) {
    return extractSlugsFromFiles(
      fs.readdirSync(/* turbopackIgnore: true */ postsDirectoryOverride),
      locale,
    );
  }

  return extractSlugsFromFiles(fs.readdirSync(DEFAULT_POSTS_DIRECTORY), locale);
}
