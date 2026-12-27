import type { Project } from "@/config/types";

export const projectsSectionConfig = {
  title: "Projects",
  liveButtonLabel: "View repository",
  liveTooltip: "Open repository",
};

export const projectsConfig: Project[] = [
  {
    id: "spec-gate",
    title: "SpecGate - Spec-Driven API & Policy Gateway (Coming Soon)",
    description:
      "Currently building a lightweight spec-driven API gateway and contract enforcement layer that validates schemas, rate limits, and routing policies at the edge before traffic reaches backend services.",
    content:
      "## Status\nCurrently in active development — coming soon.\n\n## Vision\nSpecGate enforces OpenAPI/schema contracts, authentication, and traffic policies directly at the gateway layer so invalid or abusive traffic is rejected before hitting downstream microservices.\n\n## Planned Stack\nBuilt with Go, Kubernetes, Docker, and AWS with low-overhead request validation and real-time observability.",
    image: "/agentpay.webp",
    imageAlt: "SpecGate API and policy gateway preview",
    tags: ["Go", "Kubernetes", "Docker", "AWS", "API Gateway"],
    year: 2026,
    status: "building",
    category: "Backend & Infrastructure",
    order: 0,
    enabled: true,
  },
  {
    id: "quant-trade",
    title: "QuantTrade - Polyglot HFT Simulation Platform",
    description:
      "An event-driven high-frequency trading simulation platform with a C++20 exchange engine, Go ingestion gateway, Python ML pipeline, and real-time Next.js dashboard.",
    content:
      "## Problem\nHigh-frequency trading simulations require deterministic, low-latency execution while still providing observable data and model-driven analysis.\n\n## Solution\nQuantTrade uses a C++ risk and matching engine, Go ingestion services with lock-free buffering, a Python ML inference pipeline, and a real-time web dashboard. The platform is deployed as a four-tier Kubernetes architecture with automated rollout checks.\n\n## Outcome\nThe risk engine achieved 102 ns P99 latency and 410 ns P99.9 latency across one million iterations. The matching engine executed 5,000 matches at a 300 ns average.",
    image: "/agentpay.webp",
    imageAlt: "QuantTrade high-frequency trading simulation platform",
    githubUrl: "https://github.com/ansh0014/Quant_Trade",
    tags: ["C++", "Go", "Python", "Kubernetes", "Next.js"],
    metrics: [
      { icon: "chart", label: "102 ns P99 risk-engine latency" },
      { icon: "users", label: "5,000 matches at 300 ns average" },
    ],
    year: 2026,
    status: "shipped",
    category: "Distributed Systems",
    order: 1,
    enabled: true,
  },
  {
    id: "blaze-guard",
    title: "Blaze-Guard - AI Wildfire Detection Platform",
    description:
      "An AI-driven wildfire detection, prediction, logistics, and citizen alerting platform built around a five-agent microservice architecture.",
    content:
      "## Problem\nEmergency wildfire response depends on rapidly combining detection signals, risk predictions, logistics decisions, and public alerts.\n\n## Solution\nBlaze-Guard orchestrates Detection, Prediction, Logistics, Alert, and Self-Evolving agents through gRPC. Kafka carries event streams, Oracle AI Database provides vector memory, and Dockerized services use PostGIS and Mapbox for geospatial dispatch.\n\n## Outcome\nThe system supports near-real-time response and reduced emergency coordination latency by 40%, with sub-100 ms cross-agent decision propagation.",
    image: "/zkavach.webp",
    imageAlt: "Blaze-Guard wildfire detection and response platform",
    githubUrl: "https://github.com/ansh0014/Blaze-Guard",
    tags: ["Go", "Python", "Kafka", "gRPC", "Docker", "PostGIS"],
    metrics: [
      { icon: "chart", label: "Sub-100 ms agent decision propagation" },
      { icon: "users", label: "5 specialized response agents" },
    ],
    year: 2026,
    status: "shipped",
    category: "AI and Distributed Systems",
    order: 2,
    enabled: true,
  },
  {
    id: "mini-redis",
    title: "MiniRedis - Multi-Tenant Redis-as-a-Service",
    description:
      "A tenant-aware Redis platform with a custom in-memory runtime, web dashboard, CLI, authentication, monitoring, and containerized microservices.",
    content:
      "## Problem\nMulti-tenant in-memory platforms need reliable tenant isolation, fast provisioning, secure routing, and observable operations.\n\n## Solution\nMiniRedis separates the control plane and data plane across an API gateway, tenant backend, node manager, monitoring service, PostgreSQL, and Redis-like runtime. Docker and NGINX provide containerized deployment, routing, and load balancing.\n\n## Outcome\nThe platform sustains 5,000 to 10,000 operations per second per node, provisions more than 100 isolated instances, and supports more than 50,000 concurrent users. Its CI/CD pipeline cut deployment time by 60%.",
    image: "/starswap.webp",
    imageAlt: "MiniRedis multi-tenant Redis platform",
    githubUrl: "https://github.com/ansh0014/MiniRedis",
    tags: ["C++", "Go", "Python", "Docker", "Kubernetes", "PostgreSQL"],
    metrics: [
      { icon: "chart", label: "5,000-10,000 operations/sec per node" },
      { icon: "users", label: "50,000+ concurrent users supported" },
    ],
    year: 2026,
    status: "shipped",
    category: "Cloud Infrastructure",
    order: 3,
    enabled: true,
  },
];
