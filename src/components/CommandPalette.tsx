import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Command,
  Search,
  Bot,
  Terminal,
  Gamepad2,
  Moon,
  Sun,
  Languages,
  FileText,
  Home,
  User,
  Briefcase,
  FolderKanban,
  Trophy,
  Mail,
  Shield,
  Sparkles,
  ArrowRight,
  X,
  Check,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useTheme } from "./theme-provider";
import { useCVLink } from "@/hooks/useCVLink";
import { ADMIN_PATH } from "@/lib/supabase";

export const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [showLogModal, setShowLogModal] = useState(false);
  const { resolvedTheme, isDark, toggleTheme } = useTheme();
  const { i18n, t } = useTranslation();
  const { cvLink } = useCVLink();
  const navigate = useNavigate();
  const location = useLocation();
  const inputRef = useRef<HTMLInputElement>(null);

  // Shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
        setShowLogModal(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Auto focus input when opened
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 80);
    } else {
      setQuery("");
    }
  }, [open]);

  const handleAction = (callback: () => void) => {
    setOpen(false);
    callback();
  };

  const openCouraAI = () => {
    window.dispatchEvent(new CustomEvent("openChatbot"));
  };

  const openDecryptor = () => {
    if (location.pathname !== "/") {
      navigate("/#cyber-decryptor");
    } else {
      const el = document.getElementById("cyber-decryptor");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const commands = [
    {
      group: "AI & Interactive",
      items: [
        {
          id: "coura-ai",
          icon: <Bot className="text-blue-500 dark:text-cyan-400" size={17} />,
          title: "Tanya Coura AI (Assistant)",
          desc: "Tanya pengalaman, keahlian, atau proyek Rakha dengan AI",
          badge: "AI Powered",
          action: openCouraAI,
        },
        {
          id: "cyber-decryptor",
          icon: <Gamepad2 className="text-emerald-500" size={17} />,
          title: "Hacking Minigame: Cyber Decryptor",
          desc: "Uji keahlian dekripsi sandi interaktif Rakha",
          badge: "Interactive",
          action: openDecryptor,
        },
        {
          id: "system-logs",
          icon: <Terminal className="text-amber-500 dark:text-amber-400" size={17} />,
          title: "[LOG] bio_init.sh",
          desc: "Buka log inisialisasi kernel sistem & bio portofolio",
          badge: "Terminal",
          action: () => setShowLogModal(true),
        },
      ],
    },
    {
      group: "System & Theme",
      items: [
        {
          id: "theme-toggle",
          icon: isDark ? <Sun className="text-amber-400" size={17} /> : <Moon className="text-cyan-500" size={17} />,
          title: `Ganti Tema: ${isDark ? "Daylight Studio" : "Midnight System"}`,
          desc: "Transisi tema mulus dengan circular radial eclipse wipe",
          badge: isDark ? "Light" : "Dark",
          action: () => toggleTheme(),
        },
        {
          id: "lang-toggle",
          icon: <Languages className="text-indigo-400" size={17} />,
          title: `Ganti Bahasa: ${i18n.language?.startsWith("id") ? "English" : "Bahasa Indonesia"}`,
          desc: "Switch display language EN / ID",
          badge: i18n.language?.startsWith("id") ? "EN" : "ID",
          action: () => i18n.changeLanguage(i18n.language?.startsWith("id") ? "en" : "id"),
        },
        {
          id: "download-cv",
          icon: <FileText className="text-emerald-500" size={17} />,
          title: "Buka / Unduh Resume (CV)",
          desc: "Akses curriculum vitae resmi Muhammad Rakha",
          badge: "PDF",
          action: () => window.open(cvLink, "_blank"),
        },
      ],
    },
    {
      group: "Navigasi Portofolio",
      items: [
        { id: "nav-home", icon: <Home size={17} />, title: "Home", desc: "Halaman Utama & Hero Section", action: () => navigate("/") },
        { id: "nav-about", icon: <User size={17} />, title: "About", desc: "Profil, Filosofi & Background", action: () => navigate("/about") },
        { id: "nav-projects", icon: <FolderKanban size={17} />, title: "Projects", desc: "Katalog Proyek Unggulan & Produksi", action: () => navigate("/projects") },
        { id: "nav-experience", icon: <Briefcase size={17} />, title: "Experience", desc: "Perjalanan Karir IT Project Manager & Dev", action: () => navigate("/experience") },
        { id: "nav-achievements", icon: <Trophy size={17} />, title: "Achievements", desc: "Sertifikasi, Kompetisi & Penghargaan", action: () => navigate("/achievements") },
        { id: "nav-contact", icon: <Mail size={17} />, title: "Contact", desc: "Hubungi & Kirim Pesan Kolaborasi", action: () => navigate("/contact") },
        { id: "nav-admin", icon: <Shield className="text-red-400" size={17} />, title: "Admin Portal CMS", desc: "Masuk ke portal pengelolaan portofolio", badge: "Auth", action: () => navigate(`/${ADMIN_PATH}`) },
      ],
    },
  ];

  const filteredGroups = commands
    .map((grp) => ({
      ...grp,
      items: grp.items.filter(
        (it) =>
          it.title.toLowerCase().includes(query.toLowerCase()) ||
          it.desc.toLowerCase().includes(query.toLowerCase())
      ),
    }))
    .filter((grp) => grp.items.length > 0);

  return (
    <>
      {/* ── FLOATING BOTTOM COMMAND DOCK ── */}
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
        className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 hidden sm:flex items-center"
      >
        <button
          onClick={() => setOpen(true)}
          className="group flex items-center gap-3 px-4 py-2 rounded-full bg-card/85 hover:bg-card text-foreground backdrop-blur-xl border border-border/80 shadow-lg shadow-black/5 hover:shadow-xl hover:border-primary/40 transition-all duration-300"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
            <Sparkles size={14} className="group-hover:rotate-12 transition-transform" />
            <span>Command Palette</span>
          </div>

          <div className="h-3 w-px bg-border" />

          <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">
            Ask Coura • Terminal • Navigation
          </span>

          <kbd className="inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono font-bold text-muted-foreground bg-muted rounded-md border border-border">
            <span>⌘</span>
            <span>K</span>
          </kbd>
        </button>
      </motion.div>

      {/* ── MODAL COMMAND PALETTE ── */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-background/70 backdrop-blur-md"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -10 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-xl rounded-2xl bg-card border border-border shadow-2xl overflow-hidden z-10 flex flex-col max-h-[75vh]"
            >
              {/* Search Header */}
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border bg-muted/20">
                <Search size={18} className="text-muted-foreground shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ketik perintah, aksi, atau cari halaman..."
                  className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
                />
                {query && (
                  <button
                    onClick={() => setQuery("")}
                    className="p-1 rounded-md text-muted-foreground hover:text-foreground"
                  >
                    <X size={15} />
                  </button>
                )}
                <kbd className="text-[10px] font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded border border-border">
                  ESC
                </kbd>
              </div>

              {/* Items List */}
              <div className="overflow-y-auto p-2 space-y-4">
                {filteredGroups.length === 0 ? (
                  <div className="py-12 text-center text-sm text-muted-foreground">
                    Tidak ada perintah atau fitur yang cocok dengan "<span className="text-foreground">{query}</span>"
                  </div>
                ) : (
                  filteredGroups.map((grp) => (
                    <div key={grp.group} className="space-y-1">
                      <div className="px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-muted-foreground font-semibold">
                        {grp.group}
                      </div>
                      {grp.items.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleAction(item.action)}
                          className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-muted/60 transition-colors group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0 border border-border/50 group-hover:scale-105 transition-transform">
                              {item.icon}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                                {item.title}
                              </div>
                              <div className="text-[11px] text-muted-foreground truncate">
                                {item.desc}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {item.badge && (
                              <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-md bg-muted text-muted-foreground border border-border/60">
                                {item.badge}
                              </span>
                            )}
                            <ArrowRight size={14} className="text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                          </div>
                        </button>
                      ))}
                    </div>
                  ))
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between px-4 py-2.5 border-t border-border bg-muted/10 text-[11px] text-muted-foreground">
                <span>Navigasi instan & AI Coura shortcut</span>
                <span className="font-mono">Rakha OS v2.6.4</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── SYSTEM LOG MODAL ([LOG] bio_init.sh) ── */}
      <AnimatePresence>
        {showLogModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogModal(false)}
              className="fixed inset-0 bg-background/80 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-2xl bg-zinc-950 text-zinc-100 rounded-2xl border border-zinc-800 shadow-2xl overflow-hidden z-10 font-mono text-xs"
            >
              {/* Terminal Title Bar */}
              <div className="flex items-center justify-between px-4 py-3 bg-zinc-900 border-b border-zinc-800">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <div className="w-3 h-3 rounded-full bg-green-500/80" />
                  <span className="ml-2 text-zinc-400 text-xs">coura@rakha-node: ~/sys/bio_init.sh</span>
                </div>
                <button
                  onClick={() => setShowLogModal(false)}
                  className="text-zinc-400 hover:text-zinc-100"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Terminal Body */}
              <div className="p-4 sm:p-6 space-y-2 max-h-[60vh] overflow-y-auto text-emerald-400/90 leading-relaxed">
                <p className="text-zinc-400">[2026-11-23 18:45:00 UTC] Initializing Muhammad Rakha Syamputra profile runtime...</p>
                <p className="text-cyan-400">$ ./bio_init.sh --verbose --target=production</p>
                <p className="text-zinc-300">{"==> KERNEL: Rakha Portfolio Core v2.6.4 (Architecture: Fullstack AI + PM)"}</p>
                <p className="text-zinc-300">{"==> ACADEMIC: Telkom University • Information Technology (GPA: 3.97/4.00)"}</p>
                <p className="text-zinc-300">{"==> PRIMARY_FOCUS: IT Project Management, Agile Leadership, Fullstack Engineering"}</p>
                <p className="text-zinc-300">{"==> STACK: Next.js, React, TypeScript, Tailwind, Node.js, Three.js, Supabase, Azure"}</p>
                <p className="text-zinc-300">{"==> DB_STATUS: 23+ Production Projects Active, 10+ Hackathon & Tech Awards"}</p>
                <p className="text-zinc-300">{"==> AI_ASSISTANT: Coura AI neural bridge CONNECTED"}</p>
                <p className="text-emerald-400 font-bold">{"✔ SYSTEM HEALTH: 100% OPERATIONAL. ALL SERVICES ACTIVE."}</p>
                <p className="text-zinc-500 mt-4"># Press ESC or close to return to interface</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CommandPalette;
