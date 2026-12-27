import { experienceConfig } from "@/config/experience";
import { projectsConfig } from "@/config/projects";
import { resumeConfig } from "@/config/resume";
import { siteConfig } from "@/config/site";
import { skillsConfig, skillsSectionConfig } from "@/config/skills";
import type { Metadata } from "next";
import Link from "next/link";

const enabledExperience = experienceConfig
  .filter((item) => item.enabled !== false)
  .sort((a, b) => a.order - b.order);

const enabledProjects = projectsConfig
  .filter((project) => project.enabled !== false)
  .sort((a, b) => a.order - b.order);

const enabledSkills = skillsConfig
  .filter((skill) => skill.enabled !== false)
  .sort((a, b) => a.order - b.order);

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Resume of Anshul Jagota — backend systems, Kubernetes, distributed platforms, and open-source contributor to Apache Camel K, Camel Monitor, and NATS Server.",
  alternates: {
    canonical: `${siteConfig.meta.url}/resume`,
  },
  openGraph: {
    type: "profile",
    url: `${siteConfig.meta.url}/resume`,
    title: "Anshul Jagota | Resume",
    description:
      "Experience, projects, open-source contributions, technical skills, and achievements for Anshul Jagota.",
    siteName: siteConfig.meta.shortTitle,
  },
  twitter: {
    card: "summary",
    title: "Anshul Jagota | Resume",
    description:
      "Experience, projects, open-source contributions, technical skills, and achievements for Anshul Jagota.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${siteConfig.meta.url}/resume#profile`,
  url: `${siteConfig.meta.url}/resume`,
  name: "Anshul Jagota | Resume",
  description: metadata.description,
  mainEntity: {
    "@type": "Person",
    "@id": `${siteConfig.meta.url}/#person`,
    name: siteConfig.personal.fullName,
    url: siteConfig.meta.url,
    jobTitle: "Software Engineer",
    sameAs: [
      "https://github.com/ansh0014",
      "https://leetcode.com/u/Anshul_Jagota/",
      "https://www.linkedin.com/in/anshul-jagota-7a4a80323",
      "https://anshuljagota.medium.com",
    ],
  },
};

/** Highlights key metrics, percentages, latencies, and core stack terms inside bullet points. */
function BoldMetrics({ text }: { text: string }) {
  const parts = text.split(
    /(\b\d+(?:[.,]\d+)?\+?(?:\s*(?:ns|ms|%|MB|K\+|posts|matches|iterations|users|daily releases|isolated instances|concurrent users))?\b|\b(?:MERN stack|REST API|Cloudinary|MongoDB|JWT|Postman|Git|Kubernetes|Docker|NGINX|Kafka|gRPC|C\+\+|Go|Python|PostgreSQL|Redis|KEDA|ActiveMQ|NATS Server|Apache Camel K|Camel Monitor Operator|P99(?:\.9)?|LRU eviction|CI\/CD)\b)/gi,
  );
  return (
    <>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <strong key={idx} className="font-semibold text-foreground">
            {part}
          </strong>
        ) : (
          <span key={idx}>{part}</span>
        ),
      )}
    </>
  );
}

