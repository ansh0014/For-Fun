"use client";

import { useEffect, useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { RotatingGlobe } from "./rotating-globe";
import { heroConfig } from "@/config/hero";
import { siteConfig } from "@/config/site";
import { JournalCat } from "@/components/journal/journal-cat";

export function Hero() {
  const [locationOpen, setLocationOpen] = useState(false);
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    if (!locationOpen) return;
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: siteConfig.personal.location.timeZone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    const interval = setInterval(() => setTime(formatter.format(new Date())), 1000);
    return () => clearInterval(interval);
  }, [locationOpen]);

  return (
    <section className="no-js-visible relative z-20 space-y-4 px-6 pt-2 pb-4">
      <JournalCat placement="intro" />
      <p className="font-sans text-sm font-medium tracking-wide text-muted-foreground sm:text-base">
        {heroConfig.greeting}
      </p>
      <h1
        className="max-w-5xl font-bold not-italic tracking-[-0.04em] text-foreground [text-wrap:balance]"
        style={{
          fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
          fontSize: "clamp(2.5rem, 6vw, 5rem)",
          lineHeight: 1.03,
        }}
      >
        {heroConfig.headlineBefore}
      </h1>
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        Actively contributing to{" "}
        <strong className="font-semibold text-foreground">Apache Camel K</strong> and{" "}
        <strong className="font-semibold text-foreground">Camel Monitor</strong>. I love
        deployments, Kubernetes, and figuring out how large-scale systems work under the
        hood.
      </p>
      <div className="pt-1 flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
        <Tooltip onOpenChange={setLocationOpen}>
          <TooltipTrigger className="flex items-center gap-1.5 rounded-sm px-1 py-0.5 hover:text-foreground">
            <RotatingGlobe isHovered={locationOpen} />
            <span>{siteConfig.personal.location.label}</span>
          </TooltipTrigger>
          <TooltipContent>{time ?? "Local time"}</TooltipContent>
        </Tooltip>
        <span aria-hidden>·</span>
        <a
          href="/resume"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-foreground"
        >
          View resume ↗
        </a>
      </div>
    </section>
  );
}
