import { motion, AnimatePresence } from "framer-motion";
import AnimatedSection from "@/components/common/AnimatedSection";
import SectionHeader from "@/components/common/SectionHeader";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import {
  LayoutGrid,
  RefreshCw,
  Layers,
  Cpu,
  Award,
  ChevronDown,
  ChevronUp,
  Search,
} from "lucide-react";

const svgToDataUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

const CUSTOM_ICON_SVGS: Record<string, string> = {
  sqlserver: svgToDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <ellipse cx="32" cy="14" rx="20" ry="7.5" fill="#EF4444"/>
      <path d="M12 14v12c0 4.14 8.95 7.5 20 7.5s20-3.36 20-7.5V14c0 4.14-8.95 7.5-20 7.5S12 18.14 12 14Z" fill="#DC2626"/>
      <path d="M12 26v12c0 4.14 8.95 7.5 20 7.5s20-3.36 20-7.5V26c0 4.14-8.95 7.5-20 7.5S12 30.14 12 26Z" fill="#B91C1C"/>
      <path d="M12 38v11c0 4.14 8.95 7.5 20 7.5s20-3.36 20-7.5V38c0 4.14-8.95 7.5-20 7.5S12 42.14 12 38Z" fill="#991B1B"/>
      <rect x="17" y="27" width="30" height="14" rx="4" fill="#FFFFFF" fill-opacity="0.95"/>
      <text x="32" y="37" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="10" fill="#B91C1C">SQL</text>
    </svg>`
  ),
  ssms: svgToDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <ellipse cx="27" cy="13" rx="17" ry="6.5" fill="#FBBF24"/>
      <path d="M10 13v11c0 3.59 7.61 6.5 17 6.5s17-2.91 17-6.5V13c0 3.59-7.61 6.5-17 6.5S10 16.59 10 13Z" fill="#F59E0B"/>
      <path d="M10 24v11c0 3.59 7.61 6.5 17 6.5s17-2.91 17-6.5V24c0 3.59-7.61 6.5-17 6.5S10 27.59 10 24Z" fill="#D97706"/>
      <path d="M10 35v11c0 3.59 7.61 6.5 17 6.5s17-2.91 17-6.5V35c0 3.59-7.61 6.5-17 6.5S10 38.59 10 35Z" fill="#B45309"/>
      <circle cx="45" cy="44" r="14" fill="#0284C7" stroke="#FFFFFF" stroke-width="2.5"/>
      <path d="M45 35.5l1.6 2.7 3.1-.5.6 3 2.7 1.5-1.4 2.8 1.4 2.8-2.7 1.5-.6 3-3.1-.5-1.6 2.7-1.6-2.7-3.1.5-.6-3-2.7-1.5 1.4-2.8-1.4-2.8 2.7-1.5.6-3 3.1.5 1.6-2.7Z" fill="#FFFFFF"/>
      <circle cx="45" cy="45" r="3.6" fill="#0284C7"/>
    </svg>`
  ),
  dbx: svgToDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <defs>
        <linearGradient id="dbxBg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop stop-color="#2563EB"/>
          <stop offset="1" stop-color="#4F46E5"/>
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="52" height="52" rx="14" fill="url(#dbxBg)"/>
      <ellipse cx="32" cy="19" rx="14" ry="4.5" fill="#93C5FD"/>
      <path d="M18 19v7c0 2.49 6.27 4.5 14 4.5s14-2.01 14-4.5v-7c0 2.49-6.27 4.5-14 4.5S18 21.49 18 19Z" fill="#DBEAFE"/>
      <rect x="13" y="34" width="38" height="16" rx="5" fill="#0F172A" fill-opacity="0.88"/>
      <text x="32" y="45.5" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="11.5" letter-spacing="0.8" fill="#38BDF8">DBX</text>
    </svg>`
  ),
  pgadmin: svgToDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <rect x="6" y="6" width="52" height="52" rx="14" fill="#336791"/>
      <ellipse cx="30" cy="19" rx="13" ry="4.5" fill="#BAE6FD"/>
      <path d="M17 19v8c0 2.49 5.82 4.5 13 4.5s13-2.01 13-4.5v-8c0 2.49-5.82 4.5-13 4.5S17 21.49 17 19Z" fill="#E0F2FE"/>
      <path d="M17 27v8c0 2.49 5.82 4.5 13 4.5s13-2.01 13-4.5v-8c0 2.49-5.82 4.5-13 4.5S17 29.49 17 27Z" fill="#7DD3FC"/>
      <rect x="28" y="35" width="24" height="17" rx="5" fill="#0F172A"/>
      <path d="M33 40l4 3.5-4 3.5M40 47h6" stroke="#38BDF8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`
  ),
  restapi: svgToDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <rect x="6" y="6" width="52" height="52" rx="14" fill="#0284C7"/>
      <path d="M22 20c-3 0-4.5 1.5-4.5 4.5v4c0 2-1.2 3.5-3.5 3.5 2.3 0 3.5 1.5 3.5 3.5v4c0 3 1.5 4.5 4.5 4.5M42 20c3 0 4.5 1.5 4.5 4.5v4c0 2 1.2 3.5 3.5 3.5-2.3 0-3.5 1.5-3.5 3.5v4c0 3-1.5 4.5-4.5 4.5" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M26 28h12m0 0-3.5-3.5M38 28l-3.5 3.5M38 37H26m0 0 3.5-3.5M26 37l3.5 3.5" stroke="#BAE6FD" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`
  ),
  llmrag: svgToDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <defs>
        <linearGradient id="aiBg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop stop-color="#7C3AED"/>
          <stop offset="1" stop-color="#EC4899"/>
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="52" height="52" rx="14" fill="url(#aiBg)"/>
      <path d="M32 14l3.8 10.2L46 28l-10.2 3.8L32 42l-3.8-10.2L18 28l10.2-3.8L32 14Z" fill="#FFFFFF"/>
      <circle cx="46" cy="44" r="3" fill="#FDE68A"/>
      <circle cx="19" cy="45" r="2.5" fill="#DDD6FE"/>
    </svg>`
  ),
  jwt: svgToDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <path d="M32 7l20 7.5v15c0 13.4-8.5 24.4-20 28.5C20.5 53.9 12 42.9 12 29.5v-15L32 7Z" fill="#0F172A"/>
      <path d="M32 12l15 5.6v11.9c0 10.2-6.3 18.8-15 22.3-8.7-3.5-15-12.1-15-22.3V17.6L32 12Z" fill="#1E293B"/>
      <rect x="24" y="29" width="16" height="13" rx="3.5" fill="#10B981"/>
      <path d="M27 29v-3.5a5 5 0 0 1 10 0V29" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/>
      <circle cx="32" cy="35.5" r="2" fill="#0F172A"/>
    </svg>`
  ),
  recharts: svgToDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <rect x="6" y="6" width="52" height="52" rx="14" fill="#F0F9FF" stroke="#BAE6FD" stroke-width="2"/>
      <rect x="15" y="34" width="7" height="15" rx="2.5" fill="#38BDF8"/>
      <rect x="28.5" y="26" width="7" height="23" rx="2.5" fill="#0284C7"/>
      <rect x="42" y="19" width="7" height="30" rx="2.5" fill="#10B981"/>
      <path d="M16 27l13-7 16-5" stroke="#0F172A" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="16" cy="27" r="2.8" fill="#0F172A"/>
      <circle cx="29" cy="20" r="2.8" fill="#0F172A"/>
      <circle cx="45" cy="15" r="2.8" fill="#10B981"/>
    </svg>`
  ),
  tsql: svgToDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
      <rect x="6" y="6" width="52" height="52" rx="14" fill="#0D9488"/>
      <ellipse cx="32" cy="18" rx="15" ry="5" fill="#99F6E4"/>
      <path d="M17 18v8c0 2.76 6.72 5 15 5s15-2.24 15-5v-8c0 2.76-6.72 5-15 5s-15-2.24-15-5Z" fill="#CCFBF1"/>
      <rect x="14" y="33" width="36" height="16" rx="5" fill="#134E4A"/>
      <text x="32" y="44.5" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="11" letter-spacing="0.6" fill="#5EEAD4">T-SQL</text>
    </svg>`
  ),
};

