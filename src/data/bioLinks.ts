export type BioLinkId =
  | "portfolio"
  | "linkedin"
  | "github"
  | "instagram"
  | "whatsapp"
  | "gmail";

export type BioCategory = "all" | "social" | "contact";

export interface MascotMood {
  image: string;
  alt: string;
  bubble: string;
  tag: string;
}

export interface BioLinkItem {
  id: BioLinkId;
  category: Exclude<BioCategory, "all">;
  title: string;
  handle: string;
  subtitle: string;
  url: string;
  badge?: string;
  ctaLabel: string;
  accentHex: string;
  iconBg: string;
  mascot: MascotMood;
}

export const BIO_PROFILE = {
  name: "Muhammad Rakha Syamputra",
  shortName: "Rakha.",
  domain: "bio.mrakha.my.id",
  bioUrl: "https://bio.mrakha.my.id",
  portfolioUrl: "https://mrakha.my.id",
  email: "muhammadrakhasyamputra@gmail.com",
  whatsappDisplay: "0878-7131-0560",
  whatsappUrl: "https://wa.me/6287871310560",
  roles: [
    "IT Project Manager",
    "Product Manager",
    "Software Developer",
    "Tech Leader",
  ],
  tagline: "Building digital solutions that make an impact.",
  location: "Indonesia",
  stats: [
    { label: "GPA", value: "3.97", dotHex: "#6366f1" },
    { label: "Projects", value: "20+", dotHex: "#0ea5e9" },
    { label: "Yrs Exp", value: "3+", dotHex: "#10b981" },
  ],
};

export const DEFAULT_MASCOT_MOOD: MascotMood = {
  image: "/Coura - Halo.png",
  alt: "Coura mascot waving hello",
  bubble: "Hi! Hover over any card or tap me for a fun fact!",
  tag: "Coura Ready",
};

export const MASCOT_QUOTES: MascotMood[] = [
  {
    image: "/Coura - Halo.png",
    alt: "Coura waving",
    bubble: "Hi there! Welcome to Muhammad Rakha Syamputra's official link hub!",
    tag: "Greeting",
  },
  {
    image: "/Coura - Idea.png",
    alt: "Coura with hologram idea",
    bubble: "Fun fact: Rakha has led and built 20+ IT & AI projects!",
    tag: "Fun Fact",
  },
  {
    image: "/Coura - Peace.png",
    alt: "Coura celebrating",
    bubble: "1st Place National Business Competition & Top 10 AI Impact Challenge!",
    tag: "Achievement",
  },
  {
    image: "/Coura- Love.png",
    alt: "Coura heart eyes",
    bubble: "Open for project collaborations, IT consulting & product discussions!",
    tag: "Open to Work",
  },
  {
    image: "/Coura - Peak.png",
    alt: "Coura peeking",
    bubble: "Check out mrakha.my.id — there's even a retro terminal hacking mini-game!",
    tag: "Pro Tip",
  },
];

export const BIO_LINKS: Record<BioLinkId, BioLinkItem> = {
  portfolio: {
    id: "portfolio",
    category: "social",
    title: "Official Portfolio",
    handle: "mrakha.my.id",
    subtitle: "Explore 20+ projects, certifications, AI chatbot & interactive showcase",
    url: "https://mrakha.my.id",
    badge: "MAIN WEBSITE",
    ctaLabel: "Explore Site",
    accentHex: "#1a75ff",
    iconBg: "linear-gradient(135deg, #2563eb 0%, #0ea5e9 55%, #4f46e5 100%)",
    mascot: {
      image: "/Coura - Idea.png",
      alt: "Coura presenting portfolio",
      bubble: "Explore 20+ projects, experience & certifications at mrakha.my.id!",
      tag: "Portfolio",
    },
  },
  linkedin: {
    id: "linkedin",
    category: "social",
    title: "LinkedIn",
    handle: "/in/rakha05",
    subtitle: "Professional career, achievements & network",
    url: "https://www.linkedin.com/in/rakha05/",
    badge: "PRO NETWORK",
    ctaLabel: "Connect",
    accentHex: "#0A66C2",
    iconBg: "linear-gradient(135deg, #0A66C2 0%, #0284c7 100%)",
    mascot: {
      image: "/Coura - Peace.png",
      alt: "Coura cheering on LinkedIn",
      bubble: "Let's connect professionally with Rakha on LinkedIn!",
      tag: "LinkedIn",
    },
  },
  github: {
    id: "github",
    category: "social",
    title: "GitHub",
    handle: "@Couraa0",
    subtitle: "Source code & open-source repos",
    url: "https://github.com/Couraa0",
    badge: "CODE LAB",
    ctaLabel: "View Repos",
    accentHex: "#6366f1",
    iconBg: "linear-gradient(135deg, #0f172a 0%, #3730a3 55%, #6366f1 100%)",
    mascot: {
      image: "/Coura - Hmm.png",
      alt: "Coura inspecting code",
      bubble: "Browse repositories, commits & code experiments at @Couraa0!",
      tag: "GitHub",
    },
  },
  instagram: {
    id: "instagram",
    category: "social",
    title: "Instagram",
    handle: "@couraa0",
    subtitle: "Behind the scenes & daily updates",
    url: "https://www.instagram.com/couraa0",
    badge: "SOCIAL FEED",
    ctaLabel: "Follow",
    accentHex: "#e11d48",
    iconBg: "linear-gradient(135deg, #f59e0b 0%, #ec4899 50%, #8b5cf6 100%)",
    mascot: {
      image: "/Coura- Love.png",
      alt: "Coura loving Instagram",
      bubble: "Follow @couraa0 for behind-the-scenes, events & daily updates!",
      tag: "Instagram",
    },
  },
  whatsapp: {
    id: "whatsapp",
    category: "contact",
    title: "WhatsApp",
    handle: "0878-7131-0560",
    subtitle: "Fast chat for collaboration & inquiry",
    url: "https://wa.me/6287871310560",
    badge: "FAST REPLY",
    ctaLabel: "Chat Now",
    accentHex: "#10b981",
    iconBg: "linear-gradient(135deg, #22c55e 0%, #10b981 55%, #0d9488 100%)",
    mascot: {
      image: "/Coura - Peak.png",
      alt: "Coura peeking for WhatsApp",
      bubble: "Need a quick reply about a project or collab? Message on WhatsApp!",
      tag: "WhatsApp",
    },
  },
  gmail: {
    id: "gmail",
    category: "contact",
    title: "Gmail",
    handle: "muhammadrakhasyamputra@gmail.com",
    subtitle: "Direct email for formal proposals, hiring & business inquiries",
    url: "mailto:muhammadrakhasyamputra@gmail.com",
    badge: "DIRECT MAIL",
    ctaLabel: "Send Mail",
    accentHex: "#0284c7",
    iconBg: "linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)",
    mascot: {
      image: "/Coura.png",
      alt: "Coura ready for email",
      bubble: "Send an email directly or click Copy to grab Rakha's Gmail address!",
      tag: "Gmail",
    },
  },
};
