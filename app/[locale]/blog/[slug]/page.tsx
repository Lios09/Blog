import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PostContent } from "@/components/blog/post-content";
import { PostHeader } from "@/components/blog/post-header";
import { RelatedPosts } from "@/components/blog/related-posts";
import { TableOfContents } from "@/components/blog/table-of-contents";
import {
  getAllPosts,
  getAvailablePostLocales,
  getBlogPath,
  getPostBySlug,
  isPostLocale,
  SUPPORTED_LOCALES,
} from "@/content";
import { getRelatedPosts } from "@/content/related";
import { buildPostMetadata } from "@/lib/blog/metadata";

function postContainsMath(source: string) {
  const prose = source.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");

  if (prose.includes("<MathLatex")) return true;
  if (/\$\$[\s\S]+?\$\$/.test(prose)) return true;
  return /(?<!\$)\$(?!\$)(?:\\.|[^$\n])+?\$(?!\$)/.test(prose);
}

interface Props {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
}

export function generateStaticParams() {
  return SUPPORTED_LOCALES.flatMap((locale) =>
    getAllPosts(locale).map((post) => ({
      locale,
      slug: post.slug,
    })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;

  if (!isPostLocale(locale)) {
    return {};
  }

  return buildPostMetadata(slug, locale);
}

export default async function PostPage({ params }: Props) {
  const { locale, slug } = await params;

  if (!isPostLocale(locale)) {
    notFound();
  }

  const post = getPostBySlug(slug, locale);

  if (!post) {
    notFound();
  }

  const allPosts = getAllPosts(locale);
  const relatedPosts = getRelatedPosts(post, allPosts);
  const otherLocale = locale === "zh" ? "en" : "zh";
  const alternateHref = getAvailablePostLocales(slug).includes(otherLocale)
    ? getBlogPath(otherLocale, slug)
    : null;
  const mathStyles = postContainsMath(post.content)
    ? await import("@/components/mdx/katex-styles").then(({ KatexStyles }) => (
        <KatexStyles />
      ))
    : null;

  return (
    <div className="mx-auto min-h-svh bg-background px-6 font-mono">
      <div className="grid gap-x-8 md:items-start">
        <article className="mx-auto max-w-6xl px-6 py-8">
          {mathStyles}
          <div className="grid lg:gap-6">
            <article className="min-w-0 max-w-3xl">
              <PostHeader post={post} alternateHref={alternateHref} />

              <div className="mt-12">
                <PostContent source={post.content} />
              </div>

              <RelatedPosts posts={relatedPosts} />
            </article>

            <aside className="fixed top-[15%] right-0 hidden lg:block">
              <TableOfContents toc={post.toc} />
            </aside>
          </div>
        </article>
      </div>
    </div>
  );
}
