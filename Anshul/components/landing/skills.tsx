import { skillsConfig, skillsSectionConfig } from "@/config/skills";
import type { SkillItem } from "@/config/types";
import { cn } from "@/lib/utils";
import AiSdk from "@/public/stacks/ai-sdk";
import AuthIcon from "@/public/stacks/auth";
import CursorIcon from "@/public/stacks/cursor";
import PrismaIcon from "@/public/stacks/prisma";
import ReactIcon from "@/public/stacks/react";
import ShadcnIcon from "@/public/stacks/shadcn";
import TailwindIcon from "@/public/stacks/tailwind";
import TrpcIcon from "@/public/stacks/trcp";
import type { ComponentType } from "react";
import { BsClaude } from "react-icons/bs";
import { FaLinkedin } from "react-icons/fa";
import {
  // SiAmazondynamodb,
  SiApachekafka,
  SiCplusplus,
  SiDocker,
  SiFastapi,
  SiGithubactions,
  SiGo,
  SiJavascript,
  SiKubernetes,
  SiMongodb,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPython,
  SiReactquery,
  SiRedis,
  SiSocketdotio,
  SiTerraform,
  SiTypescript,
} from "react-icons/si";

const skillIconMap: Record<string, ComponentType<{ size: string }>> = {
  // frameworks / tooling
  nextjs: SiNextdotjs,
  react: ReactIcon,
  tailwind: TailwindIcon,
  shadcn: ShadcnIcon,
  "better-auth": AuthIcon,
  "ai-sdk": AiSdk,
  claude: BsClaude,
  tanstack: SiReactquery,
  prisma: PrismaIcon,
  trpc: TrpcIcon,
  cursor: CursorIcon,

  // languages
  typescript: SiTypescript,
  javascript: SiJavascript,
  go: SiGo,
  python: SiPython,
  cplusplus: SiCplusplus,

  // backend
  nodejs: SiNodedotjs,
  fastapi: SiFastapi,
  websocket: SiSocketdotio,

  // data & systems
  postgresql: SiPostgresql,
  // dynamodb: SiAmazondynamodb,
  redis: SiRedis,
  kafka: SiApachekafka,
  mongodb: SiMongodb,

  // infra
  docker: SiDocker,
  kubernetes: SiKubernetes,
  githubactions: SiGithubactions,
  terraform: SiTerraform,

  linkedin: FaLinkedin,
};

const enabledSkills = skillsConfig
  .filter((skill) => skill.enabled !== false)
  .sort((a, b) => a.order - b.order);

function SkillChip({ skill }: { skill: SkillItem }) {
  const Icon = skillIconMap[skill.icon];
  const color = "var(--foreground)";

  // Deliberately no hover:/focus-visible: styles here. These chips are labels,
  // not controls: there is nothing to click and nothing to focus (a div with
  // no tabIndex can never receive focus, so a focus ring is unreachable CSS).
  // Styling them like interactive filter chips made users click them, which
  // PostHog then recorded as $dead_click. If these ever become filters or
  // links, restore the affordances along with the handler.
  const chipClasses =
    "no-js-visible inline-flex items-center gap-1.5 rounded-lg border border-solid px-3 py-1 text-sm text-muted-foreground";

  return (
    <div className={chipClasses} aria-label={skill.name}>
      {Icon && (
        <span style={color ? { color } : undefined} className="inline-flex">
          <Icon size="18" />
        </span>
      )}
      <span className="font-medium">{skill.name}</span>
    </div>
  );
}

export function Skills() {
  const skills = enabledSkills;
  const categories = skillsSectionConfig.categories;

  return (
    <section className="border-t border-solid pt-4">
      <h2 className="no-js-visible section-heading mb-4">
        {skillsSectionConfig.title}
      </h2>
      <div className="grid grid-cols-1 gap-4 px-6 pb-2 md:grid-cols-2">
        {categories.map((category) => {
          const categorySkills = skills.filter(
            (skill) => skill.category === category.id,
          );

          if (categorySkills.length === 0) return null;

          return (
            <div
              key={category.id}
              className="glass-card flex flex-col gap-3 rounded-xl p-5"
            >
              <span className="font-mono text-xs font-medium tracking-wider text-muted-foreground">
                {category.label}
              </span>

              <div className="flex flex-wrap gap-2">
                {categorySkills.map((skill) => (
                  <SkillChip key={skill.id} skill={skill} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}