import { About } from "@/components/landing/about";
import { BookIntro } from "@/components/book-intro/book-intro";
import { Bookmarks } from "@/components/landing/bookmarks";
import { Certifications } from "@/components/landing/certifications";
import { CTA } from "@/components/landing/cta";
import { Experience } from "@/components/landing/experience";
import { Footer } from "@/components/landing/footer";
import { GitHubSection } from "@/components/landing/github-section";
import { Hero } from "@/components/landing/hero";
import { HowIWork } from "@/components/landing/how-i-work";
import { HomeProjectExplorer } from "@/components/landing/home-project-explorer";
import { HomeSectionRail } from "@/components/landing/home-section-rail";
import { Services } from "@/components/landing/services";
import { GitSkeleton } from "@/components/skeletons/github-skeleton";
import { Skills } from "@/components/landing/skills";
import Social from "@/components/landing/social";
import { Testimonials } from "@/components/landing/testimonials";
import { Writing } from "@/components/landing/writing";
import { projectsConfig, projectsSectionConfig } from "@/config/projects";
import { siteConfig } from "@/config/site";
import type { SectionId } from "@/config/types";
import type { ReactElement } from "react";
import { Suspense } from "react";
import type { ProjectExplorerItem } from "@/components/project-explorer";

/* The explorer never reads case-study content, tags, or metrics, so those
   fields stay on the server instead of crossing the client boundary. */
const explorerProjects: ProjectExplorerItem[] = projectsConfig.map(
  (project) => ({
    id: project.id,
    title: project.title,
    year: project.year,
    description: project.description,
    category: project.category,
    status: project.status,
    metrics: project.metrics,
    liveUrl: project.liveUrl,
    githubUrl: project.githubUrl,
    image: project.image,
    imageAlt: project.imageAlt,
    enabled: project.enabled,
    order: project.order,
  }),
);

const staticSections: Record<Exclude<SectionId, "github">, ReactElement> = {
  socials: <Social />,
  skills: <Skills />,
  about: <About />,
  testimonials: <Testimonials />,
  projects: (
    <HomeProjectExplorer
      projects={explorerProjects}
      title={projectsSectionConfig.title}
    />
  ),
  bookmarks: <Bookmarks />,
  writing: <Writing />,
  certifications: <Certifications />,
  experience: <Experience />,
  services: <Services />,
  workflow: <HowIWork />,
  contact: <CTA />,
};

export default function Home() {
  const showGithub =
    siteConfig.sectionFlags.github && Boolean(process.env.GITHUB_TOKEN);
  const visibleSections = siteConfig.sectionOrder.filter(
    (id) => siteConfig.sectionFlags[id] && (id !== "github" || showGithub),
  );

  return (
    <>
      <BookIntro />
      <main
        id="main-content"
        className="journal-main"
      >
        <div id="hero" className="bg-background scroll-mt-20">
          <Hero />
        </div>
        {siteConfig.sectionOrder.map((sectionId) => {
          if (
            !siteConfig.sectionFlags[sectionId] ||
            (sectionId === "github" && !showGithub)
          ) {
            return null;
          }

          const content =
            sectionId === "github" ? (
              <Suspense key="github" fallback={<GitSkeleton />}>
                <GitHubSection />
              </Suspense>
            ) : (
              staticSections[sectionId]
            );

          return (
            <div
              key={sectionId}
              id={sectionId}
              className="journal-chapter scroll-mt-24"
              data-journal-chapter=""
            >
              <div className="chapter-body">{content}</div>
            </div>
          );
        })}
      </main>
      <Footer />
      <HomeSectionRail
        items={[
          { id: "hero", label: "Top" },
          ...visibleSections.map((id) => ({
            id,
            label:
              id === "github"
                ? "GitHub"
                : id === "bookmarks"
                  ? "Open Source"
                  : id === "writing"
                    ? "Writing"
                    : id === "certifications"
                      ? "Achievements"
                      : `${id.charAt(0).toUpperCase()}${id.slice(1)}`,
          })),
        ]}
      />

    </>
  );
}
