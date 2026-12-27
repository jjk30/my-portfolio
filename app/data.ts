import type { LogoName } from "./logos";

export const RESUME_PATH = "/Jishnu_Janardanan_Resume.pdf?v=2026-12";

const CERTIFICATE_PATH = "/build-fellowship-certificate.pdf";

export const GITHUB_URL = "https://github.com/jjk30";
export const LINKEDIN_URL = "https://www.linkedin.com/in/jishnu-janardanan/";
export const EMAIL = "jishnujanardanan2003@gmail.com";

/* ---------- Nav ---------- */

export type NavLink = { label: string; id: string };

export const navLinks: NavLink[] = [
  { label: "Home", id: "home" },
  { label: "Projects", id: "projects" },
  { label: "GitHub", id: "github" },
  { label: "About", id: "about" },
  { label: "Skills", id: "skills" },
  { label: "Experience", id: "experience" },
  { label: "Certifications", id: "certifications" },
  { label: "Contact", id: "contact" },
];

/* ---------- Tools, shown with their logo when they have one ---------- */

export type Tool = { name: string; logo?: LogoName };

const tool = (name: string, logo?: LogoName): Tool => ({ name, logo });

/* ---------- Featured projects ----------
   Each one has its own layer inside the 3D chip. The order here must match
   BOARDS in components/chip/scene.ts. */

export type ProjectLink = {
  label: string;
  href: string;
  /** button: the filled one. source: a link with the GitHub mark. text: a plain link. */
  kind: "button" | "source" | "text";
};

export type FeaturedProject = {
  title: string;
  desc: string[];
  tech: Tool[];
  links: ProjectLink[];
  /** The layer runs the small order book, so its text gets a line about it. */
  orderBook?: boolean;
};

export const featuredProjects: FeaturedProject[] = [
  {
    title: "Slice – AI & Cloud Cost Gateway",
    desc: [
      "Self-hosted LLM gateway that routes, caches, and caps AI spend across Anthropic, OpenAI, Gemini, and NVIDIA NIM behind one endpoint. A LangGraph router with a LoRA fine-tuned Qwen2.5-0.5B classifier (92% routing accuracy) cut a 50-prompt workload's cost 45%, with a RAGAS LLM-as-a-judge confirming 0.89 relevancy.",
      "NeMo Guardrails, fail-open Redis/Postgres paths, 989 tests, Terraform to arm64 EC2 with Prometheus/Grafana, and a 6-tool MCP server for Claude Code.",
    ],
    tech: [
      tool("Anthropic API", "anthropic"),
      tool("OpenAI API", "openai"),
      tool("Google Gemini API", "gemini"),
      tool("NVIDIA NIM", "nvidia"),
      tool("Python", "python"),
      tool("FastAPI", "fastapi"),
      tool("LangChain", "langchain"),
      tool("LangGraph", "langgraph"),
      tool("PostgreSQL", "postgresql"),
      tool("Redis", "redis"),
      tool("FAISS", "meta"),
      tool("Terraform", "terraform"),
      tool("Docker", "docker"),
      tool("Kubernetes", "kubernetes"),
      tool("AWS", "aws"),
      tool("MCP", "mcp"),
      tool("Prometheus", "prometheus"),
      tool("Grafana", "grafana"),
    ],
    links: [
      { label: "Visit Site", href: "https://sliceapp.dev/", kind: "button" },
      { label: "View GitHub", href: "https://github.com/jjk30/slice", kind: "source" },
    ],
  },
  {
    title: "Low-Latency Trading Exchange (C++)",
    desc: [
      "Low-latency trading exchange built from scratch in modern C++ (C++26, Bazel). Matching engine with price-time priority, a pre-allocated memory pool, a lock-free MPSC queue, and a live market data feed with a client-side book rebuilder.",
      "Verified with 113 tests; a live run streamed 111,842 messages to 4 clients that each rebuilt an 8,235-order book from the feed alone with zero drops.",
    ],
    tech: [
      tool("C++", "cplusplus"),
      tool("Bazel", "bazel"),
      tool("GoogleTest", "googletest"),
      tool("Multithreading", "threads"),
      tool("Lock-Free", "lockfree"),
    ],
    links: [
      { label: "View GitHub", href: "https://github.com/jjk30/cpp-trading-exchange", kind: "button" },
      { label: "Certificate", href: CERTIFICATE_PATH, kind: "text" },
    ],
    orderBook: true,
  },
  {
    title: "SneakersForLess",
    desc: [
      "Price comparison engine ranking sneaker quotes across 25+ retailers. Firebase-authenticated serverless backend with automated price alerts via EventBridge and SES.",
    ],
    tech: [
      tool("React", "react"),
      tool("AWS Lambda", "lambda"),
      tool("DynamoDB", "dynamodb"),
      tool("Firebase", "firebase"),
      tool("SES", "ses"),
      tool("EventBridge", "eventbridge"),
      tool("S3", "s3"),
      tool("CloudFront", "cloudfront"),
      tool("GitHub Actions", "githubactions"),
      tool("Docker", "docker"),
    ],
    links: [
      { label: "Visit Site", href: "https://www.sneakersforless.org", kind: "button" },
      { label: "View GitHub", href: "https://github.com/jjk30/sneakers-for-less", kind: "source" },
    ],
  },
  {
    title: "Old Is Gold",
    desc: [
      "Fitness platform for users 55+ with personalized workout plans, nutrition tracking, and sub-200ms dashboard loads via single-partition DynamoDB design. JWT auth with per-user rate limiting.",
    ],
    tech: [
      tool("JavaScript", "javascript"),
      tool("AWS Lambda", "lambda"),
      tool("DynamoDB", "dynamodb"),
      tool("YouTube API", "youtube"),
    ],
    links: [
      { label: "Visit Site", href: "https://oldisgold.fit", kind: "button" },
      { label: "View GitHub", href: "https://github.com/jjk30/old-is-gold", kind: "source" },
    ],
  },
];

