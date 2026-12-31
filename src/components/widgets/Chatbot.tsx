import { useState, useRef, useEffect, useCallback, lazy, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, GraduationCap, Briefcase, Code2, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import { SYSTEM_PROMPT, getLatestSystemPrompt } from "@/lib/chatbot-knowledge";

const LazyReactMarkdown = lazy(() => import("react-markdown"));

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_PRIMARY_MODEL = "openai/gpt-oss-20b";
const GROQ_FALLBACK_MODEL = "llama-3.3-70b-versatile";
const GROQ_LIGHT_FALLBACK_MODEL = "llama-3.1-8b-instant";
const MAX_CHAT_HISTORY = 8;

/**
 * Sanitizes and polishes LLM Markdown replies so chat bubbles always render
 * with clean paragraphs, proper multi-level points & sub-points, clickable
 * short links, and zero leaked reasoning tags or broken pipe tables.
 */
export function formatChatbotReply(raw: string): string {
  if (!raw) return "";

  let text = raw
    // 1. Strip any leaked <think>...</think> chain-of-thought blocks
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<\/?think>/gi, "")
    .replace(/\r\n/g, "\n")
    .trim();

  // 2. Convert accidental Markdown pipe tables AND normalize points & nested sub-points
  const lines = text.split("\n");
  const cleanedLines: string[] = [];
  let inTopLevelList = false;

  for (const rawLine of lines) {
    // Expand leading tabs to 4 spaces so CommonMark indentation math stays predictable
    const line = rawLine.replace(/^\t+/, (tabs) => "    ".repeat(tabs.length));
    const trimmed = line.trim();

    if (!trimmed) {
      cleanedLines.push("");
      continue;
    }

    // Skip markdown table divider rows like |---|---|
    if (/^\|?[\s:-]+\|[\s|:-]+$/.test(trimmed)) {
      continue;
    }

    // Convert Markdown pipe table rows into neat main bullet + sub-detail
    if (trimmed.startsWith("|") && trimmed.endsWith("|") && trimmed.split("|").length >= 4) {
      const cells = trimmed
        .slice(1, -1)
        .split("|")
        .map((c) => c.trim())
        .filter(Boolean);
      if (cells.length >= 2) {
        const [first, ...rest] = cells;
        cleanedLines.push(`* **${first.replace(/\*\*/g, "")}** — ${rest.join(" · ")}`);
        inTopLevelList = true;
        continue;
      }
    }

    // Normalize Unicode bullet symbols (•, ◦, ▪, ▸, ‣) into CommonMark list markers
    const unicodeSubBulletMatch = line.match(/^(\s*)[◦▹‣⁃]\s+(.*)$/);
    if (unicodeSubBulletMatch) {
      const indent = inTopLevelList || unicodeSubBulletMatch[1].length > 0 ? "    " : "";
      cleanedLines.push(`${indent}- ${unicodeSubBulletMatch[2]}`);
      if (!indent) inTopLevelList = true;
      continue;
    }

    const unicodeMainBulletMatch = line.match(/^(\s*)[•●▪▸]\s+(.*)$/);
    if (unicodeMainBulletMatch) {
      const spaceCount = unicodeMainBulletMatch[1].length;
      const indent = spaceCount >= 5 ? "        " : spaceCount >= 1 ? "    " : "";
      cleanedLines.push(`${indent}- ${unicodeMainBulletMatch[2]}`);
      inTopLevelList = true;
      continue;
    }

    // Detect standard Markdown list lines (main points & indented sub-points, including a. / a) sub-items)
    const listMatch = line.match(/^([ ]*)([-*+]|\d+[.)]|[a-zA-Z][.)])\s+(.*)$/);
    if (listMatch) {
      const leadingSpaces = listMatch[1].length;
      const marker = listMatch[2];
      const itemBody = listMatch[3];
      const isAlphaMarker = /^[a-zA-Z][.)]$/.test(marker);

      if (leadingSpaces === 0 && !isAlphaMarker) {
        // Top-level main point (e.g., "1. Title" or "* Title" or "- Title")
        const normalizedMarker = /^\d+\)$/.test(marker) ? `${marker.slice(0, -1)}.` : marker;
        cleanedLines.push(`${normalizedMarker} ${itemBody}`);
        inTopLevelList = true;
        continue;
      }

      if (inTopLevelList || leadingSpaces > 0) {
        // Sub-point (1-4 spaces -> 4 spaces so CommonMark always nests inside "1. " / "10. "!)
        // Sub-sub-point (5+ spaces -> 8 spaces)
        const targetIndent = leadingSpaces >= 5 ? "        " : "    ";
        if (isAlphaMarker) {
          cleanedLines.push(`${targetIndent}- **${marker}** ${itemBody}`);
        } else {
          const normalizedSubMarker = /^\d+[.)]$/.test(marker)
            ? `${marker.slice(0, -1)}.`
            : "-";
          cleanedLines.push(`${targetIndent}${normalizedSubMarker} ${itemBody}`);
        }
        inTopLevelList = true;
        continue;
      }
    }

    // Non-list paragraph resets top-level list tracking
    inTopLevelList = false;
    cleanedLines.push(line);
  }
  text = cleanedLines.join("\n");

  // 3. Auto-format bare https:// URLs (not already inside Markdown [label](url)) into tidy links
  text = text.replace(
    /(^|[\s(])(https?:\/\/[^\s)]+)(?=$|[\s).,!?])/gm,
    (match, prefix: string, rawUrl: string) => {
      // Leave alone if preceded by ']('
      if (prefix.endsWith("](")) return match;
      const cleanUrl = rawUrl.replace(/[.,;!?]+$/, "");
      const trailing = rawUrl.slice(cleanUrl.length);
      try {
        const parsed = new URL(cleanUrl);
        const host = parsed.hostname.replace(/^www\./, "");
        const pathPart =
          parsed.pathname && parsed.pathname !== "/"
            ? parsed.pathname.replace(/\/+$/, "")
            : "";
        const shortLabel = `${host}${pathPart}`.slice(0, 38);
        return `${prefix}[${shortLabel}](${cleanUrl})${trailing}`;
      } catch {
        return match;
      }
    }
  );

  // 4. Collapse excessive 3+ blank lines to clean double newlines
  text = text.replace(/\n{3,}/g, "\n\n").trim();

  return text;
}