const getIconUrl = (slug: string, hex: string) => {
  if (CUSTOM_ICON_SVGS[slug]) return CUSTOM_ICON_SVGS[slug];
  if (slug === "css3") return "/css3.webp";
  if (slug === "java") return "/java.webp";
  if (slug === "visualstudiocode") return "/vs-code.webp";
  if (slug === "microsoftazure") return "/azure.svg";
  if (slug === "groq") return "/groq.svg";
  return `https://cdn.simpleicons.org/${slug}/${hex.toLowerCase()}`;
};

interface TechItem {
  name: string;
  slug: string;
  hex: string;
  level: string;
  desc: string;
  tag?: string;
}

const programmingIcons: TechItem[] = [
  // Top-12 All-Tab Highlights (Balanced Frontend, Backend & Database)
  { name: "React", slug: "react", hex: "61dafb", level: "95%", desc: "Component architecture, hooks & SPA", tag: "Frontend" },
  { name: "TypeScript", slug: "typescript", hex: "3178c6", level: "90%", desc: "Type-safe scalable web applications", tag: "Frontend" },
  { name: "Next.js", slug: "nextdotjs", hex: "000000", level: "85%", desc: "SSR, routing & full-stack React apps", tag: "Frontend" },
  { name: "Tailwind CSS", slug: "tailwindcss", hex: "06b6d4", level: "95%", desc: "Utility-first responsive UI systems", tag: "Frontend" },
  { name: "Laravel", slug: "laravel", hex: "ff2d20", level: "90%", desc: "Enterprise MVC, Eloquent ORM & Blade", tag: "Backend" },
  { name: "PHP", slug: "php", hex: "777bb4", level: "88%", desc: "OOP server scripting & business logic", tag: "Backend" },
  { name: "Node.js", slug: "nodedotjs", hex: "339933", level: "88%", desc: "Asynchronous JavaScript server runtime", tag: "Backend" },
  { name: "RESTful API", slug: "restapi", hex: "0284c7", level: "92%", desc: "JSON endpoints, webhooks & integration", tag: "Backend" },
  { name: "SQL Server", slug: "sqlserver", hex: "cc2927", level: "88%", desc: "Enterprise RDBMS, T-SQL & stored procs", tag: "Database" },
  { name: "PostgreSQL", slug: "postgresql", hex: "4169e1", level: "88%", desc: "Relational schemas, indexing & RPCs", tag: "Database" },
  { name: "Supabase", slug: "supabase", hex: "3ecf8e", level: "90%", desc: "Postgres BaaS, Auth, RLS & Realtime", tag: "Database" },
  { name: "MySQL", slug: "mysql", hex: "00618a", level: "88%", desc: "Relational database modeling & queries", tag: "Database" },

  // Extended Frontend Ecosystem
  { name: "Vue.js", slug: "vuedotjs", hex: "4fc08d", level: "80%", desc: "Progressive reactive web UI framework", tag: "Frontend" },
  { name: "JavaScript", slug: "javascript", hex: "f7df1e", level: "90%", desc: "ES6+ logic, async DOM & Web APIs", tag: "Frontend" },
  { name: "HTML5", slug: "html5", hex: "e34f26", level: "95%", desc: "Semantic markup, accessibility & SEO", tag: "Frontend" },
  { name: "CSS3", slug: "css3", hex: "1572b6", level: "90%", desc: "Flexbox, Grid & GPU animations", tag: "Frontend" },
  { name: "Vite", slug: "vite", hex: "646cff", level: "90%", desc: "Fast HMR bundler & code splitting", tag: "Frontend" },
  { name: "Framer Motion", slug: "framer", hex: "0055ff", level: "90%", desc: "Fluid UI animations & gesture physics", tag: "Frontend" },
  { name: "TanStack Query", slug: "reactquery", hex: "ff4154", level: "85%", desc: "Async server state & SWR caching", tag: "Frontend" },
  { name: "shadcn/ui & Radix", slug: "shadcnui", hex: "111827", level: "90%", desc: "Accessible headless UI components", tag: "Frontend" },
  { name: "PWA & Workbox", slug: "pwa", hex: "5a0fc8", level: "88%", desc: "Installable offline-first web apps", tag: "Frontend" },
  { name: "Recharts", slug: "recharts", hex: "0284c7", level: "88%", desc: "Interactive analytics & financial charts", tag: "Frontend" },
  { name: "Vitest", slug: "vitest", hex: "6e9f18", level: "80%", desc: "Fast unit testing for TS & React", tag: "Frontend" },
  { name: "Bootstrap", slug: "bootstrap", hex: "7952b3", level: "85%", desc: "Responsive grid & UI utility toolkit", tag: "Frontend" },

  // Extended Backend & AI Architecture
  { name: "Express.js", slug: "express", hex: "000000", level: "85%", desc: "Minimalist Node.js REST middleware", tag: "Backend" },
  { name: "NestJS", slug: "nestjs", hex: "ea2845", level: "80%", desc: "Modular TypeScript server architecture", tag: "Backend" },
  { name: "Cloudflare Workers", slug: "cloudflareworkers", hex: "f38020", level: "85%", desc: "Serverless Edge APIs & Pages Functions", tag: "Backend" },
  { name: "LLM & RAG", slug: "llmrag", hex: "7c3aed", level: "85%", desc: "Groq/OpenAI APIs, prompts & retrieval", tag: "Backend" },
  { name: "JWT & RBAC Auth", slug: "jwt", hex: "10b981", level: "88%", desc: "Token security, sessions & role guards", tag: "Backend" },

  // Extended Databases
  { name: "MongoDB", slug: "mongodb", hex: "47a248", level: "80%", desc: "Document-oriented NoSQL data storage", tag: "Database" },
  { name: "SQLite", slug: "sqlite", hex: "003b57", level: "82%", desc: "Lightweight embedded SQL database", tag: "Database" },

  // Mobile & IoT
  { name: "Flutter", slug: "flutter", hex: "02569b", level: "80%", desc: "Cross-platform mobile app development", tag: "Mobile & IoT" },
  { name: "Arduino", slug: "arduino", hex: "00878f", level: "80%", desc: "Embedded sensors, robotics & IoT", tag: "Mobile & IoT" },

  // Core Programming & Query Languages
  { name: "SQL / T-SQL", slug: "tsql", hex: "0d9488", level: "90%", desc: "Complex joins, views, CTEs & tuning", tag: "Languages" },
  { name: "Go", slug: "go", hex: "00add8", level: "75%", desc: "Fast concurrent backend services", tag: "Languages" },
  { name: "Dart", slug: "dart", hex: "0175c2", level: "75%", desc: "Strongly typed language for Flutter", tag: "Languages" },
  { name: "Python", slug: "python", hex: "3776ab", level: "78%", desc: "AI/ML scripting, data & Computer Vision", tag: "Languages" },
  { name: "Java", slug: "java", hex: "f8981d", level: "72%", desc: "Object-oriented desktop & GUI systems", tag: "Languages" },
  { name: "C++", slug: "cplusplus", hex: "0052cc", level: "72%", desc: "IoT microcontrollers & data structures", tag: "Languages" },
];

