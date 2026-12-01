import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { SITE_INFO } from "@/config/site";
import { getAllPosts, getBlogPath, type Post } from "@/content";

function postEntry(
  post: Post,
  enSlugs: Set<string>,
  zhSlugs: Set<string>,
): MetadataRoute.Sitemap[number] {
  const languages: Record<string, string> = {};

  if (enSlugs.has(post.slug)) {
    languages.en = `${SITE_INFO.url}${getBlogPath("en", post.slug)}`;
  }

  if (zhSlugs.has(post.slug)) {
    languages["zh-CN"] = `${SITE_INFO.url}${getBlogPath("zh", post.slug)}`;
  }

  return {
    url: `${SITE_INFO.url}${post.url}`,
    lastModified: new Date(post.publishedAt),
    alternates: { languages },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");

  const enPosts = getAllPosts("en");
  const zhPosts = getAllPosts("zh");
  const enSlugs = new Set(enPosts.map((post) => post.slug));
  const zhSlugs = new Set(zhPosts.map((post) => post.slug));

  const blogLanguages = {
    en: `${SITE_INFO.url}/blog`,
    "zh-CN": `${SITE_INFO.url}/zh/blog`,
  };

  return [
    {
      url: SITE_INFO.url,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 1,
    },
    {
      url: `${SITE_INFO.url}/blog`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: { languages: blogLanguages },
    },
    {
      url: `${SITE_INFO.url}/zh/blog`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: { languages: blogLanguages },
    },
    ...enPosts.map((post) => postEntry(post, enSlugs, zhSlugs)),
    ...zhPosts.map((post) => postEntry(post, enSlugs, zhSlugs)),
  ];
}