/* ---------- Stats row ---------- */

export type Stat = { source: string; value: string; line: string };

export const stats: Stat[] = [
  {
    source: "Trading Exchange (C++)",
    value: "111,842",
    line: "messages streamed to 4 clients with zero drops",
  },
  { source: "Slice", value: "45%", line: "cost cut on a 50-prompt workload" },
  {
    source: "Changing The Present",
    value: "5 mo → 1 hr",
    line: "data lag, cut from 5 months to 1 hour (99.9%)",
  },
  { source: "Slice", value: "989", line: "tests" },
];

/* ---------- Other projects ---------- */

export type OtherProject = { title: string; desc: string; tech: Tool[]; source?: string };

export const otherProjects: OtherProject[] = [
  {
    title: "IoT Smart Device Hub",
    desc: "Spring Boot device management backend syncing state in real time across HTTP and MQTT using pub/sub and the observer pattern. 94% test coverage with 30+ JUnit tests.",
    tech: [tool("Java", "java"), tool("Spring Boot", "spring"), tool("MQTT", "mqtt"), tool("JUnit", "junit")],
  },
  {
    title: "Neural Network Inference Engine",
    desc: "C++ engine running MLP and CNN models end-to-end. 97.5% MNIST accuracy, 8% cache hit rate gain from NCHW/NHWC tensor layout optimization, parallelized with OpenMP.",
    tech: [tool("C++", "cplusplus"), tool("OpenMP"), tool("MNIST")],
  },
  {
    title: "ThinkFast Embedded Trivia Game",
    desc: "Raspberry Pi + Arduino trivia system over UART serial with sub-100ms LED feedback. Co-authored paper submitted to IEEE EIT 2026.",
    tech: [tool("Python", "python"), tool("Raspberry Pi", "raspberrypi"), tool("Arduino", "arduino")],
  },
  {
    title: "CTA Database System",
    desc: "Relational database with 6-8 entities, Python CRUD app with complex SQL queries, window functions, and OLAP analytics.",
    tech: [tool("Python", "python"), tool("SQL", "sql"), tool("MySQL", "mysql"), tool("PostgreSQL", "postgresql")],
  },
  {
    title: "32-bit Pipelined CPU",
    desc: "Custom RISC processor based on MIPS ISA with modular ALU and pipeline synchronization.",
    tech: [tool("VHDL"), tool("Verilog"), tool("Synopsys DC")],
  },
  {
    // TODO: edit desc and tech to match what you actually built
    title: "Chatbot using AWS Bedrock",
    desc: "Conversational chatbot built on AWS Bedrock foundation models, with a serverless Lambda backend.",
    tech: [tool("AWS Bedrock", "bedrock"), tool("Python", "python"), tool("Lambda", "lambda")],
    source: "https://github.com/jjk30/bedrock-chatbot",
  },
  {
    title: "EasyNN Matrix Operations",
    desc: "Matrix and tensor operations in C++ for the EasyNN framework with automated validation.",
    tech: [tool("C++", "cplusplus"), tool("Python", "python")],
  },
];