const toolIcons: TechItem[] = [
  // Top-12 All-Tab Highlights (Database Clients, API, IDE, Cloud & PM)
  { name: "SQL Server Management Studio", slug: "ssms", hex: "d97706", level: "90%", desc: "SQL Server admin, T-SQL & query plans", tag: "Database & API" },
  { name: "DBX", slug: "dbx", hex: "2563eb", level: "88%", desc: "Multi-database SQL client & ER studio", tag: "Database & API" },
  { name: "DBeaver", slug: "dbeaver", hex: "382923", level: "85%", desc: "Universal RDBMS client & schema viewer", tag: "Database & API" },
  { name: "Postman", slug: "postman", hex: "ff6c37", level: "90%", desc: "REST API testing, collections & debug", tag: "Database & API" },
  { name: "VS Code", slug: "visualstudiocode", hex: "007acc", level: "95%", desc: "Primary IDE, extensions & Git workflow", tag: "Tools & IDE" },
  { name: "Figma", slug: "figma", hex: "f24e1e", level: "85%", desc: "UI/UX design systems & prototyping", tag: "Tools & IDE" },
  { name: "GitHub", slug: "github", hex: "181717", level: "92%", desc: "Git repositories, PR reviews & Actions", tag: "DevOps & Cloud" },
  { name: "Git", slug: "git", hex: "f05032", level: "92%", desc: "Branching, merging & release control", tag: "DevOps & Cloud" },
  { name: "Cloudflare", slug: "cloudflare", hex: "f38020", level: "88%", desc: "Edge Pages, Workers, DNS & CDN", tag: "DevOps & Cloud" },
  { name: "Vercel", slug: "vercel", hex: "000000", level: "90%", desc: "Frontend cloud deployment & previews", tag: "DevOps & Cloud" },
  { name: "Jira", slug: "jira", hex: "0052cc", level: "90%", desc: "Agile Scrum sprints & ticket management", tag: "Management" },
  { name: "Notion", slug: "notion", hex: "000000", level: "95%", desc: "PRD specs, roadmaps & team wikis", tag: "Management" },

  // Extended Database, Dev, Cloud, AI & Management Tools
  { name: "pgAdmin", slug: "pgadmin", hex: "336791", level: "85%", desc: "PostgreSQL administration & query tool", tag: "Database & API" },
  { name: "phpMyAdmin", slug: "phpmyadmin", hex: "6c78af", level: "88%", desc: "Web-based MySQL & MariaDB management", tag: "Database & API" },
  { name: "Laragon", slug: "laragon", hex: "0e83cd", level: "90%", desc: "Local PHP, Laravel & database dev stack", tag: "Tools & IDE" },
  { name: "XAMPP", slug: "xampp", hex: "fb7a24", level: "85%", desc: "Local Apache server & MariaDB stack", tag: "Tools & IDE" },
  { name: "Composer", slug: "composer", hex: "885630", level: "88%", desc: "PHP & Laravel dependency manager", tag: "Tools & IDE" },
  { name: "npm", slug: "npm", hex: "cb3837", level: "92%", desc: "Node.js packages & build script CLI", tag: "Tools & IDE" },
  { name: "n8n", slug: "n8n", hex: "ea4b71", level: "80%", desc: "Workflow automation & AI pipelines", tag: "AI & Automation" },
  { name: "Groq AI", slug: "groq", hex: "f55036", level: "85%", desc: "Ultra-fast LLM & Vision OCR APIs", tag: "AI & Automation" },
  { name: "Ollama", slug: "ollama", hex: "000000", level: "80%", desc: "On-premise local LLM model execution", tag: "AI & Automation" },
  { name: "Google Colab", slug: "googlecolab", hex: "f9ab00", level: "78%", desc: "Cloud Python & AI training notebooks", tag: "Tools & IDE" },
  { name: "Microsoft Azure", slug: "microsoftazure", hex: "0089d6", level: "80%", desc: "App Services & Azure SQL cloud hosting", tag: "DevOps & Cloud" },
  { name: "Docker", slug: "docker", hex: "2496ed", level: "72%", desc: "Containerized app & service runtime", tag: "DevOps & Cloud" },
  { name: "Google Analytics", slug: "googleanalytics", hex: "e37400", level: "80%", desc: "GA4 traffic & visitor telemetry", tag: "Management" },
  { name: "Trello", slug: "trello", hex: "0052cc", level: "90%", desc: "Visual Kanban task board tracking", tag: "Management" },
];