const QUICK_QUESTIONS = [
  { icon: Code2, label: "Projects", question: "Apa saja project yang pernah dibuat Rakha?" },
  { icon: Briefcase, label: "Experience", question: "Ceritakan pengalaman kerja Rakha!" },
  { icon: Trophy, label: "Achievements", question: "Apa saja pencapaian Rakha?" },
  { icon: GraduationCap, label: "Education", question: "Di mana Rakha kuliah dan berapa IPK-nya?" },
];

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [notifMode, setNotifMode] = useState<"popup" | "mini" | "hidden">("hidden");
  const [enableDesktopVideo, setEnableDesktopVideo] = useState(false);
  const loopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isMobile = () => typeof window !== "undefined" && window.innerWidth < 1024;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncDesktopVideo = () => {
      setEnableDesktopVideo(window.innerWidth >= 768);
    };
    syncDesktopVideo();
    window.addEventListener("resize", syncDesktopVideo, { passive: true });
    return () => window.removeEventListener("resize", syncDesktopVideo);
  }, []);

  const clearLoop = () => {
    if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
  };

  useEffect(() => {
    loopTimerRef.current = setTimeout(() => {
      if (isMobile()) {
        const hasSeenPopup = localStorage.getItem("chatbot_popup_seen_mobile");
        if (hasSeenPopup) {
          setNotifMode("mini");
        } else {
          setNotifMode("popup");
        }
      } else {
        setNotifMode("popup");
      }
    }, 1500);
    return clearLoop;
  }, []);

  const handleOpenChat = useCallback(() => {
    setOpen(true);
    setNotifMode("hidden");
    clearLoop();
  }, []);

  const handleCloseChat = useCallback(() => {
    setOpen(false);
    if (isMobile()) {
      const hasSeenPopup = localStorage.getItem("chatbot_popup_seen_mobile");
      if (hasSeenPopup) {
        setNotifMode("mini");
      } else {
        setNotifMode("popup");
      }
    } else {
      setNotifMode("popup");
    }
  }, []);

  const handleToggleOpen = useCallback(() => {
    if (open) {
      handleCloseChat();
    } else {
      handleOpenChat();
    }
  }, [open, handleCloseChat, handleOpenChat]);

  useEffect(() => {
    const handleCustomToggle = () => handleToggleOpen();
    const handleCustomOpen = () => handleOpenChat();
    window.addEventListener("toggleChatbot", handleCustomToggle);
    window.addEventListener("openChatbot", handleCustomOpen);
    return () => {
      window.removeEventListener("toggleChatbot", handleCustomToggle);
      window.removeEventListener("openChatbot", handleCustomOpen);
    };
  }, [handleOpenChat, handleToggleOpen]);

  const handleDismissPopup = () => {
    setNotifMode("mini");
    clearLoop();
    if (isMobile()) {
      localStorage.setItem("chatbot_popup_seen_mobile", "true");
    } else {
      loopTimerRef.current = setTimeout(() => setNotifMode("popup"), 60000);
    }
  };

  const showHighlight = notifMode === "popup";
  const showMini = notifMode === "mini";

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 300);
      void getLatestSystemPrompt();
    }
  }, [open]);

  const callGroqApi = async (
    apiKey: string,
    model: string,
    systemPrompt: string,
    history: ChatMessage[]
  ): Promise<Response> => {
    const isReasoningModel = model.startsWith("openai/gpt-oss");
    return fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          ...history.map((m) => ({
            role: m.role,
            content: m.content.slice(0, 1500),
          })),
        ],
        temperature: 0.65,
        max_tokens: isReasoningModel ? 1800 : 1100,
        top_p: 0.9,
        ...(isReasoningModel ? { reasoning_effort: "low" } : {}),
      }),
    });
  };

  const extractCleanReply = async (res: Response): Promise<string | null> => {
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== "string") return null;
    const formatted = formatChatbotReply(content);
    return formatted.length > 0 ? formatted : null;
  };

  const sendToGroq = async (chatHistory: ChatMessage[]): Promise<string> => {
    const apiKey = import.meta.env.VITE_GROQ_API_KEY;
    if (!apiKey) throw new Error("Groq API key not configured.");

    const activeSystemPrompt = await getLatestSystemPrompt().catch(() => SYSTEM_PROMPT);
    const recentHistory = chatHistory.slice(-MAX_CHAT_HISTORY);

    // 1. Primary model (gpt-oss-20b with low reasoning effort & generous token headroom)
    try {
      const primaryRes = await callGroqApi(
        apiKey,
        GROQ_PRIMARY_MODEL,
        activeSystemPrompt,
        recentHistory
      );
      // Never leak raw `msg.reasoning` if content is empty; fall through to non-reasoning model instead
      const reply = await extractCleanReply(primaryRes);
      if (reply) return reply;
    } catch {
      // Proceed to fallback model
    }

    // 2. High-quality non-reasoning fallback (Llama 3.3 70B)
    try {
      const secondaryRes = await callGroqApi(
        apiKey,
        GROQ_FALLBACK_MODEL,
        activeSystemPrompt,
        recentHistory.slice(-6)
      );
      const reply = await extractCleanReply(secondaryRes);
      if (reply) return reply;
    } catch {
      // Proceed to lightweight fallback
    }

    // 3. Fast lightweight fallback (Llama 3.1 8B)
    const lightRes = await callGroqApi(
      apiKey,
      GROQ_LIGHT_FALLBACK_MODEL,
      SYSTEM_PROMPT,
      recentHistory.slice(-4)
    );
    if (!lightRes.ok) {
      const errorBody = await lightRes.text().catch(() => "");
      console.error(`Groq API error ${lightRes.status}: ${errorBody}`);
      throw new Error(`Groq API returned ${lightRes.status}`);
    }

    const finalReply = await extractCleanReply(lightRes);
    return finalReply || "Maaf, saya tidak bisa menjawab saat ini. Silakan coba lagi ya! ✨";
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = { role: "user", content: text.trim() };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const botReply = await sendToGroq(updatedMessages);
      setMessages((prev) => [...prev, { role: "assistant", content: botReply }]);
    } catch (err) {
      console.error("Chatbot error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Maaf, terjadi gangguan koneksi. Silakan coba lagi nanti! 🙏",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleQuickQuestion = (question: string) => {
    sendMessage(question);
  };

  const showWelcome = messages.length === 0 && !loading;

  return (
    <>
      {/* Welcome Speech Bubble */}
      <AnimatePresence>
        {showHighlight && !open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.92 }}
            transition={{ type: "spring", damping: 20, stiffness: 240 }}
            onClick={handleOpenChat}
            className="hidden md:block fixed bottom-[88px] right-4 sm:right-6 z-50 w-[276px] sm:w-[296px] cursor-pointer"
          >
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: 3.6, ease: "easeInOut" }}
              className="relative studio-bento-card p-3.5 select-none"
            >
              <div className="flex items-start gap-3">
                <div className="relative shrink-0">
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-border shadow-xs bg-[#18181b]">
                    {enableDesktopVideo ? (
                      <video
                        src="/Coura-Gif.mp4"
                        poster="/Coura.webp"
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img
                        src="/Coura.webp"
                        alt="Coura AI"
                        className="w-full h-full object-contain p-1"
                        loading="lazy"
                      />
                    )}
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-card" />
                </div>

                <div className="flex-1 min-w-0 pr-5 text-left">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="font-heading font-extrabold text-xs text-foreground">
                      Coura
                    </span>
                    <span
                      className="text-[9px] font-extrabold px-2 py-0.5 rounded-full"
                      style={{
                        background: "var(--p-accent-gradient)",
                        color: "var(--p-accent-on)",
                      }}
                    >
                      AI
                    </span>
                  </div>

                  <p className="text-[11.5px] font-bold text-foreground leading-snug m-0">
                    👋 Welcome to <span className="text-gradient">Rakha&apos;s Studio</span>
                  </p>
                  <p className="text-[10.5px] text-muted-foreground leading-relaxed mt-0.5 m-0">
                    Click me to ask anything about Rakha!
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDismissPopup();
                  }}
                  className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-secondary hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Dismiss"
                >
                  <X size={11} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mini "Ask me" Pill */}
      <AnimatePresence>
        {showMini && !open && !showHighlight && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 6 }}
            transition={{ type: "spring", damping: 20, stiffness: 260 }}
            onClick={handleOpenChat}
            className="hidden md:block fixed bottom-[88px] right-6 z-50 cursor-pointer"
          >
            <div className="studio-btn-obsidian px-3.5 py-1.5 text-[11px] select-none whitespace-nowrap">
              <span
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ backgroundColor: "var(--p-accent)" }}
              />
              <span>Ask Coura AI ✨</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Floating Action Button */}
      <div className="hidden md:flex fixed bottom-6 right-6 z-50 items-center justify-center">
        {!open && (
          <motion.div
            animate={{ scale: [1, 1.85], opacity: [0.28, 0] }}
            transition={{
              repeat: Infinity,
              duration: 2.4,
              ease: [0.15, 0.5, 0.4, 1],
            }}
            className="absolute w-14 h-14 rounded-full pointer-events-none"
            style={{ backgroundColor: "var(--p-accent)" }}
          />
        )}

        <motion.button
          type="button"
          onClick={handleToggleOpen}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.92 }}
          className="relative w-14 h-14 rounded-full p-[2.5px] shadow-xl overflow-hidden cursor-pointer"
          style={{ background: "var(--p-accent-gradient)" }}
          aria-label="Open AI Chatbot"
        >
          {open || !enableDesktopVideo ? (
            <img
              src="/Coura.webp"
              alt="Coura AI"
              className="w-full h-full object-contain p-1.5 rounded-full bg-card select-none"
              draggable={false}
            />
          ) : (
            <video
              src="/Coura-Gif.mp4"
              poster="/Coura.webp"
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              className="w-full h-full object-cover rounded-full bg-[#18181b]"
            />
          )}
        </motion.button>
      </div>

      {/* Executive Studio Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", damping: 24, stiffness: 320 }}
            className="fixed bottom-[88px] md:bottom-24 right-3 sm:right-6 w-[calc(100vw-1.5rem)] sm:w-[388px] studio-bento-card z-50 overflow-hidden flex flex-col h-[440px] sm:h-[512px] max-h-[66vh] md:max-h-[75vh]"
          >
            {/* Header */}
            <div className="px-3.5 sm:px-4 py-2.5 sm:py-3.5 bg-[#18181b] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden shrink-0 bg-white/15 border border-white/20 flex items-center justify-center">
                  <img
                    src="/Coura.webp"
                    alt="Coura AI"
                    className="w-full h-full object-contain p-0.5 select-none"
                    draggable={false}
                  />
                </div>
                <div className="text-left">
                  <h3 className="font-heading font-extrabold text-xs sm:text-sm text-white m-0">
                    Coura AI
                  </h3>
                  <span className="text-[10px] sm:text-[10.5px] text-emerald-400 font-semibold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Online · Portfolio Assistant</span>
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseChat}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close chatbot"
              >
                <X size={14} />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto studio-bento-scroll p-3 sm:p-4 space-y-2.5 sm:space-y-3 bg-secondary/55">
              {showWelcome && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center text-center pt-2 pb-1"
                >
                  <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full overflow-hidden shadow-sm mb-2.5 sm:mb-3.5 bg-card border border-border flex items-center justify-center">
                    <img
                      src="/Coura - Halo.webp"
                      alt="Coura mascot waving"
                      className="w-full h-full object-contain p-1 select-none"
                      draggable={false}
                    />
                  </div>
                  <h4 className="font-heading font-extrabold text-sm sm:text-base text-foreground mb-1">
                    Halo! Saya Coura 👋
                  </h4>
                  <p className="text-[11px] sm:text-xs text-muted-foreground leading-relaxed max-w-[260px] mb-3 sm:mb-4">
                    AI assistant Rakha yang siap menjawab pertanyaan seputar skill, project, pengalaman, dan lainnya!
                  </p>

                  <div className="w-full grid grid-cols-2 gap-1.5 sm:gap-2">
                    {QUICK_QUESTIONS.map((q, idx) => {
                      const Icon = q.icon;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleQuickQuestion(q.question)}
                          className="flex items-center gap-1.5 sm:gap-2 p-2 sm:p-2.5 rounded-[13px] sm:rounded-[16px] border border-border bg-card hover:border-foreground/30 text-left transition-all cursor-pointer"
                        >
                          <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-secondary border border-border flex items-center justify-center shrink-0">
                            <Icon size={12} style={{ color: "var(--p-accent)" }} />
                          </div>
                          <span className="text-[10.5px] sm:text-[11px] font-bold text-foreground leading-tight truncate">
                            {q.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {messages.map((m, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {m.role === "assistant" && (
                    <div className="w-6 h-6 rounded-full overflow-hidden shrink-0 mr-2 mt-1 bg-card border border-border flex items-center justify-center">
                      <img
                        src="/Coura.webp"
                        alt="Coura"
                        className="w-full h-full object-contain p-0.5 select-none"
                        draggable={false}
                      />
                    </div>
                  )}
                  <div
                    className={`max-w-[85%] rounded-[20px] px-4 py-2.5 text-[13px] leading-relaxed break-words text-left ${
                      m.role === "user"
                        ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] rounded-br-sm shadow-xs"
                        : "bg-card border border-border text-foreground rounded-bl-sm shadow-2xs"
                    }`}
                  >
                    {m.role === "user" ? (
                      m.content
                    ) : (
                      <Suspense fallback={<span className="whitespace-pre-line">{m.content}</span>}>
                        <LazyReactMarkdown
                          components={{
                            a: ({ node: _node, ...props }) => {
                              const isInternal = props.href?.startsWith("/");
                              if (isInternal) {
                                return (
                                  <Link
                                    to={props.href!}
                                    className="font-semibold underline underline-offset-2 transition-opacity hover:opacity-80"
                                    style={{ color: "var(--p-accent)" }}
                                  >
                                    {props.children}
                                  </Link>
                                );
                              }
                              return (
                                <a
                                  {...props}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-semibold underline underline-offset-2 break-all transition-opacity hover:opacity-80"
                                  style={{ color: "var(--p-accent)" }}
                                />
                              );
                            },
                            p: ({ node: _node, ...props }) => (
                              <p className="mb-2.5 last:mb-0 leading-[1.62]" {...props} />
                            ),
                            strong: ({ node: _node, ...props }) => (
                              <strong
                                className="font-bold"
                                style={{ color: "var(--p-accent-deep)" }}
                                {...props}
                              />
                            ),
                            em: ({ node: _node, ...props }) => (
                              <em className="italic text-foreground/90" {...props} />
                            ),
                            ul: ({ node: _node, ...props }) => (
                              <ul
                                className="list-disc pl-4 my-2 space-y-1.5 marker:text-[var(--p-accent)] [&_ul]:list-[circle] [&_ul]:mt-1 [&_ul]:mb-0.5 [&_ul]:pl-5 [&_ul]:ml-0.5 [&_ul]:space-y-1 [&_ul]:border-l [&_ul]:border-border/80 [&_ul_ul]:list-[square]"
                                {...props}
                              />
                            ),
                            ol: ({ node: _node, ...props }) => (
                              <ol
                                className="list-decimal pl-4 my-2 space-y-2 marker:font-bold marker:text-[var(--p-accent-deep)] [&_ul]:list-[circle] [&_ul]:mt-1 [&_ul]:mb-0.5 [&_ul]:pl-5 [&_ul]:ml-0.5 [&_ul]:space-y-1 [&_ul]:border-l [&_ul]:border-border/80 [&_ol]:list-[lower-alpha] [&_ol]:mt-1 [&_ol]:mb-0.5 [&_ol]:pl-5 [&_ol]:ml-0.5 [&_ol]:space-y-1 [&_ol]:border-l [&_ol]:border-border/80"
                                {...props}
                              />
                            ),
                            li: ({ node: _node, ...props }) => (
                              <li
                                className="leading-[1.58] pl-0.5 [&>p]:mb-1 [&>p:last-child]:mb-0 [&_li]:text-[12.25px] [&_li]:text-foreground/90"
                                {...props}
                              />
                            ),
                            h1: ({ node: _node, ...props }) => (
                              <p className="font-heading font-extrabold text-[13.5px] text-foreground mt-2.5 mb-1 first:mt-0" {...props} />
                            ),
                            h2: ({ node: _node, ...props }) => (
                              <p className="font-heading font-extrabold text-[13.5px] text-foreground mt-2.5 mb-1 first:mt-0" {...props} />
                            ),
                            h3: ({ node: _node, ...props }) => (
                              <p className="font-heading font-bold text-[13px] text-foreground mt-2 mb-1 first:mt-0" {...props} />
                            ),
                            code: ({ node: _node, ...props }) => (
                              <code className="px-1.5 py-0.5 rounded-md bg-secondary border border-border font-mono text-[11.5px]" {...props} />
                            ),
                            hr: () => <hr className="my-2.5 border-border" />,
                          }}
                        >
                          {m.content}
                        </LazyReactMarkdown>
                      </Suspense>
                    )}
                  </div>
                </motion.div>
              ))}

              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="w-6 h-6 rounded-full overflow-hidden shrink-0 mr-2 mt-1 bg-card border border-border flex items-center justify-center">
                    <img
                      src="/Coura.webp"
                      alt="Coura typing"
                      className="w-full h-full object-contain p-0.5 select-none"
                      draggable={false}
                    />
                  </div>
                  <div className="rounded-[20px] px-4 py-3 bg-card border border-border rounded-bl-sm flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-foreground/50 animate-bounce [animation-delay:0ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-foreground/50 animate-bounce [animation-delay:150ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-foreground/50 animate-bounce [animation-delay:300ms]" />
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div className="p-2.5 sm:p-3 border-t border-border bg-card shrink-0">
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Tanya seputar Rakha..."
                  className="flex-1 bg-secondary border border-border rounded-full py-2 sm:py-2.5 px-3.5 sm:px-4 text-xs sm:text-sm focus:outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground"
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full studio-btn-accent disabled:opacity-40 cursor-pointer shrink-0"
                  aria-label="Send message"
                >
                  <Send size={14} className="-ml-0.5" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