export default function ResumePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="relative min-h-dvh px-4 pb-20 pt-6 sm:px-8">
        <div className="mx-auto max-w-5xl space-y-8">
          <nav
            aria-label="Breadcrumb"
            className="text-xs text-muted-foreground"
          >
            <Link href="/" className="underline underline-offset-4 hover:text-foreground">
              Home
            </Link>{" "}
            / Resume
          </nav>

          {/* Header Card */}
          <header className="glass-panel rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
              <div className="max-w-2xl">
                <p className="font-mono text-xs tracking-wide text-muted-foreground">
                  {siteConfig.personal.location.label}
                </p>
                <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {siteConfig.personal.fullName}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  B.Tech Electronics and Computer Engineering student focused on{" "}
                  <strong className="font-semibold text-foreground">backend systems</strong>,{" "}
                  <strong className="font-semibold text-foreground">distributed platforms</strong>,{" "}
                  <strong className="font-semibold text-foreground">Kubernetes</strong>, and open-source
                  contributions to{" "}
                  <strong className="font-semibold text-foreground">Apache Camel K</strong>,{" "}
                  <strong className="font-semibold text-foreground">Camel Monitor</strong>, and{" "}
                  <strong className="font-semibold text-foreground">NATS Server</strong>.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 text-xs sm:text-sm md:justify-end">
                <a
                  href={resumeConfig.viewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-primary px-4 py-2.5 font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  View PDF ↗
                </a>
                <a
                  href={resumeConfig.downloadUrl}
                  download
                  className="glass-card rounded-xl px-4 py-2.5 font-medium text-foreground"
                >
                  Download PDF
                </a>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border/50 pt-4 font-mono text-xs text-muted-foreground">
              <a
                href="https://github.com/ansh0014"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-border/60 underline-offset-4 hover:text-foreground"
              >
                github.com/ansh0014
              </a>
              <a
                href="https://www.linkedin.com/in/anshul-jagota-7a4a80323"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-border/60 underline-offset-4 hover:text-foreground"
              >
                LinkedIn
              </a>
              <a
                href="https://leetcode.com/u/Anshul_Jagota/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-border/60 underline-offset-4 hover:text-foreground"
              >
                LeetCode (Knight · 1900+)
              </a>
              <a
                href="https://anshuljagota.medium.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-border/60 underline-offset-4 hover:text-foreground"
              >
                anshuljagota.medium.com
              </a>
            </div>
          </header>

          {/* Education */}
          <section aria-labelledby="education" className="space-y-3">
            <h2 id="education" className="text-xl font-bold tracking-tight">
              Education
            </h2>
            <article className="glass-card flex flex-col justify-between gap-2 rounded-xl p-5 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Thapar Institute of Engineering and Technology
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  <strong className="font-semibold text-foreground">
                    B.Tech Electronics and Computer Engineering
                  </strong>{" "}
                  · Patiala, India
                </p>
              </div>
              <span className="font-mono text-xs font-medium text-muted-foreground">
                August 2024 – June 2028
              </span>
            </article>
          </section>

          {/* Experience */}
          <section aria-labelledby="experience" className="space-y-3">
            <h2 id="experience" className="text-xl font-bold tracking-tight">
              Experience
            </h2>
            <div className="space-y-4">
              {enabledExperience.map((item) => (
                <article key={item.id} className="glass-panel rounded-xl p-6">
                  <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                    <h3 className="text-base font-bold text-foreground">
                      {item.role} — <span className="text-primary">{item.company}</span>
                    </h3>
                    <span className="font-mono text-xs text-muted-foreground">
                      {item.period} · Remote
                    </span>
                  </div>
                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                    <BoldMetrics text={item.summary} />
                  </p>
                  {item.highlights?.length ? (
                    <ul className="mt-3 max-w-4xl list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
                      {item.highlights.map((highlight) => (
                        <li key={highlight}>
                          <BoldMetrics text={highlight} />
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              ))}
            </div>
          </section>

          {/* Technical Skills — Categorized Grid */}
          <section aria-labelledby="skills" className="space-y-3">
            <h2 id="skills" className="text-xl font-bold tracking-tight">
              Technical skills
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {skillsSectionConfig.categories.map((category) => {
                const items = enabledSkills.filter((skill) => skill.category === category.id);
                if (!items.length) return null;
                return (
                  <div key={category.id} className="glass-card rounded-xl p-5">
                    <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-foreground">
                      {category.label}
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {items.map((skill) => (
                        <span
                          key={skill.id}
                          className="rounded-lg border border-border/70 bg-background/60 px-2.5 py-1 text-xs font-semibold text-foreground"
                        >
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Selected Projects */}
          <section aria-labelledby="projects" className="space-y-3">
            <h2 id="projects" className="text-xl font-bold tracking-tight">
              Selected projects
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {enabledProjects.map((project) => (
                <article
                  key={project.id}
                  className="glass-card flex flex-col justify-between gap-4 rounded-xl p-5"
                >
                  <div>
                    <h3 className="text-base font-bold leading-snug text-foreground">
                      <Link
                        href={`/project/${project.id}`}
                        className="underline decoration-border/60 underline-offset-4 hover:text-primary"
                      >
                        {project.title}
                      </Link>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      <BoldMetrics text={project.description} />
                    </p>
                    {project.metrics?.length ? (
                      <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
                        {project.metrics.map((m) => (
                          <li key={m.label}>
                            · <strong className="font-semibold text-foreground">{m.label}</strong>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-muted/50 px-2 py-0.5 font-mono text-[10px] font-medium text-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Open Source */}
          <section aria-labelledby="open-source" className="space-y-3">
            <h2 id="open-source" className="text-xl font-bold tracking-tight">
              Open Source
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {siteConfig.bookmarks.items.map((item) => (
                <article key={item.id} className="glass-card rounded-xl p-5">
                  <h3 className="text-sm font-bold leading-snug text-foreground">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-border/60 underline-offset-4 hover:text-primary"
                    >
                      {item.title} ↗
                    </a>
                  </h3>
                  <p className="mt-1 font-mono text-[11px] font-medium text-muted-foreground">
                    {item.domain}
                  </p>
                  {item.description ? (
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      <BoldMetrics text={item.description} />
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
          </section>

          {/* Achievements */}
          <section aria-labelledby="achievements" className="space-y-3">
            <h2 id="achievements" className="text-xl font-bold tracking-tight">
              Achievements
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {siteConfig.certifications.items.map((item) => (
                <article key={item.id} className="glass-card rounded-xl p-5">
                  <h3 className="text-base font-bold text-foreground">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-border/60 underline-offset-4 hover:text-primary"
                    >
                      {item.title} ↗
                    </a>
                  </h3>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    <strong className="font-semibold text-foreground">{item.domain}</strong>
                    {item.date ? ` · ${item.date}` : ""}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <footer className="border-t border-dashed pt-6 text-sm text-muted-foreground">
            <p>
              Open to <strong className="font-semibold text-foreground">software engineering internships</strong>,{" "}
              <strong className="font-semibold text-foreground">backend engineering</strong>,{" "}
              <strong className="font-semibold text-foreground">distributed systems</strong>, and{" "}
              <strong className="font-semibold text-foreground">Kubernetes / cloud-native</strong> roles.
            </p>
            <div className="mt-3 flex flex-wrap gap-4">
              <Link href="/#experience" className="underline underline-offset-4 hover:text-foreground">
                Experience on homepage
              </Link>
              <Link href="/#projects" className="underline underline-offset-4 hover:text-foreground">
                Projects on homepage
              </Link>
              <Link href="/" className="underline underline-offset-4 hover:text-foreground">
                Back to homepage
              </Link>
            </div>
          </footer>
        </div>
      </main>
    </>
  );
}
