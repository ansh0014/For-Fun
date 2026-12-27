"use client";

import { useEffect, useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { WritingUnderline } from "./writing-underline";
import { RotatingGlobe } from "./rotating-globe";
import { heroConfig } from "@/config/hero";
import { siteConfig } from "@/config/site";
import { JournalCat } from "@/components/journal/journal-cat";

export function Hero() {
  const [locationOpen, setLocationOpen] = useState(false);
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    if (!locationOpen) return;
    const formatter = new Intl.DateTimeFormat("en-GB", { timeZone: siteConfig.personal.location.timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    const interval = setInterval(() => setTime(formatter.format(new Date())), 1000);
    return () => clearInterval(interval);
  }, [locationOpen]);
  return <section className="no-js-visible relative z-20 space-y-2 px-6 pt-2">
    <JournalCat placement="intro" />
    <p className="mb-3 font-serif text-lg sm:text-xl">{heroConfig.greeting}</p>
    <h1 className="text-base sm:text-lg md:text-xl font-semibold leading-[1.05] tracking-tight text-balance">
      <span className="block">{heroConfig.headlineBefore}</span>
      <WritingUnderline delay={.22}>{heroConfig.highlightedPhrases[0]}</WritingUnderline>{" "}{heroConfig.headlineAfter}
    </h1>
    <p className="mt-3 text-xs text-muted-foreground">{heroConfig.description}</p>
    <div className="mt-2 flex items-center gap-2.5 text-xs text-muted-foreground">
      <Tooltip onOpenChange={setLocationOpen}><TooltipTrigger className="flex items-center gap-1.5 rounded-sm px-1 py-0.5 hover:text-foreground">
        <RotatingGlobe isHovered={locationOpen} /><span>{siteConfig.personal.location.label}</span>
      </TooltipTrigger><TooltipContent>{time ?? "Local time"}</TooltipContent></Tooltip>
      <span aria-hidden>·</span><a href="/resume" target="_blank" rel="noopener noreferrer" className="hover:text-foreground">View resume ↗</a>
    </div>
  </section>;
}
