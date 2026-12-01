import { calculateReadingTime } from "./reading-time";
import { DEFAULT_LOCALE, getBlogPath } from "./repository";
import { extractOutline } from "./toc";

import type { ParsedPost, Post } from "./types";

export function transformPost(post: ParsedPost): Post {
  const locale = post.locale ?? DEFAULT_LOCALE;
  const outline = extractOutline(post.content);

  return {
    slug: post.slug,
    locale,
    metadata: post.frontmatter,
    content: post.content,
    headings: outline.headings,
    toc: outline.toc,
    readingTime: calculateReadingTime(post.content),
    url: getBlogPath(locale, post.slug),
    publishedAt: post.frontmatter.date?.toISOString() ?? "",
  };
}
