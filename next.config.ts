import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Configure `pageExtensions` to include markdown and MDX files
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  serverExternalPackages: ["@shikijs/twoslash"],
  reactCompiler: process.env.NODE_ENV === "production",
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    inlineCss: true,
  },
  // outputFileTracingIncludes: {
  //   "/*": ["./assets/fonts/*.ttf"],
  // },
  compiler:
    process.env.NODE_ENV === "production"
      ? {
          removeConsole: {
            exclude: ["error"],
          },
        }
      : undefined,
  typedRoutes: true,
  output: "standalone",
  async redirects() {
    return [
      {
        source: "/zh",
        destination: "/zh/blog",
        permanent: false,
      },
      {
        source: "/en/blog",
        destination: "/blog",
        permanent: true,
      },
      {
        source: "/en/blog/:slug((?!opengraph-image|twitter-image)[^/]+)",
        destination: "/blog/:slug",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "host", value: "blog.mizenix.com" }],
          destination: "/en/blog",
        },
        {
          source: "/:path*",
          has: [{ type: "host", value: "blog.mizenix.com" }],
          destination: "/en/blog/:path*",
        },
        {
          source: "/blog",
          destination: "/en/blog",
        },
        {
          source: "/blog/:path*",
          destination: "/en/blog/:path*",
        },
      ],
    };
  },
  env: {
    BUILD_TIMESTAMP: new Date().toISOString(),
  },
};

const withMDX = createMDX({
  // Add markdown plugins here, as desired
  extension: /\.(md|mdx)$/,
  options: {
    remarkPlugins: ["remarkGfm", "./lib/mdx/remark-code.ts"],
    rehypePlugins: ["rehypeSlug"],
  },
});

// Merge MDX config with Next.js config
export default withMDX(nextConfig);
