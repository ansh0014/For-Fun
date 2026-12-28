import { BottomNav } from "@/components/landing/bottom-nav";
import { CatCompanion } from "@/components/journal/cat-companion";
import { SeasonalTheme } from "@/components/journal/seasonal-theme";
import { PostHogProvider } from "@/components/shared/posthog-provider";
import { SiteHeader } from "@/components/shared/site-header";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { Analytics } from "@vercel/analytics/next";
import { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  DM_Sans,
  Geist_Mono,
  Instrument_Serif,
} from "next/font/google";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FDE6D8" },
    { media: "(prefers-color-scheme: dark)", color: "#FDE6D8" },
  ],
};

const DmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-heading",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.meta.url),
  title: {
    default: siteConfig.meta.title,
    template: siteConfig.meta.titleTemplate,
  },
  description: siteConfig.meta.description,
  keywords: siteConfig.meta.keywords,
  authors: siteConfig.meta.authors,
  creator: siteConfig.meta.creator,
  publisher: siteConfig.meta.publisher,
  classification: siteConfig.meta.classification,
  category: siteConfig.meta.category,
  alternates: {
    canonical: siteConfig.meta.url,
  },
  openGraph: {
    type: "website",
    locale: siteConfig.meta.locale,
    url: siteConfig.meta.url,
    title: siteConfig.meta.title,
    description: siteConfig.meta.description,
    siteName: siteConfig.meta.shortTitle,
    images: [
      {
        url: siteConfig.meta.ogImage.url,
        width: siteConfig.meta.ogImage.width,
        height: siteConfig.meta.ogImage.height,
        alt: siteConfig.meta.ogImage.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.meta.title,
    description: siteConfig.meta.description,
    images: [siteConfig.meta.ogImage.url],
    creator: siteConfig.meta.twitterCreator,
  },
  icons: {
    icon: siteConfig.meta.icon,
    shortcut: siteConfig.meta.icon,
    apple: siteConfig.meta.appleIcon,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: siteConfig.meta.googleVerification || undefined,
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? {
          "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION,
        }
      : undefined,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteConfig.meta.url}/#website`,
      url: siteConfig.meta.url,
      name: siteConfig.meta.title,
      description: siteConfig.meta.description,
      publisher: {
        "@id": `${siteConfig.meta.url}/#person`,
      },
    },
    {
      "@type": ["WebPage", "ProfilePage"],
      "@id": `${siteConfig.meta.url}/#profile`,
      url: siteConfig.meta.url,
      name: siteConfig.meta.title,
      description: siteConfig.meta.description,
      isPartOf: {
        "@id": `${siteConfig.meta.url}/#website`,
      },
      about: {
        "@id": `${siteConfig.meta.url}/#person`,
      },
      mainEntity: {
        "@id": `${siteConfig.meta.url}/#person`,
      },
    },
    {
      "@type": "Person",
      "@id": `${siteConfig.meta.url}/#person`,
      name: siteConfig.personal.fullName,
      url: siteConfig.meta.url,
      jobTitle: "Software Engineer",
      description: siteConfig.meta.description,
      image: `${siteConfig.meta.url}${siteConfig.personal.avatar.src}`,
      homeLocation: {
        "@type": "Place",
        name: siteConfig.personal.location.label,
      },
      affiliation: {
        "@type": "EducationalOrganization",
        name: "Thapar Institute of Engineering & Technology",
      },
      knowsAbout: [
        "C++",
        "Go",
        "Python",
        "Node.js",
        "PostgreSQL",
        "Redis",
        "Kubernetes",
        "Docker",
        "NGINX",
        "Kafka",
        "FastAPI",
        "gRPC",
      ],
      sameAs: [
        "https://github.com/ansh0014",
        "https://leetcode.com/u/Anshul_Jagota/",
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        "bg-background font-sans",
        DmSans.variable,
        bricolageGrotesque.variable,
        instrumentSerif.variable,
      )}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(location.pathname==="/"&&!location.hash){document.documentElement.dataset.bookIntro="pending";setTimeout(function(){delete document.documentElement.dataset.bookIntro;},3500);}}catch(e){}`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${geistMono.variable} antialiased`}
      >
        <noscript>
          <style>{`.no-js-visible { opacity: 1 !important; transform: none !important; stroke-dashoffset: 0 !important; stroke-dasharray: none !important; }`}</style>
        </noscript>
        <ThemeProvider>
          <TooltipProvider>
            <PostHogProvider>
              <SeasonalTheme />
              <SiteHeader />
              <CatCompanion />
              <div className="journal-shell relative z-10 mx-auto w-full max-w-[var(--frame-max-w)]">
                <BottomNav />
                <div className="relative w-full">
                  {children}
                </div>
              </div>
            </PostHogProvider>
          </TooltipProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