const softSkillsData = [
  { icon: "🎯", name: "Project & Stakeholder Management", desc: "Leading sprints, managing expectations, and defining scope metrics." },
  { icon: "⚠️", name: "Risk Management", desc: "Identifying bottlenecks, scheduling slack, and mitigation planning." },
  { icon: "📊", name: "Strategic Planning", desc: "Aligning software roadmaps with business goals and KPI tracking." },
  { icon: "👥", name: "Leadership", desc: "Mentoring engineers, fostering delegation, and encouraging collaboration." },
  { icon: "🔗", name: "Cross-functional Team Collaboration", desc: "Bridging UI/UX designers, developers, and analysts." },
  { icon: "💬", name: "Communication", desc: "Active listening, clear standups, and documentation excellence." },
  { icon: "🧠", name: "Problem-solving", desc: "Diagnosing complex bugs, optimizing performance, and architecting scalable solutions." },
  { icon: "💡", name: "Innovation & Prototyping", desc: "Rapidly building MVPs, experimenting with new technologies, and driving feature development." },
  { icon: "🛡️", name: "Security", desc: "Implementing robust authentication, data protection, and secure coding practices." },
];

const MarqueeItem = ({ item }: { item: TechItem }) => (
  <div
    title={item.name}
    className="studio-bento-card studio-bento-card-hover flex flex-col items-center justify-center gap-1.5 sm:gap-2.5 mx-1.5 sm:mx-2.5 px-2.5 py-2 sm:px-4 sm:py-3.5 w-[94px] h-[94px] sm:w-32 sm:h-30 flex-shrink-0 cursor-pointer group"
  >
    <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-[12px] sm:rounded-[15px] bg-secondary border border-border flex items-center justify-center p-1.5 sm:p-2 shrink-0">
      <img
        src={getIconUrl(item.slug, item.hex || "000000")}
        alt={item.name}
        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-110"
        loading="lazy"
        onError={(e) => {
          const img = e.currentTarget;
          img.style.display = "none";
          const parent = img.parentElement;
          if (parent && !parent.querySelector(".fallback-icon")) {
            const fallback = document.createElement("div");
            fallback.className =
              "fallback-icon w-full h-full flex items-center justify-center text-[10px] font-bold text-muted-foreground";
            fallback.innerText = item.name.substring(0, 2).toUpperCase();
            parent.insertBefore(fallback, img);
          }
        }}
      />
    </div>
    <span className="text-[9.5px] sm:text-[10.5px] font-bold text-foreground text-center leading-tight line-clamp-2 w-full">
      {item.name}
    </span>
  </div>
);