/* ---------- GitHub board ---------- */

export type Contributions = {
  /** First day on the board, a Sunday, as YYYY-MM-DD. */
  start: string;
  /** One digit for each day: 0 to 4, GitHub's own shades. */
  levels: string;
  /** The exact number for each day. The saved copy does not have it. */
  counts: number[] | null;
  total: number;
};

/** Saved on December 26, 2026. Shows until live data arrives, and stays if it can't be reached. */
export const savedContributions: Contributions = {
  start: "2025-12-21",
  levels:
    "00000000000000000000000000000000000001011311111000000001000000000000001000000000000010000000100101010001344110001001010000000010000221000100000000000200010000024021024104001111111000000101000000000100000000100231000000010002100000001000111113010111111111321210344110100100000000001000000000000000000100000000000000000000000100000000000000111000000000000000000010000011111",
  counts: null,
  total: 1137,
};

/* ---------- Skills ---------- */

export type SkillGroup = {
  title: string;
  /** Shown beside the title. */
  logo?: LogoName;
  skills: Tool[];
  /** One flowing row in place of the column grid. */
  inline?: boolean;
};

export const skillGroups: SkillGroup[] = [
  {
    title: "AI/ML & LLM",
    skills: [
      tool("LangChain", "langchain"),
      tool("LangGraph", "langgraph"),
      tool("LangSmith", "langsmith"),
      tool("NeMo Guardrails", "nvidia"),
      tool("Hugging Face", "huggingface"),
      tool("RAGAS", "ragas"),
      tool("FAISS", "meta"),
      tool("Model Context Protocol (MCP)", "mcp"),
      tool("Anthropic API", "anthropic"),
      tool("OpenAI API", "openai"),
      tool("Google Gemini API", "gemini"),
      tool("NVIDIA NIM", "nvidia"),
    ],
  },
  {
    title: "Languages",
    skills: [
      tool("Python", "python"),
      tool("Java", "java"),
      tool("JavaScript", "javascript"),
      tool("C++", "cplusplus"),
      tool("Dart", "dart"),
      tool("Bash", "bash"),
      tool("SQL", "sql"),
      tool("HTML5", "html5"),
      tool("CSS3", "css3"),
    ],
  },
  {
    title: "Frameworks & Libraries",
    skills: [
      tool("React", "react"),
      tool("Vite", "vite"),
      tool("FastAPI", "fastapi"),
      tool("Flutter", "flutter"),
      tool("Node.js", "nodejs"),
      tool("Spring Boot", "spring"),
      tool("JUnit", "junit"),
      tool("OpenMP", "circuit"),
      tool("Vue 3", "vue"),
      tool("pandas", "pandas"),
    ],
  },
  {
    title: "Databases",
    skills: [
      tool("PostgreSQL", "postgresql"),
      tool("MySQL", "mysql"),
      tool("DynamoDB", "dynamodb"),
      tool("Redis", "redis"),
      tool("Firebase", "firebase"),
    ],
  },
  {
    title: "Cloud & DevOps",
    skills: [
      tool("Docker", "docker"),
      tool("Git", "git"),
      tool("GitHub Actions", "githubactions"),
      tool("Bazel", "bazel"),
      tool("Linux/Ubuntu", "ubuntu"),
      tool("MQTT", "mqtt"),
      tool("Terraform", "terraform"),
      tool("Kubernetes", "kubernetes"),
      tool("Prometheus", "prometheus"),
      tool("Grafana", "grafana"),
      tool("GCP (YouTube API, Firebase Auth)", "googlecloud"),
    ],
  },
  {
    title: "AWS",
    logo: "aws",
    skills: [
      tool("Lambda", "lambda"),
      tool("EC2", "ec2"),
      tool("VPC", "vpc"),
      tool("ECR", "ecr"),
      tool("API Gateway", "apigateway"),
      tool("RDS", "rds"),
      tool("S3", "s3"),
      tool("CloudFront", "cloudfront"),
      tool("SES", "ses"),
      tool("EventBridge", "eventbridge"),
      tool("IAM", "iam"),
      tool("Secrets Manager", "secretsmanager"),
      tool("SSM", "ssm"),
      tool("Route 53", "route53"),
      tool("CloudFormation", "cloudformation"),
      tool("CloudShell", "cloudshell"),
      tool("CloudWatch", "cloudwatch"),
      tool("Cost Explorer", "costexplorer"),
      tool("Bedrock", "bedrock"),
    ],
  },
  {
    title: "Distributed Systems & System Design",
    skills: [
      tool("Caching Strategies"),
      tool("Message Queues (Pub/Sub)"),
      tool("Sharding & Replication"),
      tool("Load Balancing"),
      tool("Microservices"),
      tool("Rate Limiting"),
      tool("Idempotency"),
      tool("Fault Tolerance"),
      tool("Lock-Free Programming"),
      tool("Multithreading"),
    ],
  },
  {
    title: "EDA & VLSI Tools",
    skills: [
      tool("Synopsys Design Compiler", "circuit"),
      tool("Cadence SOC Encounter", "circuit"),
      tool("ModelSim", "circuit"),
      tool("VLSI CAD (RTL to GDSII)", "circuit"),
    ],
  },
  {
    title: "AI/ML & Performance",
    skills: [
      tool("Neural Network Design (MLP, CNN)"),
      tool("Tensor Optimization (NCHW/NHWC)"),
      tool("OpenMP Parallelization"),
      tool("Cache Optimization"),
    ],
  },
  {
    title: "AI-Assisted Development",
    inline: true,
    skills: [tool("Claude Code", "claude"), tool("AI-Native Workflows"), tool("Agentic Coding")],
  },
];

