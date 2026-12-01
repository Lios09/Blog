import matter from "gray-matter";

import { DEFAULT_LOCALE } from "./repository";
import { postSchema } from "./schema";

import type { ParsedPost, PostLocale } from "./types";

export function parsePost(
  slug: string,
  source: string,
  locale: PostLocale = DEFAULT_LOCALE,
): ParsedPost {
  const { data, content } = matter(source);

  const frontmatter = postSchema.parse(data);

  return {
    slug,
    locale,
    frontmatter,
    content,
  };
}
