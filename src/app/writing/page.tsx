import { metadata as layoutMetadata } from "../layout";
import type { Metadata } from "next";
import { PageFrame } from "@/components/chrome/PageFrame";
import { PageHeader } from "@/components/primitives/PageHeader";
import { Bookshelf, type ShelfItem } from "@/components/writing/Bookshelf";
import { writing } from "@/content/writing";
import { interTight } from "@/lib/fonts";
import { formatPostDate, getShelfPosts, SITE_ORIGIN } from "@/lib/writing-posts";

export const metadata: Metadata = {
  title: writing.title,
  description: writing.description,
  alternates: { canonical: `${SITE_ORIGIN}/writing/` },
  openGraph: { ...layoutMetadata.openGraph, url: `${SITE_ORIGIN}/writing/` },
};

export default function WritingPage() {
  const posts = getShelfPosts();
  // Issue numbers run oldest first, like a series; the shelf shows newest first.
  const books: ShelfItem[] = posts.map(({ book, title, summary, date, detail, words }, index) => ({
    slug: book.slug,
    title,
    summary,
    words,
    detail,
    year: date.slice(0, 4),
    issue: posts.length - index,
    dateTime: date,
    dateLabel: formatPostDate(date),
    categories: book.categories,
    cover: book.cover,
    externalHref: book.external?.href,
  }));

  return (
    <PageFrame wide>
      <div className={interTight.variable}>
        <div className="max-w-3xl">
          <PageHeader title={writing.title} description={writing.description} />
        </div>
        <Bookshelf books={books} filters={writing.filters} />
      </div>
    </PageFrame>
  );
}
