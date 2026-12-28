import { socialsConfig } from "@/config/socials";
import type { AboutGreetings, AboutItem, FooterConfig, PortfolioConfig } from "@/config/types";
import { FaGithub, FaTrophy } from "react-icons/fa";
import { SiLeetcode } from "react-icons/si";

export const aboutGreetings: AboutGreetings = {
  morning: "Good morning!",
  afternoon: "Good afternoon!",
  evening: "Good evening!",
};

export const aboutItems: AboutItem[] = [
  {
    id: "open-source",
    lead: "Open source",
    illustration: "browser",
    body: "Actively contributing to Apache Camel K and Camel Monitor.",
  },
  {
    id: "kubernetes",
    lead: "Deployment and Kubernetes",
    illustration: "notebook",
    body: "I love shipping software and seeing how it behaves in a cluster. Hands-on with Go, C++, Python, Kafka, Docker, and AWS.",
  },
  {
    id: "problem-solving",
    lead: "Problem solving",
    illustration: "plane",
    body: "550+ LeetCode problems, 1900+ Knight rating, global contest rank 438.",
  },
];

export const footerConfig: FooterConfig = {
  quote: "The only way to do great work is to love what you do.",
  attribution: "Steve Jobs",
  credit: "Built by Anshul Jagota.",
  artwork: { src: "/images/footer-garden-strip.webp", width: 1264, height: 600 },
};

export const siteConfig: PortfolioConfig = {
  meta: {
    url: "https://ansh0014.github.io",
    title: "Anshul Jagota - Software Engineer",
    titleTemplate: "%s | Anshul Jagota",
    shortTitle: "Anshul Jagota",
    description: "Anshul Jagota is an aspiring software engineer focused on backend development, distributed systems, cloud-native platforms, and high-performance software.",
    keywords: ["Anshul Jagota", "software engineer", "backend engineer", "distributed systems", "Go", "C++", "Kubernetes", "cloud-native", "LeetCode"],
    authors: [{ name: "Anshul Jagota", url: "https://github.com/ansh0014" }],
    creator: "Anshul Jagota",
    publisher: "Anshul Jagota",
    classification: "Software engineering portfolio",
    category: "technology",
    locale: "en_IN",
    ogImage: { url: "/opengraph-image", width: 1200, height: 630, alt: "Anshul Jagota - Software Engineer" },
    twitterCreator: "",
    icon: "/portrait-icon.png",
    appleIcon: "/apple-touch-icon.png?v=portrait",
    googleVerification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? "",
    manifest: {
      name: "Anshul Jagota - Software Engineer",
      short_name: "Anshul",
      description: "Backend systems, cloud-native platforms, and high-performance software.",
      start_url: "/",
      display: "standalone",
      background_color: "#FDE6D8",
      theme_color: "#FDE6D8",
      icons: [
        { src: "/portrait-icon.png", sizes: "64x64", type: "image/png" },
        { src: "/android-chrome-192x192.png?v=portrait", sizes: "192x192", type: "image/png" },
        { src: "/android-chrome-512x512.png?v=portrait", sizes: "512x512", type: "image/png" },
      ],
    },
    robots: { rules: { userAgent: "*", allow: "/" }, sitemap: "https://ansh0014.github.io/sitemap.xml" },
    sitemap: [
      { url: "https://ansh0014.github.io", changeFrequency: "weekly", priority: 1 },
      { url: "https://ansh0014.github.io/resume", changeFrequency: "monthly", priority: 0.8 },
    ],
  },
  personal: {
    fullName: "Anshul Jagota",
    firstName: "Anshul",
    avatar: { src: "/images/profile-cutout.webp", alt: "Portrait of Anshul Jagota", fallback: "AJ" },
    location: { label: "Patiala, India", timeZone: "Asia/Kolkata" },
    githubUsername: "ansh0014",
  },
  sectionOrder: ["about", "experience", "projects", "bookmarks", "writing", "skills", "certifications", "github"],
  sectionFlags: { socials: false, skills: true, about: true, projects: true, bookmarks: true, writing: true, certifications: true, experience: true, services: false, workflow: false, github: true, testimonials: false, contact: false },
  banner: {
    imageSrc: "/images/profile-banner-cutout.webp",
    imageAlt: "Paper cutouts of a keyboard, notebook, paper plane, and coffee cup",
    openSourceUrl: "https://github.com/ansh0014",
    openSourceTooltip: "Visit my GitHub profile",
    themeToggleLabel: "Toggle theme",
    themeShortcut: "D",
    themeTooltip: "Toggle theme",
    switchAudioSrc: "/switch.mp3",
  },
  about: { title: "Hello there!", body: aboutItems.map(({ lead, body }) => `${lead} ${body}`).join(" ") },
  services: { title: "What I build", items: ["Backend systems and distributed services.", "Cloud-native platforms and developer tools.", "High-performance software with clear, reliable architectures."] },
  workflow: { title: "How I work", items: [] },
  contact: {
    title: "Let's connect",
    description: "Explore my projects, coding profile, or get in touch by email.",
    pricing: [],
    channels: socialsConfig.filter((item) => ["github", "leetcode", "email"].includes(item.id)),
  },
  bookmarks: {
    title: "Open Source",
    items: [
      {
        id: "camel-k-6904",
        title: "Apache Camel K — ActiveMQ KEDA autoscaling discovery",
        domain: "apache/camel-k • PR #6904 (Go, Kubernetes)",
        description:
          "Added ActiveMQ autoscaling discovery to KEDA support so Camel K integrations can autoscale cleanly on queue depth in Kubernetes.",
        url: "https://github.com/apache/camel-k/pull/6904",
        icon: FaGithub,
      },
      {
        id: "camel-k-6969",
        title: "Apache Camel K — Secure operator metrics endpoint by default",
        domain: "apache/camel-k • PR #6969 (Go, Kubernetes)",
        description:
          "Hardened the Camel K operator by securing its Prometheus metrics endpoint by default with Kubernetes RBAC authentication.",
        url: "https://github.com/apache/camel-k/pull/6969",
        icon: FaGithub,
      },
      {
        id: "camel-monitor-388",
        title: "Camel Monitor Operator — End-to-end deployment test",
        domain: "camel-tooling/camel-monitor-operator • PR #388 (Go)",
        description:
          "Added end-to-end test coverage for Kubernetes deployments running without metrics or health endpoints to prevent operator regressions.",
        url: "https://github.com/camel-tooling/camel-monitor-operator/pull/388",
        icon: FaGithub,
      },
      {
        id: "nats-server-8833",
        title: "NATS Server — Instant message-size limit notifications",
        domain: "nats-io/nats-server • PR #8833 (Go)",
        description:
          "Fixed a bug where connected clients kept using stale max-payload limits after reload; the server now notifies apps instantly with full test coverage.",
        url: "https://github.com/nats-io/nats-server/pull/8833",
        icon: FaGithub,
      },
    ],
  },
  certifications: {
    title: "Achievements",
    items: [
      {
        id: "leetcode-knight",
        title: "LeetCode Knight — 1900+ Rating, 550+ Solved",
        domain: "Global Contest Rank 438",
        url: "https://leetcode.com/u/Anshul_Jagota/",
        icon: SiLeetcode,
      },
      {
        id: "hackhazards-25",
        title: "HackHazards '25 Finalist",
        domain: "Global hackathon • 17,000+ participants from 25+ countries",
        date: "2025",
        url: "https://github.com/ansh0014",
        icon: FaTrophy,
      },
    ],
  },
};
