"use client";

import { SpotifyWidget } from "@/components/journal/spotify-widget";
import { Logo } from "@/components/shared/logo";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Mail } from "lucide-react";
import Link from "next/link";
import { FaLinkedin } from "react-icons/fa";
import { SiGithub, SiLeetcode, SiMedium } from "react-icons/si";

const TOP_LINKS = [
  {
    label: "GitHub",
    href: "https://github.com/ansh0014",
    icon: <SiGithub size={16} aria-hidden="true" />,
  },
  {
    label: "LeetCode",
    href: "https://leetcode.com/u/Anshul_Jagota/",
    icon: <SiLeetcode size={16} aria-hidden="true" />,
  },
  {
    label: "Medium",
    href: "https://anshuljagota.medium.com",
    icon: <SiMedium size={16} aria-hidden="true" />,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/anshul-jagota-7a4a80323",
    external: true,
    icon: <FaLinkedin size={16} aria-hidden="true" />,
  },
  {
    label: "Email",
    href: "mailto:anshuljagota03@gmail.com",
    external: false,
    icon: <Mail size={16} aria-hidden="true" />,
  },
] as const;

export function SiteHeader() {
  return (
    <header className="relative z-40 mx-auto mb-3 flex w-full max-w-[var(--frame-max-w)] flex-wrap items-center justify-between gap-3 px-6 pt-4 sm:pt-5 max-md:pt-[calc(72px+env(safe-area-inset-top))] pointer-events-none">
      <div className="pointer-events-auto flex items-center gap-2.5">
        <div className="glass-card flex h-10 items-center overflow-hidden rounded-xl text-muted-foreground">
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                href="/"
                aria-label="Home"
                className="flex size-10 items-center justify-center rounded-xl outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring"
              >
                <Logo size={40} />
              </Link>
            </TooltipTrigger>
            <TooltipContent>
              <p>Home</p>
            </TooltipContent>
          </Tooltip>
        </div>

        <nav
          aria-label="Social links"
          className="glass-card flex h-10 items-center divide-x divide-border/50 overflow-hidden rounded-xl text-muted-foreground"
        >
          {TOP_LINKS.map((item) => (
            <Tooltip key={item.label}>
              <TooltipTrigger asChild>
                <a
                  href={item.href}
                  target={"external" in item && !item.external ? undefined : "_blank"}
                  rel={"external" in item && !item.external ? undefined : "noopener noreferrer"}
                  aria-label={item.label}
                  className="flex size-10 items-center justify-center transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  {item.icon}
                </a>
              </TooltipTrigger>
              <TooltipContent>
                <p>{item.label}</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </nav>
      </div>

      <div className="pointer-events-auto">
        <SpotifyWidget />
      </div>
    </header>
  );
}
