import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostLineNav } from "@/components/blog/post-line-nav";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { SITE_INFO } from "@/config/site";
import {
  getAllPosts,
  getBlogPath,
  isPostLocale,
  SUPPORTED_LOCALES,
} from "@/content";

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  if (!isPostLocale(locale)) {
    return {};
  }

  return {
    title: "Blog",
    description: "zx's Blog",
    keywords: SITE_INFO.keywords,
    authors: [{ name: SITE_INFO.name }],
    alternates: {
      types: {
        "application/rss+xml": "/rss",
      },
    },
    openGraph: {
      title: "Blog",
      description: SITE_INFO.description,
      url: getBlogPath(locale),
      siteName: SITE_INFO.name,
      locale: locale === "zh" ? "zh_CN" : "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "Blog",
      description: SITE_INFO.description,
    },
  };
}

const BlogLayout = async ({
  children,
  params,
}: LayoutProps<"/[locale]/blog">) => {
  const { locale } = await params;

  if (!isPostLocale(locale)) {
    notFound();
  }

  const basePath = getBlogPath(locale);
  const items = getAllPosts(locale).map(({ metadata, url }) => ({
    title: metadata.title,
    href: url,
  }));

  return (
    <div lang={locale === "zh" ? "zh-CN" : undefined}>
      <PostLineNav items={items} basePath={basePath} />
      {children}
      <div className="fixed top-3 right-3 flex items-center gap-2">
        <ThemeSwitcher />
      </div>
    </div>
  );
};

export default BlogLayout;
