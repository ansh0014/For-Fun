import type { SocialLink } from "@/config/types";

export const socialSectionConfig = {
  title: "Profiles",
};

export const socialsConfig: SocialLink[] = [
  {
    id: "github",
    platform: "GitHub",
    handle: "@ansh0014",
    href: "https://github.com/ansh0014",
    icon: "github",
    action: "external",
    tooltipDefault: "Visit GitHub profile",
    order: 1,
    enabled: true,
  },
  {
    id: "leetcode",
    platform: "LeetCode",
    handle: "Anshul_Jagota",
    href: "https://leetcode.com/u/Anshul_Jagota/",
    icon: "leetcode",
    action: "external",
    tooltipDefault: "Visit LeetCode profile",
    order: 2,
    enabled: true,
  },
  {
    id: "linkedin",
    platform: "LinkedIn",
    handle: "anshul-jagota",
    href: "https://www.linkedin.com/in/anshul-jagota-7a4a80323",
    icon: "linkedin",
    action: "external",
    tooltipDefault: "Visit LinkedIn profile",
    order: 3,
    enabled: true,
  },
];