const MarqueeSection = ({
  title,
  items,
  direction = "left",
  speed = "28s",
}: {
  title: string;
  items: TechItem[];
  direction?: "left" | "right";
  speed?: string;
}) => {
  const list = [...items, ...items];
  return (
    <div className="studio-bento-card p-3.5 sm:p-6 space-y-3 sm:space-y-5">
      <div className="flex items-center gap-2 px-1">
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--p-accent)" }} />
        <h3 className="font-heading font-extrabold text-foreground text-[11px] sm:text-xs uppercase tracking-wider m-0">
          {title}
        </h3>
      </div>
      <div className="marquee-track-container marquee-wrapper py-1 sm:py-2">
        <div
          className="marquee-track px-2"
          style={{
            animation: `marquee-scroll ${speed} linear infinite`,
            animationDirection: direction === "right" ? "reverse" : "normal",
          }}
        >
          {list.map((item, i) => (
            <MarqueeItem key={`${item.slug}-${i}`} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
};

const TechCard = ({ item, idx }: { item: TechItem; idx: number }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: idx * 0.02, duration: 0.32 }}
      className="group studio-bento-card studio-bento-card-hover flex flex-col justify-between gap-2 sm:gap-3 p-2.5 sm:p-4 cursor-pointer h-full"
    >
      <div className="space-y-1.5 sm:space-y-2.5">
        <div className="flex items-start gap-2 sm:gap-2.5">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-[10px] sm:rounded-[14px] bg-secondary border border-border flex items-center justify-center p-1.5 sm:p-2 flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
            <img
              src={getIconUrl(item.slug, item.hex)}
              alt={item.name}
              className="w-full h-full object-contain"
              loading="lazy"
              onError={(e) => {
                const img = e.currentTarget;
                img.style.display = "none";
                const parent = img.parentElement;
                if (parent && !parent.querySelector(".fallback-icon")) {
                  const fallback = document.createElement("div");
                  fallback.className =
                    "fallback-icon w-full h-full flex items-center justify-center text-[10px] sm:text-xs font-bold text-muted-foreground";
                  fallback.innerText = item.name.substring(0, 2).toUpperCase();
                  parent.appendChild(fallback);
                }
              }}
            />
          </div>

          <div className="min-w-0 flex-1">
            <h4
              title={item.name}
              className="font-heading font-bold text-foreground text-[11.5px] sm:text-[13px] leading-tight line-clamp-2 m-0"
            >
              {item.name}
            </h4>
            <div className="flex items-center gap-1.5 mt-1 min-w-0">
              <span className="text-[10px] sm:text-[11px] font-bold font-mono text-muted-foreground shrink-0">
                {item.level}
              </span>
              {item.tag && (
                <span className="inline-block text-[9.5px] sm:text-[10px] font-semibold px-1.5 sm:px-2 py-0.5 rounded-full bg-secondary border border-border text-muted-foreground truncate">
                  {item.tag}
                </span>
              )}
            </div>
          </div>
        </div>

        <p className="text-[10.5px] sm:text-xs text-muted-foreground leading-snug sm:leading-relaxed line-clamp-2 m-0">
          {item.desc}
        </p>
      </div>

      {/* Finexy Diagonal Hatched Progress Bar */}
      <div className="w-full h-1.5 sm:h-2 studio-hatched-track rounded-full overflow-hidden p-[1px] sm:p-[1.5px]">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: item.level }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.08, ease: "easeOut" }}
          className="h-full rounded-full studio-accent-fill"
        />
      </div>
    </motion.div>
  );
};

