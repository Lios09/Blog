import type { Route } from "next";
import Link from "next/link";
import type { Post } from "@/content/types";
import { formatDate } from "@/lib/utils";

interface Props {
  post: Post;
  alternateHref?: string | null;
}

export async function PostHeader({ post, alternateHref }: Props) {
  const { metadata, readingTime, locale } = post;
  const alternateLabel = locale === "zh" ? "zh-CN" : "en-US";
  const alternateLang = locale === "zh" ? "en-US" : "zh-CN";

  return (
    <header>
      {(metadata.category || alternateHref) && (
        <div className="mb-4 flex items-center justify-between gap-4 text-sm">
          {metadata.category ? (
            <div className="font-medium">{metadata.category}</div>
          ) : (
            <div />
          )}

          {alternateHref && (
            <Link
              href={alternateHref as Route}
              hrefLang={alternateLang}
              className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              {alternateLabel}
            </Link>
          )}
        </div>
      )}

      <h1 className="font-bold text-4xl leading-tight tracking-tight md:text-5xl">
        {metadata.title}
      </h1>

      <p className="mt-2 text-lg">{metadata.description}</p>

      <div className="mt-2 flex flex-wrap gap-4 text-sm">
        <time dateTime={metadata.date.toISOString()}>
          {formatDate(metadata.date)}
        </time>

        <span>·</span>

        <span>{readingTime.text}</span>

        {metadata.author && (
          <>
            <span>·</span>
            <span>{metadata.author}</span>
          </>
        )}
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        {metadata.tags.map((tag) => (
          <span key={tag} className="rounded-full border px-3 py-1 text-xs">
            #{tag}
          </span>
        ))}
      </div>
    </header>
  );
}
