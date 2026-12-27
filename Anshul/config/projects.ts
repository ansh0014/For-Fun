import type { Project } from "@/config/types";

export const projectsSectionConfig = {
  title: "Projects",
  liveButtonLabel: "View repository",
  liveTooltip: "Open repository",
};

export const projectsConfig: Project[] = [
  {
    id: "spec-gate",
    title:
      "SpecGate — Engineering Governance & Deterministic Verification Sidecar for AI Coding Agents",
    description:
      "Sits alongside AI coding agents via a zero-dependency Go CLI + stdio MCP server and distributed Go/Python control plane to compile repo specs into verifiable Context Contracts, recall lessons via hybrid memory, and deterministically gate diffs with AST + guardrail checks.",
    content:
      "## Problem\nAI coding agents generate code fast, but drift from architecture specs, repeat past bugs, and treat rules as suggestions.\n\n## Solution\nSpecGate sits alongside existing agents (via a zero-dependency Go CLI + stdio MCP server and a distributed Go/Python control plane) to compile repo specs into verifiable Context Contracts, recall past engineering lessons via hybrid memory, and deterministically gate diffs using AST + guardrail checks with bounded worker pools and offline SQLite/FTS5 support.\n\n## Stack\nGo 1.27 · Python · gRPC / Protobuf · PostgreSQL + pgvector · SQLite (WAL + FTS5) · Apache Kafka · Debezium CDC · OpenTelemetry · MCP\n\n## Status\nCurrently in active development — coming soon.",
    image: "/agentpay.webp",
    imageAlt: "SpecGate engineering governance and deterministic verification sidecar",
    tags: [
      "Go 1.27",
      "Python",
      "gRPC / Protobuf",
      "PostgreSQL + pgvector",
      "SQLite (WAL + FTS5)",
      "Apache Kafka",
      "Debezium CDC",
      "OpenTelemetry",
      "MCP",
    ],
    year: 2026,
    status: "building",
    category: "AI Infrastructure & Distributed Systems",
    order: 0,
    enabled: true,
  },
  {
    id: "quant-trade",
    title: "QuantTrade — Polyglot HFT Simulation Platform",
    description:
      "Event-driven HFT simulation platform with a C++20 risk engine achieving P99 102 ns, P99.9 410 ns (mean 65 ns across 1M iterations), an order matching engine executing 5,000 matches at 250 ns min / 300 ns avg (LOB add 456 ns, cancel 319 ns, sub-9 ns order construction over a 131,072-slot lock-free SPSC ring buffer), deployed on a 4-tier Kubernetes cluster.",
    content:
      "## Problem\nHigh-frequency trading simulations require deterministic, low-latency execution while still providing observable data and model-driven analysis.\n\n## Solution\nQuantTrade uses a C++ risk and matching engine with TSC-based measurement and core pinning, Go ingestion services over a lock-free SPSC ring buffer of 131,072 slots, a Python ML inference pipeline with atomic hot-reload, and a real-time web dashboard deployed as a 4-tier Minikube Kubernetes cluster with CronJob-scheduled simulations and automated rollout checks.\n\n## Outcome\nThe C++ risk engine achieved P99 102 ns, P99.9 410 ns, and mean 65 ns across 1M iterations. The order matching engine executed 5,000 matches at 250 ns min / 300 ns avg, LOB add at 456 ns, cancel at 319 ns, and order construction at sub-9 ns.",
    image: "/agentpay.webp",
    imageAlt: "QuantTrade high-frequency trading simulation platform",
    githubUrl: "https://github.com/ansh0014/Quant_Trade",
    tags: ["C++", "Go", "Python", "Kubernetes", "CronJob", "Next.js"],
    metrics: [
      { icon: "chart", label: "P99 102 ns · P99.9 410 ns · mean 65 ns (1M runs)" },
      { icon: "users", label: "5,000 matches @ 250 ns min / 300 ns avg · sub-9 ns build" },
    ],
    year: 2026,
    status: "shipped",
    category: "Distributed Systems",
    order: 1,
    enabled: true,
  },
  {
    id: "blaze-guard",
    title: "Blaze-Guard — AI Wildfire Detection Platform",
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
    title: "MiniRedis — Multi-Tenant Redis-as-a-Service",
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
