"use client";

import { siteConfig } from "@/config/site";
import type { SocialIcon, SocialLink } from "@/config/types";
import { trackEvent } from "@/lib/analytics";
import Gmail from "@/public/stacks/gmail";
import { SiLeetcode } from "react-icons/si";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CopyStatusIcon } from "@/components/showcase/copy-status-icon";

const contactChannels = siteConfig.contact.channels
  .filter((item) => item.enabled !== false)
  .sort((a, b) => a.order - b.order);

function ContactIcon({ icon }: { icon: SocialIcon }) {
  if (icon === "gmail") {
    return <Gmail size="18" />;
  }
  if (icon === "github") {
    return <Image src="/github.svg" alt="GitHub" width={18} height={18} />;
  }
  if (icon === "leetcode") {
    return <SiLeetcode size={18} />;
  }
  return null;
}

export function CTA() {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyValue = (channel: SocialLink) => {
    if (!channel.copyValue || typeof navigator === "undefined") {
      return;
    }
    navigator.clipboard
      .writeText(channel.copyValue)
      .then(() => {
        trackEvent("social_handle_copied", {
          platform: channel.platform,
          handle: channel.handle,
          method: "click",
          location: "contact_section",
        });
        setCopiedField(channel.id);
        setTimeout(() => setCopiedField(null), 2000);
      })
      .catch(() => {});
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="no-js-visible pt-2 pb-4"
    >
      <h2 className="section-heading mb-3">{siteConfig.contact.title}</h2>
      <div>
        <p className="max-w-2xl px-6 text-sm text-muted-foreground mb-4">{siteConfig.contact.description}</p>
        <div className="px-6 mb-4">
          <Button asChild size="sm" className="w-fit">
            <Link
              href="https://leetcode.com/u/Anshul_Jagota/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackEvent("social_link_clicked", {
                  platform: "leetcode",
                  url: "https://leetcode.com/u/Anshul_Jagota/",
                  location: "contact_section",
                });
              }}
            >
              <SiLeetcode data-icon="inline-start" />
              View LeetCode profile
            </Link>
          </Button>
          <Link
            href="/resume"
            className="ml-3 text-xs text-muted-foreground underline decoration-border/60 underline-offset-4 hover:text-foreground"
          >
            View resume
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 px-6 py-2 sm:grid-cols-3">
          {contactChannels.map((channel) => {
            const content = (
              <div className="glass-card group relative flex items-center gap-3 overflow-hidden rounded-xl p-4 transition-colors">
                <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-background/80 text-muted-foreground transition-colors group-hover:text-foreground">
                  <ContactIcon icon={channel.icon} />
                </div>
                <div className="relative z-10 flex min-w-0 flex-col">
                  <span className="text-xs font-medium leading-none">{channel.platform}</span>
                  <span className="mt-1 truncate text-[11px] text-muted-foreground">{channel.handle}</span>
                </div>
                {channel.action === "copy" ? (
                  <div className="relative z-10 ml-auto">
                    <CopyStatusIcon
                      status={copiedField === channel.id ? "copied" : "idle"}
                      className="text-muted-foreground transition-colors group-hover:text-foreground"
                    />
                  </div>
                ) : null}
              </div>
            );

            if (channel.action === "copy") {
              return (
                <button key={channel.id} onClick={() => copyValue(channel)} className="text-left cursor-pointer">
                  {content}
                </button>
              );
            }

            return (
              <Link
                key={channel.id}
                href={channel.href ?? "#"}
                target={channel.action === "external" ? "_blank" : undefined}
                rel={channel.action === "external" ? "noopener noreferrer" : undefined}
                onClick={() => {
                  trackEvent("social_link_clicked", {
                    platform: channel.platform,
                    url: channel.href ?? "",
                    location: "contact_section",
                  });
                }}
                className="focus-visible:outline-none"
              >
                {content}
              </Link>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
