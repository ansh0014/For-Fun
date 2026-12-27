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
    id: "email",
    platform: "Email",
    handle: "anshuljagota03@gmail.com",
    href: "mailto:anshuljagota03@gmail.com",
    icon: "gmail",
    action: "mailto",
    tooltipDefault: "Send email",
    order: 3,
    enabled: true,
  },
];
