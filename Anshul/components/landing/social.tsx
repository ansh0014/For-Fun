"use client";

import Link from "next/link";
import { FaLinkedin } from "react-icons/fa";
import { SiGithub, SiLeetcode, SiMedium } from "react-icons/si";
import { socialSectionConfig } from "@/config/socials";
import { trackEvent } from "@/lib/analytics";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const PROFILE_ICONS = [
  {
    id: "github",
    platform: "GitHub",
    href: "https://github.com/ansh0014",
    icon: <SiGithub size={18} aria-hidden="true" />,
  },
  {
    id: "leetcode",
    platform: "LeetCode",
    href: "https://leetcode.com/u/Anshul_Jagota/",
    icon: <SiLeetcode size={18} aria-hidden="true" />,
  },
  {
    id: "medium",
    platform: "Medium",
    href: "https://anshuljagota.medium.com",
    icon: <SiMedium size={18} aria-hidden="true" />,
  },
  {
    id: "linkedin",
    platform: "LinkedIn",
    href: "https://www.linkedin.com/in/anshul-jagota-7a4a80323",
    icon: <FaLinkedin size={18} aria-hidden="true" />,
  },
] as const;

const Social = () => {
  return (
    <section className="no-js-visible border-y border-dashed bg-muted/15 px-6 py-3">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-base font-semibold tracking-tight">
          {socialSectionConfig.title}
        </h2>

        <nav aria-label="Profile links" className="flex items-center gap-2.5">
          {PROFILE_ICONS.map((social) => (
            <Tooltip key={social.id}>
              <TooltipTrigger asChild>
                <Link
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.platform}
                  onClick={() => {
                    trackEvent("social_link_clicked", {
                      platform: social.platform,
                      url: social.href,
                      location: "social_section",
                    });
                  }}
                  className="glass-card flex size-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground/20"
                >
                  {social.icon}
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                <p>{social.platform}</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </nav>
      </div>
    </section>
  );
};

export default Social;
