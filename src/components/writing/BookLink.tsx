import Link from "next/link";
import type { Route } from "next";
import type { ComponentPropsWithoutRef } from "react";
import { playInterfaceSound } from "@/lib/interface-sound";
import type { CoverPost } from "./BookCover";

export interface PreviewBook extends CoverPost {
  title: string;
  summary: string;
  dateTime: string;
  dateLabel: string;
  externalHref?: string;
}

type BookLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & { book: PreviewBook };

/** Covers and both Read actions always share the same destination and tab behaviour. */
export function BookLink({ book, ...props }: BookLinkProps) {
  if (book.externalHref) {
    return <a {...props} href={book.externalHref} target="_blank" rel="noopener noreferrer" />;
  }
  return <Link {...props} href={`/writing/${book.slug}/` as Route} />;
}

export function BookMeta({ book }: { book: PreviewBook }) {
  return (
    <p className="shelf-caption-meta">
      <time dateTime={book.dateTime}>{book.dateLabel}</time> · {book.detail}
      {book.externalHref && <span aria-hidden="true">&nbsp;↗</span>}
    </p>
  );
}

export function ReadLink({ book, className }: { book: PreviewBook; className: string }) {
  return (
    <BookLink
      book={book}
      className={className}
      aria-label={book.externalHref ? `Read the article on ${book.detail} (opens in a new tab)` : undefined}
      onClick={() => playInterfaceSound("tap")}
    >
      <span>
        Read<span className="shelf-card-open-long"> the article</span>
      </span>{" "}
      <span aria-hidden="true" className="shelf-card-arrow">
        {book.externalHref ? "↗" : "→"}
      </span>
    </BookLink>
  );
}
