import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, MessageSquare, Heart, BadgeCheck, Loader2, Plus, Check, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

import {
  supabase,
  getGuestbookMessages,
  invalidatePublicCacheKey,
} from "@/lib/supabase";
import { Skeleton } from "@/components/ui/skeleton";
import { GuestbookMessagesSkeleton } from "@/components/skeletons/PageSkeletons";
import emailjs from "@emailjs/browser";
import { EMAILJS_CONFIG } from "@/lib/emailjs";
import {
  GenzAvatar,
  KingRakha,
  parseNameAndAvatar,
  resolveGuestbookAvatar,
  needsGuestbookAvatarMigration,
  migrateRawGuestbookName,
  AVATAR_LIST,
} from "@/components/sections/GenzAvatars";
import { logActivity } from "@/lib/logger";

type Message = {
  id: string;
  name: string;
  text: string;
  created_at: string;
  reactions: number;
  reply?: string;
};

export default function GuestbookPopup() {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [likedMsgs, setLikedMsgs] = useState<Set<string>>(new Set());
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_LIST[0].id);
  const [showSelector, setShowSelector] = useState(false);

  const fetchMessages = async (bypassCache = false) => {
    try {
      if (bypassCache) {
        invalidatePublicCacheKey("guestbook");
      }
      const rows = (await getGuestbookMessages(100)) as Message[];
      setMessages(rows);

      // Silently revise any legacy avatar tags in DB if permitted by RLS
      const legacyRows = rows.filter((row) => needsGuestbookAvatarMigration(row.name));
      if (legacyRows.length > 0) {
        const updatedMap = new Map<string, string>();
        await Promise.all(
          legacyRows.map(async (row) => {
            const migratedName = migrateRawGuestbookName(row.name, row.id);
            const { data: updated, error: updErr } = await supabase
              .from("guestbook")
              .update({ name: migratedName })
              .eq("id", row.id)
              .select("id, name");
            if (!updErr && updated && updated.length > 0) {
              updatedMap.set(row.id, migratedName);
            }
          })
        );
        if (updatedMap.size > 0) {
          invalidatePublicCacheKey("guestbook");
          setMessages((prev) =>
            prev.map((r) => (updatedMap.has(r.id) ? { ...r, name: updatedMap.get(r.id)! } : r))
          );
        }
      }
    } catch (err) {
      console.error("Supabase fetch failed", err);
    } finally {
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return;

    const lastSentStr = localStorage.getItem("gb_last_sent");
    if (lastSentStr) {
      const timeSinceLast = Date.now() - parseInt(lastSentStr, 10);
      if (timeSinceLast < 45000) {
        const totalSeconds = Math.ceil((45000 - timeSinceLast) / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const timeString = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;

        toast.warning(t("Wait") || "Wait", {
          description: t("Wait cooldown", { time: timeString }),
        });
        return;
      }
    }

    setLoading(true);
    const newMsg = {
      name: name.trim() + "::avatar:" + selectedAvatar,
      text: text.trim(),
      reactions: 0,
    };

    try {
      const { error } = await supabase.from("guestbook").insert([newMsg]);
      if (error) throw error;

      logActivity({
        category: "FORM",
        level: "SUCCESS",
        action: "Pengiriman Pesan Guestbook",
        details: `Pengirim: ${name.trim()} | Pesan: ${text.trim().slice(0, 60)}...`,
        page_url: window.location.pathname,
      });

      try {
        await emailjs.send(
          EMAILJS_CONFIG.serviceId,
          EMAILJS_CONFIG.guestbookTemplateId,
          {
            from_name: name.trim(),
            to_name: "Muhammad Rakha Syamputra",
            user_name: name.trim(),
            name: name.trim(),
            from_email: "guestbook@portfolio.com",
            user_email: "guestbook@portfolio.com",
            email: "guestbook@portfolio.com",
            reply_to: "guestbook@portfolio.com",
            subject: `New guestbook message from ${name.trim()}`,
            message: text.trim(),
            selected_avatar: `${resolveGuestbookAvatar(selectedAvatar).name} (${selectedAvatar})`,
            submission_date: new Date().toLocaleString("en-US", {
              dateStyle: "full",
              timeStyle: "short",
            }),
            portfolio_url: window.location.origin,
          },
          {
            publicKey: EMAILJS_CONFIG.publicKey,
          }
        );
      } catch (mailErr) {
        console.error("EmailJS notification failed:", mailErr);
      }

      await fetchMessages(true);
      setName("");
      setText("");
      localStorage.setItem("gb_last_sent", Date.now().toString());

      toast.success(t("Hooray!"), {
        description: t("Message sent!"),
      });
    } catch (err) {
      console.error("Supabase insert failed", err);
      toast.error(t("Oops!"), { description: t("Database connection error") });
    } finally {
      setLoading(false);
    }
  };

  const handleReaction = async (id: string, currentReactions: number) => {
    if (likedMsgs.has(id)) return;

    const newLiked = new Set(likedMsgs).add(id);
    setLikedMsgs(newLiked);
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, reactions: m.reactions + 1 } : m))
    );

    try {
      const { error } = await supabase
        .from("guestbook")
        .update({ reactions: currentReactions + 1 })
        .eq("id", id);

      if (error) throw error;
    } catch (err) {
      console.error("Supabase update reaction failed", err);
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, reactions: m.reactions - 1 } : m))
      );
      const revertedLikes = new Set(likedMsgs);
      revertedLikes.delete(id);
      setLikedMsgs(revertedLikes);
    }
  };

  return (
    <div className="w-full h-full studio-bento-card overflow-hidden flex flex-col relative">
      {/* Studio Header */}
      <div className="px-3.5 sm:px-5 py-2.5 sm:py-3.5 border-b border-border bg-card flex items-center justify-between gap-2.5 shrink-0">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-[9px] sm:rounded-[11px] bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] flex items-center justify-center shrink-0">
            <MessageSquare size={13} />
          </span>
          <div className="min-w-0">
            <h3 className="font-heading text-xs sm:text-[14px] font-extrabold text-foreground leading-tight m-0 truncate">
              {t("Public Guestbook")}
            </h3>
            <p className="text-[10.5px] sm:text-[11px] text-muted-foreground truncate m-0">
              {t("Guestbook Subtitle")}
            </p>
          </div>
        </div>

        {initialLoading ? (
          <Skeleton className="h-5 w-16 rounded-full shrink-0" />
        ) : (
          <span className="px-2 sm:px-2.5 py-0.5 rounded-full text-[10.5px] sm:text-[11px] font-semibold studio-badge-accent shrink-0">
            {messages.length} Notes
          </span>
        )}
      </div>

      {/* Messages Feed */}
      <div className="flex-1 min-h-0 overflow-y-auto studio-bento-scroll p-2.5 sm:p-4 space-y-2 sm:space-y-2.5 bg-secondary/55">
        {initialLoading ? (
          <GuestbookMessagesSkeleton count={3} />
        ) : messages.length === 0 ? (
          <div className="text-center py-12 text-xs text-muted-foreground flex flex-col items-center gap-2">
            <MessageSquare className="opacity-30 mb-1" size={30} />
            <span className="font-semibold">{t("No messages yet")}</span>
          </div>
        ) : (
          messages.map((m) => {
            const { name: cleanName, avatarId } = parseNameAndAvatar(m.name, m.id);
            const liked = likedMsgs.has(m.id);

            return (
              <motion.div
                key={m.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 sm:p-3.5 rounded-[16px] bg-card border border-border shadow-2xs group/msg space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <GenzAvatar
                      avatarId={avatarId}
                      size={30}
                      className="rounded-full border border-border shrink-0"
                    />
                    <span className="font-heading text-xs sm:text-[13.5px] font-bold text-foreground truncate">
                      {cleanName}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground shrink-0">
                    {new Date(m.created_at).toLocaleDateString()}
                  </span>
                </div>

                <p className="text-xs sm:text-[13px] text-foreground/90 leading-relaxed whitespace-pre-wrap m-0">
                  {m.text}
                </p>

                {/* Admin Reply */}
                {m.reply && (
                  <div className="p-3 rounded-[16px] bg-secondary border border-border text-xs space-y-1.5">
                    <div className="flex items-center gap-2">
                      <div
                        className="rounded-full p-[1.5px] shrink-0 shadow-2xs"
                        style={{
                          background: "linear-gradient(135deg, #f59e0b 0%, #fbbf24 50%, #2875fb 100%)",
                        }}
                      >
                        <KingRakha size={26} className="rounded-full block" />
                      </div>
                      <span className="text-xs font-extrabold text-foreground flex items-center gap-1">
                        <span>Rakha</span>
                        <BadgeCheck
                          size={14}
                          className="shrink-0"
                          style={{ color: "#ffffff", fill: "#0095F6" }}
                        />
                      </span>
                    </div>
                    <p className="text-muted-foreground leading-relaxed m-0 pl-1">
                      {m.reply}
                    </p>
                  </div>
                )}

                {/* Reaction Pill */}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleReaction(m.id, m.reactions || 0)}
                    className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                      liked
                        ? "bg-rose-500/10 border-rose-500/35 text-rose-600 dark:text-rose-400"
                        : "bg-secondary border-border text-muted-foreground hover:text-rose-500"
                    }`}
                  >
                    <Heart
                      size={11}
                      fill={liked ? "currentColor" : "none"}
                    />
                    <span>{m.reactions || 0}</span>
                  </button>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Composer Footer */}
      <div className="p-2.5 sm:p-3.5 border-t border-border bg-card shrink-0 relative z-10">
        <form onSubmit={handleSubmit} className="space-y-1.5 sm:space-y-2">
          <div className="flex gap-2 items-center">
            {/* Avatar Trigger */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setShowSelector(!showSelector)}
                className="relative p-0.5 rounded-full border border-border bg-secondary transition-transform hover:scale-105 cursor-pointer"
                title="Pilih Avatar"
              >
                <GenzAvatar avatarId={selectedAvatar} size={32} className="rounded-full" />
                <span
                  className="absolute -bottom-0.5 -right-0.5 text-white p-0.5 rounded-full border border-card"
                  style={{ backgroundColor: "var(--p-accent)" }}
                >
                  <Plus size={9} className="stroke-[3]" />
                </span>
              </button>

              <AnimatePresence>
                {showSelector && (
                  <>
                    <div
                      className="fixed inset-0 z-40 bg-transparent cursor-default"
                      onClick={() => setShowSelector(false)}
                    />
                    <motion.div
                      initial={{ scale: 0.92, opacity: 0, y: 10 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      exit={{ scale: 0.92, opacity: 0, y: 10 }}
                      transition={{ type: "spring", damping: 20, stiffness: 280 }}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute bottom-11 left-0 z-50 w-[224px] sm:w-[242px] p-2.5 bg-card border border-border rounded-[20px] shadow-xl space-y-2"
                    >
                      <div className="flex items-center justify-between px-1">
                        <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold text-foreground">
                          <Sparkles size={11} style={{ color: "var(--p-accent)" }} />
                          <span>Pilih Maskot 3D</span>
                        </span>
                        <span className="text-[9.5px] font-semibold text-muted-foreground">
                          {AVATAR_LIST.length} Buddy
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        {AVATAR_LIST.map((av) => {
                          const isSelected = selectedAvatar === av.id;

                          return (
                            <button
                              key={av.id}
                              type="button"
                              onClick={() => {
                                setSelectedAvatar(av.id);
                                setShowSelector(false);
                              }}
                              className={`relative flex flex-col items-center gap-1 p-1.5 rounded-[14px] border transition-all cursor-pointer ${
                                isSelected
                                  ? "bg-secondary border-foreground/70 shadow-2xs"
                                  : "bg-secondary/45 border-border hover:border-foreground/30 hover:bg-secondary"
                              }`}
                              title={`${av.name} • ${av.tagline}`}
                            >
                              {isSelected && (
                                <span
                                  className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full text-white flex items-center justify-center shadow-2xs z-10"
                                  style={{ backgroundColor: "var(--p-accent)" }}
                                >
                                  <Check size={8.5} strokeWidth={3} />
                                </span>
                              )}
                              <GenzAvatar
                                avatarId={av.id}
                                size={36}
                                className="rounded-full border border-card shadow-2xs"
                              />
                              <span className="text-[10px] font-bold text-foreground leading-none truncate max-w-full">
                                {av.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("Your Name")}
              className="flex-1 min-w-0 h-9 sm:h-10 bg-secondary border border-border rounded-full px-3.5 sm:px-4 text-xs font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground transition-colors"
              required
              maxLength={30}
            />

            <button
              type="submit"
              disabled={loading || !name.trim() || !text.trim()}
              className="studio-btn-obsidian h-9 sm:h-10 px-3 sm:px-4 text-xs disabled:opacity-50 cursor-pointer shrink-0"
            >
              {loading ? <Loader2 size={13} className="animate-spin" /> : <Send size={12.5} />}
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("Leave a message placeholder")}
            className="w-full bg-secondary border border-border rounded-xl py-2 px-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground resize-none h-12 sm:h-14 transition-colors"
            required
            maxLength={200}
          />
        </form>
      </div>
    </div>
  );
}