/* ---------- Experience ---------- */

export type Job = {
  role: string;
  company: string;
  location: string;
  dates: string;
  bullets: string[];
  tech: Tool[];
};

export const experience: Job[] = [
  {
    role: "Cloud Engineer (Project Manager)",
    company: "Changing The Present",
    location: "New York, NY (Remote)",
    dates: "June 2026 - Present",
    bullets: [
      "Audited a 23-table PostgreSQL database with Python (pandas) and pgAdmin, uncovering that 31% of applicants were silently dropped and 26% of tables were dead.",
      "Moved the Postgres superuser password out of plain-text config into AWS Secrets Manager and gave each service its own read-only role, with zero downtime during the cutover.",
      "Designed a BCNF schema and a re-runnable ETL sync (Python, AWS Lambda, EventBridge, VPC), cutting data lag from 5 months to 1 hour (99.9%).",
      "Led the team through written briefs and clear task delegation to ship a Google Sheets-to-Postgres ETL pipeline.",
    ],
    tech: [
      tool("Python", "python"),
      tool("pandas", "pandas"),
      tool("PostgreSQL", "postgresql"),
      tool("AWS Lambda", "lambda"),
      tool("EventBridge", "eventbridge"),
      tool("Secrets Manager", "secretsmanager"),
      tool("VPC", "vpc"),
    ],
  },
  {
    role: "Backend Developer Intern",
    company: "FoodCLUB",
    location: "London, United Kingdom (Remote)",
    dates: "Jan - May 2024",
    bullets: [
      "Held authentication and data APIs at 99% uptime by building and maintaining Node.js services on AWS EC2.",
      "Cut response latency 30% on the busiest endpoints by adding Redis caching.",
    ],
    tech: [tool("Node.js", "nodejs"), tool("AWS EC2", "ec2"), tool("Redis", "redis")],
  },
  {
    role: "Hardware Research",
    company: "IIT Motorsports (FSAE)",
    location: "Chicago, IL",
    dates: "Jan - May 2024",
    bullets: [
      "Researched hardware architecture for quad inverter in Formula SAE electric vehicle",
      "Contributed to power switch selection and component specifications",
    ],
    tech: [],
  },
];