const Skills = () => {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState<"programming" | "tools" | "soft">("programming");
  const [viewMode, setViewMode] = useState<"grid" | "marquee">("grid");
  const [showAll, setShowAll] = useState(false);
  const [selectedTag, setSelectedTag] = useState<string>("All");

  const GRID_ROW_LIMIT = 12;

  const progTags = ["All", "Frontend", "Backend", "Database", "Mobile & IoT", "Languages"];
  const toolTags = ["All", "Database & API", "Tools & IDE", "AI & Automation", "DevOps & Cloud", "Management"];

  const activeSourceList = activeCategory === "programming" ? programmingIcons : toolIcons;
  const getTagCount = (tag: string) =>
    tag === "All"
      ? activeSourceList.length
      : activeSourceList.filter((item) => item.tag === tag).length;

  const filteredProgramming =
    selectedTag === "All"
      ? programmingIcons
      : programmingIcons.filter((item) => item.tag === selectedTag);

  const filteredTools =
    selectedTag === "All"
      ? toolIcons
      : toolIcons.filter((item) => item.tag === selectedTag);

  const visibleProgramming =
    selectedTag !== "All" || showAll
      ? filteredProgramming
      : filteredProgramming.slice(0, GRID_ROW_LIMIT);

  const visibleTools =
    selectedTag !== "All" || showAll
      ? filteredTools
      : filteredTools.slice(0, GRID_ROW_LIMIT);

  return (
    <section id="skills" className="py-5 sm:py-12 relative overflow-hidden text-left">
      <div className="container mx-auto px-3.5 sm:px-6 relative z-10 max-w-6xl">
        <SectionHeader
          icon={<Cpu size={18} />}
          title={
            <>
              {t("Skills & Tech Stack").split(" & ")[0]} &amp;{" "}
              <span className="text-gradient">
                {t("Skills & Tech Stack").split(" & ")[1] || "Tech Stack"}
              </span>
            </>
          }
          className="mb-4 sm:mb-6"
        />

        {/* Single-Row Compact Studio Capsule Control Bar */}
        <AnimatedSection delay={0.05}>
          <div className="max-w-6xl mx-auto space-y-2 sm:space-y-3 mb-4 sm:mb-6">
            <div className="flex flex-row items-center justify-between gap-1.5 sm:gap-3 p-1 sm:p-1.5 rounded-full bg-card border border-border shadow-2xs">
              {/* Category Pill Tabs */}
              <div className="relative flex-1 min-w-0 flex overflow-x-auto no-scrollbar scroll-smooth items-center gap-0.5 sm:gap-1 flex-nowrap">
                {(
                  [
                    {
                      id: "programming",
                      label: t("Programming & Frameworks").split(" & ")[0],
                      icon: <Cpu size={12.5} />,
                    },
                    {
                      id: "tools",
                      label: t("Tools & Environment").split(" & ")[0],
                      icon: <Layers size={12.5} />,
                    },
                    {
                      id: "soft",
                      label: t("Soft Skills").split(" & ")[0] || "Soft Skills",
                      icon: <Award size={12.5} />,
                    },
                  ] as const
                ).map((cat) => {
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setActiveCategory(cat.id);
                        setSelectedTag("All");
                        setShowAll(false);
                      }}
                      className={`relative flex items-center gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold transition-colors duration-200 shrink-0 whitespace-nowrap cursor-pointer ${
                        active
                          ? "text-[var(--p-obsidian-on)]"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="skillsActiveCategoryPill"
                          className="absolute inset-0 rounded-full bg-[var(--p-obsidian)] shadow-xs z-0"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-1 sm:gap-1.5">
                        {cat.icon}
                        <span>{cat.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* View Layout Toggle (Compact Icon-Only on Mobile, Labeled on sm+) */}
              {activeCategory !== "soft" && (
                <div className="flex items-center gap-0.5 sm:gap-1 p-0.5 sm:p-1 rounded-full bg-secondary border border-border shrink-0">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`w-7 h-7 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      viewMode === "grid"
                        ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] shadow-2xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    title="Grid Dashboard"
                    aria-label="Grid view"
                  >
                    <LayoutGrid size={12.5} />
                    <span className="hidden sm:inline">Grid</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("marquee")}
                    className={`w-7 h-7 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      viewMode === "marquee"
                        ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] shadow-2xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    title="Scrolling Marquee"
                    aria-label="Marquee view"
                  >
                    <RefreshCw size={12.5} />
                    <span className="hidden sm:inline">Marquee</span>
                  </button>
                </div>
              )}
            </div>

            {/* Sub-category Tag Pills */}
            {viewMode === "grid" && activeCategory !== "soft" && (
              <div className="flex overflow-x-auto no-scrollbar scroll-smooth items-center justify-start gap-1 sm:gap-1.5 pt-0.5 flex-nowrap">
                <span className="text-[11px] font-bold text-muted-foreground mr-0.5 sm:mr-1 flex items-center gap-1 shrink-0 pl-0.5">
                  <Search size={11.5} />
                  <span className="hidden sm:inline">Filter:</span>
                </span>
                {(activeCategory === "programming" ? progTags : toolTags).map((tag) => {
                  const active = selectedTag === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(tag)}
                      className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-all duration-200 border shrink-0 whitespace-nowrap cursor-pointer ${
                        active
                          ? "studio-btn-accent border-transparent"
                          : "bg-card text-muted-foreground border-border hover:text-foreground"
                      }`}
                    >
                      <span>{tag}</span>
                      <span
                        className={`text-[9.5px] sm:text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-secondary text-muted-foreground"
                        }`}
                      >
                        {getTagCount(tag)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </AnimatedSection>

        {/* Content Render Panel */}
        <div className="max-w-6xl mx-auto">
          <AnimatePresence mode="wait">
            {activeCategory === "programming" && (
              <motion.div
                key="programming"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                {viewMode === "grid" ? (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
                      {visibleProgramming.map((item, idx) => (
                        <TechCard key={item.name} item={item} idx={idx} />
                      ))}
                    </div>
                    {selectedTag === "All" && filteredProgramming.length > GRID_ROW_LIMIT && (
                      <div className="flex justify-center mt-5 sm:mt-8">
                        <button
                          type="button"
                          onClick={() => setShowAll(!showAll)}
                          className="studio-btn-obsidian px-5 sm:px-6 py-2 sm:py-2.5 text-[11.5px] sm:text-xs cursor-pointer"
                        >
                          <span>
                            {showAll
                              ? t("Show Less")
                              : `${t("View All")} (${filteredProgramming.length})`}
                          </span>
                          {showAll ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <MarqueeSection
                    title={t("Programming & Frameworks")}
                    items={filteredProgramming}
                    speed="44s"
                  />
                )}
              </motion.div>
            )}

            {activeCategory === "tools" && (
              <motion.div
                key="tools"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                {viewMode === "grid" ? (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
                      {visibleTools.map((item, idx) => (
                        <TechCard key={item.name} item={item} idx={idx} />
                      ))}
                    </div>
                    {selectedTag === "All" && filteredTools.length > GRID_ROW_LIMIT && (
                      <div className="flex justify-center mt-5 sm:mt-8">
                        <button
                          type="button"
                          onClick={() => setShowAll(!showAll)}
                          className="studio-btn-obsidian px-5 sm:px-6 py-2 sm:py-2.5 text-[11.5px] sm:text-xs cursor-pointer"
                        >
                          <span>
                            {showAll
                              ? t("Show Less")
                              : `${t("View All")} (${filteredTools.length})`}
                          </span>
                          {showAll ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <MarqueeSection
                    title={t("Tools & Environment")}
                    items={filteredTools}
                    direction="right"
                    speed="42s"
                  />
                )}
              </motion.div>
            )}

            {activeCategory === "soft" && (
              <motion.div
                key="soft"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
                  {softSkillsData.map((s, i) => (
                    <motion.div
                      key={s.name}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.04 }}
                      className="studio-bento-card studio-bento-card-hover flex flex-col gap-2 sm:gap-2.5 p-3.5 sm:p-5 h-full"
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-[10px] sm:rounded-[14px] bg-secondary border border-border flex items-center justify-center text-base sm:text-lg flex-shrink-0">
                          {s.icon}
                        </div>
                        <h4 className="text-xs sm:text-[13.5px] font-bold text-foreground leading-snug m-0">
                          {t(s.name)}
                        </h4>
                      </div>
                      <p className="text-[11px] sm:text-xs text-muted-foreground leading-relaxed m-0">
                        {s.desc}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default Skills;
