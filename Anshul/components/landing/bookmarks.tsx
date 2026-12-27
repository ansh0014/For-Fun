"use client";

import { siteConfig } from "@/config/site";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { ArrowDownCircleIcon, ArrowRightIcon } from "@/components/shared/site-icons";
import Link from "next/link";
import { useState } from "react";

const DEFAULT_VISIBLE_ITEMS = 4;

export function Bookmarks() {
  const { title, items } = siteConfig.bookmarks;
  const [showAll, setShowAll] = useState(false);

  if (!items || items.length === 0) return null;

  const displayedItems = showAll ? items : items.slice(0, DEFAULT_VISIBLE_ITEMS);

  // The `#bookmarks` anchor is owned by the section wrapper in `app/page.tsx`,
  // which renders `<div id={sectionId}>` for every entry in `sectionOrder`.
  // Setting it again here produced a duplicate id: invalid HTML, and the anchor
  // resolved unpredictably.
  return (
    <section className="border-t border-solid pt-8">
      <h2 className="no-js-visible section-heading mb-3">
        {title}
      </h2>

      <div className="grid grid-cols-1 gap-4 px-6 pb-2 md:grid-cols-2">
        {displayedItems.map((item) => {
          return (
            <div key={item.id} className="glass-card group relative overflow-hidden rounded-xl">
              <Link
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackEvent("bookmark_clicked", {
                    item_id: item.id,
                    title: item.title,
                    domain: item.domain,
                  });
                }}
                className="flex h-full flex-col gap-3 p-5 transition-colors"
              >
                <div className="relative z-10 flex min-w-0 items-start gap-3.5">
                  <div className="relative flex size-10 shrink-0 items-center justify-center rounded-lg bg-background/60 transition-colors">
                    {item.icon && (
                      <item.icon
                        size={18}
                        color="currentColor"
                        className="text-muted-foreground transition-colors group-hover:text-foreground"
                      />
                    )}
                    <div className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-inset ring-muted-foreground/10" />
                  </div>

                  <div className="flex min-w-0 grow flex-col">
                    <h3 className="text-sm font-bold leading-snug tracking-tight text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-1 font-mono text-[11px] tracking-wide text-muted-foreground/80">
                      {item.domain}
                    </p>
                  </div>

                  <ArrowRightIcon className="ml-auto mt-1 size-3.5 shrink-0 text-muted-foreground/40 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:-rotate-45 group-hover:text-primary" />
                </div>

                {item.description ? (
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                ) : null}
              </Link>
            </div>
          );
        })}
      </div>

      {items.length > DEFAULT_VISIBLE_ITEMS && (
        <div className="flex items-center justify-center border-y py-4">
          <button
            type="button"
            onClick={() => {
              const nextShowAll = !showAll;
              setShowAll(nextShowAll);
              trackEvent("bookmarks_expanded_toggled", {
                expanded: nextShowAll,
              });
            }}
            aria-expanded={showAll}
            className="flex cursor-pointer items-center gap-2 font-sans text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            {showAll ? "Show less" : `View all ${items.length} bookmarks`}
            <ArrowDownCircleIcon
              className={cn(
                "size-3.5 transition-transform",
                showAll && "rotate-180",
              )}
            />
          </button>
        </div>
      )}
    </section>
  );
}
