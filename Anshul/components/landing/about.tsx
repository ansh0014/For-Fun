import { aboutGreetings, aboutItems, siteConfig } from "@/config/site";
import { AboutGreeting } from "./about-greeting";
import Link from "next/link";

interface WritingItem {
  title: string;
  summary: string;
  href?: string;
  linkLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  comingSoon?: boolean;
}

const WRITING_ITEMS: WritingItem[] = [
  {
    title: "Inside GenRec: Why Netflix Replaced Handcrafted Features with LLM-Native Recommendation",
    summary:
      "Breaking down how Netflix moved from handcrafted recommendation features to LLM-native architectures at scale.",
    href: "https://medium.com/@anshuljagota/inside-genrec-why-netflix-replaced-handcrafted-features-with-llm-native-recommendation-48711ae51b12",
    linkLabel: "Read on Medium",
  },
  {
    title: "Optimizing Concurrency in Go: Fewer Goroutines, Better Results",
    summary:
      "Goroutines, channels, worker pools, and where unbounded concurrency bites in real Go services.",
    href: "https://anshuljagota.medium.com/optimizing-concurrency-in-go-fewer-goroutines-better-results-376ea18693f4",
    linkLabel: "Read on Medium",
  },
  {
    title: "HFT System Architecture: From FPGA to Kernel Bypass",
    summary:
      "Mapped the entire HFT stack from scratch: FPGA market-data decoding, RDMA/DPDK/AF_XDP kernel bypass, live VWAP order books, hardware pre-trade risk checks, and nanosecond observability.",
    href: "https://lnkd.in/p/gfnSD2WK",
    linkLabel: "Read post",
    secondaryHref: "https://app.eraser.io/workspace/imj8hEf2rQKfV08pDS2t",
    secondaryLabel: "System diagram",
  },
  {
    title: "Inside Uber's system",
    summary: "Matching riders and drivers in real time.",
    comingSoon: true,
  },
];

export const About = () => {
  return (
    <section className="no-js-visible border-t border-solid pt-4">
      <h2 className="section-heading mb-4 px-6 py-2 text-2xl font-bold not-italic tracking-tight">
        <AboutGreeting
          fallback={siteConfig.about.title}
          greetings={aboutGreetings}
        />
      </h2>
      <p className="max-w-3xl px-6 pb-5 text-sm leading-7 text-muted-foreground">
        I&apos;m a B.Tech Electronics and Computer Engineering student at Thapar
        Institute of Engineering and Technology. I build backend systems,
        distributed platforms, and cloud-native software, and I&apos;m open to
        software engineering internships and technical collaborations.
        <Link
          href="/resume"
          className="ml-1 text-foreground underline decoration-border/60 underline-offset-4"
        >
          View my resume.
        </Link>
      </p>
      <div className="grid grid-cols-1 gap-4 px-6 pb-2 md:grid-cols-3">
        {aboutItems.map((item) => (
          <article
            key={item.id}
            className="glass-card rounded-xl p-5 text-sm leading-7 text-muted-foreground"
          >
            <h3 className="text-base font-bold text-foreground">{item.lead}</h3>
            <p className="mt-1.5">{item.body}</p>
          </article>
        ))}
      </div>

      {/* System design, in writing */}
      <div className="mt-8 pt-2">
        <h2 className="section-heading mb-3">System design, in writing</h2>
        <p className="max-w-2xl px-6 pb-4 text-sm leading-7 text-muted-foreground">
          I break down how large-scale systems work on Medium and map end-to-end architectures.
        </p>
        <div className="grid grid-cols-1 gap-4 px-6 pb-2 md:grid-cols-2">
          {WRITING_ITEMS.map((item) => (
            <article
              key={item.title}
              className="glass-card flex flex-col justify-between gap-4 rounded-xl p-5"
            >
              <div>
                <h3 className="text-base font-bold leading-snug text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.summary}
                </p>
              </div>

              {item.comingSoon ? (
                <span className="w-fit rounded-full border border-border/70 bg-muted/40 px-2.5 py-0.5 font-mono text-[10px] tracking-wide text-muted-foreground">
                  Coming soon
                </span>
              ) : (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {item.href ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 font-mono text-[11px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
                    >
                      {item.linkLabel ?? "Read"} ↗
                    </a>
                  ) : null}
                  {item.secondaryHref ? (
                    <a
                      href={item.secondaryHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-background/60 px-3 py-1 font-mono text-[11px] font-medium text-foreground transition-colors hover:bg-muted/60"
                    >
                      {item.secondaryLabel ?? "Diagram"} ↗
                    </a>
                  ) : null}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