/* ---------- Certifications ---------- */

export const featuredCertification = {
  title: "NVIDIA Certified Professional: Agentic AI",
  desc: "Professional certification validating the ability to architect, develop, deploy, and govern advanced agentic AI systems, spanning agent architecture, cognition and memory, multi-agent orchestration, evaluation and tuning, and deployment at scale on NVIDIA platforms.",
  link: "https://www.credly.com/badges/859ccdbe-2269-4036-8909-e3137afe1502/public_url",
  badgeAlt: "NVIDIA Certified Professional: Agentic AI badge",
};

export type Certification = {
  title: string;
  issuer: string;
  logo: LogoName;
  desc: string;
  link: string;
  linkText?: string;
};

export const certifications: Certification[] = [
  {
    title: "C++ Systems for Finance: Build a Trading Exchange from Scratch",
    issuer: "Open Avenues Foundation, The Build Fellowship, August 2026",
    logo: "cplusplus",
    desc: "8-week Build Project led by Yiwen Victor Song. Built a low-latency trading exchange from scratch in modern C++: price-time priority matching engine, pre-allocated memory pool, lock-free MPSC queue, and a live market data feed with client-side book rebuilding.",
    link: CERTIFICATE_PATH,
    linkText: "View Certificate",
  },
  {
    title: "Building RAG Agents with LLMs",
    issuer: "NVIDIA Deep Learning Institute",
    logo: "nvidia",
    desc: "Hands-on certification in retrieval-augmented generation: building LLM agents with vector stores, embedding-based retrieval, document ingestion pipelines, and multi-turn agent state management.",
    link: "https://learn.nvidia.com/certificates?id=oM6CidNTQTObshUARsioPg",
  },
  {
    title: "Building Agentic AI Applications with Large Language Models",
    issuer: "NVIDIA Deep Learning Institute",
    logo: "nvidia",
    desc: "Hands-on certification in agent architectures: structured outputs and function calling, retrieval and knowledge graphs, and multi-agent orchestration with LangGraph and NVIDIA NIM for long-horizon reasoning and real-time operation at scale.",
    link: "https://learn.nvidia.com/certificates?id=X-lO2ywER9eDObMk82OKVw",
  },
  {
    title: "Claude 101",
    issuer: "Anthropic Academy",
    logo: "anthropic",
    desc: "Foundational certification in AI-assisted workflows: prompt engineering and working effectively across Claude's feature set (Projects, Artifacts, Agent Skills, Connectors, Research).",
    link: "https://verify.skilljar.com/c/n6t9irspjyr3",
  },
  {
    title: "Claude Code 101",
    issuer: "Anthropic Academy",
    logo: "anthropic",
    desc: "Foundational certification in agentic coding with Claude Code: driving development from the terminal, delegating multi-step engineering tasks, and integrating AI-native workflows into a real codebase.",
    link: "https://verify.skilljar.com/c/7uyuyusufw5k",
  },
  {
    title: "Introduction to Model Context Protocol",
    issuer: "Anthropic Academy",
    logo: "anthropic",
    desc: "Certification in the Model Context Protocol (MCP): connecting LLMs to external tools and data sources through standardized servers, enabling agents to access live context and act across systems.",
    link: "https://verify.skilljar.com/c/5v7unsrt4hef",
  },
  {
    title: "AI Fluency: Framework & Foundations",
    issuer: "Anthropic Academy",
    logo: "anthropic",
    desc: "Framework for effective and responsible AI collaboration, covering task delegation, prompt engineering, critically evaluating AI outputs, and diligent, ethical use across the 4D model.",
    link: "https://verify.skilljar.com/c/nockqxzrfhy4",
  },
];
