import type { SkillCategoryConfig, SkillItem } from "@/config/types";

export const skillsSectionConfig = {
  title: "Technical skills",
  categories: [
    { id: "language", label: "Languages" },
    { id: "backend", label: "Backend and systems" },
    { id: "data", label: "Data and messaging" },
    { id: "infrastructure", label: "Cloud and DevOps" },
  ] as SkillCategoryConfig[],
};

export const skillsConfig: SkillItem[] = [
  { id: "go", name: "Go", icon: "go", category: "language", order: 1, enabled: true },
  { id: "cplusplus", name: "C++", icon: "cplusplus", category: "language", order: 2, enabled: true },
  { id: "python", name: "Python", icon: "python", category: "language", order: 3, enabled: true },
  { id: "go-backend", name: "Go", icon: "go", category: "backend", order: 4, enabled: true },
  { id: "nodejs", name: "Node.js", icon: "nodejs", category: "backend", order: 5, enabled: true },
  { id: "fastapi", name: "FastAPI", icon: "fastapi", category: "backend", order: 6, enabled: true },
  { id: "websocket", name: "gRPC and WebSockets", icon: "websocket", category: "backend", order: 7, enabled: true },
  { id: "mongodb", name: "MongoDB", icon: "mongodb", category: "data", order: 8, enabled: true },
  { id: "postgresql", name: "PostgreSQL", icon: "postgresql", category: "data", order: 9, enabled: true },
  { id: "redis", name: "Redis", icon: "redis", category: "data", order: 10, enabled: true },
  { id: "kafka", name: "Apache Kafka", icon: "kafka", category: "data", order: 11, enabled: true },
  { id: "docker", name: "Docker", icon: "docker", category: "infrastructure", order: 12, enabled: true },
  { id: "kubernetes", name: "Kubernetes", icon: "kubernetes", category: "infrastructure", order: 13, enabled: true },
  { id: "githubactions", name: "GitHub Actions", icon: "githubactions", category: "infrastructure", order: 14, enabled: true },
];
