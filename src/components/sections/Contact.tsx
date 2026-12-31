import { useState } from "react";
import {
  Mail,
  Instagram,
  Linkedin,
  Github,
  ExternalLink,
  Loader2,
  User,
  Phone,
  MessageSquare,
  Send,
  CheckCircle2,
  Sparkles,
  Clock,
  ShieldCheck,
  MapPin,
  Tag,
} from "lucide-react";
import AnimatedSection from "@/components/common/AnimatedSection";
import SectionHeader from "@/components/common/SectionHeader";
import ScrollSectionConnector, {
  CardPairConnector,
} from "@/components/common/ScrollSectionConnector";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import emailjs from "@emailjs/browser";
import { EMAILJS_CONFIG, getRateLimitSecondsLeft, markSent } from "@/lib/emailjs";
import { toast } from "sonner";
import GuestbookFeed from "@/components/sections/GuestbookFeed";
import { motion } from "framer-motion";
import { logActivity } from "@/lib/logger";
import { createContactMessage, normalizeWhatsAppNumber } from "@/lib/supabase";

const QUICK_TOPICS_ID = [
  "Tawaran Proyek",
  "Kolaborasi",
  "Peluang Kerja",
  "Diskusi & Sapa",
];

const QUICK_TOPICS_EN = [
  "Project Inquiry",
  "Collaboration",
  "Job Opportunity",
  "Just Say Hi",
];

const Contact = () => {
  const { t, i18n } = useTranslation();
  const isID = i18n.language?.startsWith("id");
  const quickTopics = isID ? QUICK_TOPICS_ID : QUICK_TOPICS_EN;

  const socialLinks = [
    {
      id: "linkedin",
      title: t("LinkedIn Title"),
      desc: t("LinkedIn Desc"),
      url: "https://www.linkedin.com/in/rakha05/",
      btnText: t("LinkedIn Btn"),
      icon: Linkedin,
      badge: "Professional",
      iconBg: "#0A66C2",
      isHighlight: true,
    },
    {
      id: "github",
      title: t("Github Title"),
      desc: t("Github Desc"),
      url: "https://github.com/Couraa0",
      btnText: t("Github Btn"),
      icon: Github,
      badge: "Open Source",
      iconBg: "#18181b",
      isHighlight: false,
    },
    {
      id: "instagram",
      title: t("Instagram Title"),
      desc: t("Instagram Desc"),
      url: "https://www.instagram.com/couraa0",
      btnText: t("Instagram Btn"),
      icon: Instagram,
      badge: "Social",
      iconBg: "#e11d48",
      isHighlight: false,
    },
    {
      id: "gmail",
      title: t("Email Title"),
      desc: t("Email Desc"),
      url: "mailto:muhammadrakhasyamputra@gmail.com",
      btnText: t("Email Btn"),
      icon: Mail,
      badge: "Direct Mail",
      iconBg: "#ff5724",
      isHighlight: false,
    },
  ];

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "success">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const waitSeconds = getRateLimitSecondsLeft();
    if (waitSeconds > 0) {
      const minutes = Math.floor(waitSeconds / 60);
      const seconds = waitSeconds % 60;
      const timeString = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;

      toast.warning(t("Wait") || "Mohon tunggu sebentar", {
        description: t("Wait cooldown", { time: timeString }),
      });
      return;
    }

    setStatus("sending");
    const loadingToast = toast.loading(t("Sending...") || "Mengirim pesan Anda...");

    const cleanName = form.name.trim();
    const cleanEmail = form.email.trim();
    const cleanPhone = form.phone.trim();
    const cleanSubject = form.subject.trim();
    const cleanMessage = form.message.trim();
    const waNumber = normalizeWhatsAppNumber(cleanPhone);
    const sentAt =
      new Date().toLocaleString("id-ID", {
        dateStyle: "long",
        timeStyle: "short",
        timeZone: "Asia/Jakarta",
      }) + " WIB";

    try {
      const saveResult = createContactMessage({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone || null,
        subject: cleanSubject || null,
        message: cleanMessage,
      }).then(
        () => ({ ok: true as const }),
        (dbErr: unknown) => {
          console.error("Failed to save contact message to Supabase:", dbErr);
          return { ok: false as const, error: dbErr };
        }
      );

      const emailResult = emailjs
        .send(
          EMAILJS_CONFIG.serviceId,
          EMAILJS_CONFIG.templateId,
          {
            from_name: cleanName,
            to_name: "Muhammad Rakha Syamputra",
            user_name: cleanName,
            name: cleanName,
            from_email: cleanEmail,
            user_email: cleanEmail,
            email: cleanEmail,
            phone: cleanPhone || "Tidak dicantumkan",
            whatsapp_url: waNumber
              ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
                  `Halo ${cleanName}, terima kasih sudah menghubungi saya melalui portofolio mrakha.my.id${
                    cleanSubject ? ` terkait "${cleanSubject}"` : ""
                  }.`
                )}`
              : `mailto:${encodeURIComponent(cleanEmail)}?subject=${encodeURIComponent(
                  cleanSubject ? `Re: ${cleanSubject}` : "Balasan dari Muhammad Rakha Syamputra"
                )}`,
            has_phone_label: waNumber ? "Balas via WhatsApp" : "Balas via Email",
            sent_at: sentAt,
            reply_to: cleanEmail,
            subject: cleanSubject || "Pesan Baru dari Portofolio mrakha.my.id",
            message: cleanMessage,
          },
          {
            publicKey: EMAILJS_CONFIG.publicKey,
          }
        )
        .then(
          () => ({ ok: true as const }),
          (mailErr: unknown) => {
            console.error("Failed to send email via EmailJS:", mailErr);
            return { ok: false as const, error: mailErr };
          }
        );

      const [saved, mailed] = await Promise.all([saveResult, emailResult]);

      if (!saved.ok && !mailed.ok) {
        const mailFailure = "error" in mailed ? mailed.error : null;
        const saveFailure = "error" in saved ? saved.error : null;
        throw mailFailure || saveFailure || new Error("Gagal menyimpan & mengirim pesan.");
      }

      markSent();
      setStatus("success");

      logActivity({
        category: "FORM",
        level: saved.ok && mailed.ok ? "SUCCESS" : "WARNING",
        action: "Pengiriman Formulir Kontak",
        details: `Pengirim: ${cleanName} (${cleanEmail})${
          cleanPhone ? ` | Telp: ${cleanPhone}` : ""
        } | Subjek: ${cleanSubject || "Tanpa Subjek"} | DB: ${saved.ok ? "OK" : "FAIL"} | Email: ${
          mailed.ok ? "OK" : "FAIL"
        }`,
        page_url: window.location.pathname,
      });

      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
      toast.dismiss(loadingToast);
      toast.success(t("Success!") || "Pesan Terkirim!", {
        description:
          saved.ok && mailed.ok
            ? isID
              ? "Pesan Anda sudah masuk ke email & inbox admin saya."
              : "Your message has been delivered to my email and private inbox."
            : saved.ok
              ? isID
                ? "Pesan Anda tersimpan di inbox admin saya."
                : "Your message was saved to my private inbox."
              : t("Success Desc") || "Pesan Anda telah berhasil dikirim ke email saya.",
      });
      setTimeout(() => setStatus("idle"), 3500);
    } catch (error: unknown) {
      console.error("Failed to send contact message:", error);
      const errObj = error as { text?: string; message?: string } | null;
      logActivity({
        category: "FORM",
        level: "ERROR",
        action: "Gagal Mengirim Formulir Kontak",
        details: `Pengirim: ${cleanName} (${cleanEmail}) | Error: ${
          errObj?.text || errObj?.message || "Contact submit error"
        }`,
        page_url: window.location.pathname,
      });
      toast.dismiss(loadingToast);
      toast.error(t("Form fail") || "Gagal mengirim", {
        description:
          t("Database connection error") ||
          "Terjadi kesalahan pada server. Silakan coba lagi nanti.",
      });
      setStatus("idle");
    }
  };

  return (
    <section
      id="contact"
      className="studio-page-ambient pt-[84px] sm:pt-24 lg:pt-[104px] pb-8 sm:pb-16 relative z-10 text-left"
    >
      <div className="container mx-auto px-3.5 sm:px-6 max-w-6xl relative z-10">
        <SectionHeader
          icon={<Mail size={18} />}
          title={t("Contact")}
          subtitle={t("Contact Subtitle")}
          mascotSrc="/Coura- Love.webp"
          mascotAlt="Coura mascot showing love"
          className="mb-4 sm:mb-7"
        />

        {/* Top 12-Col Bento Workspace: Symmetrical Direct Channels + Public Guestbook */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 max-w-6xl mx-auto items-stretch">
          {/* LEFT SIDE: Unified Enclosed Direct Channels Bento Card (2x2 Compact Grid on Mobile, 4 Rows on Desktop) */}
          <div className="lg:col-span-5 studio-bento-card p-3 sm:p-5 flex flex-col justify-between lg:h-[540px]">
            <div className="flex items-center justify-between gap-2 pb-2.5 sm:pb-3 mb-2.5 sm:mb-3 border-b border-border shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-[9px] sm:rounded-[10px] bg-secondary border border-border flex items-center justify-center shrink-0">
                  <Sparkles size={12} style={{ color: "var(--p-accent)" }} />
                </span>
                <span className="font-heading text-xs sm:text-[13.5px] font-extrabold text-foreground truncate">
                  {isID ? "Kanal Kontak Langsung" : "Direct Channels"}
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-0.5 rounded-full text-[10px] sm:text-[10.5px] font-semibold bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Online</span>
              </span>
            </div>

            <div className="flex-1 grid grid-cols-2 lg:grid-cols-1 gap-2 sm:gap-2.5 content-between">
              {socialLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <a
                    key={link.id}
                    href={link.url}
                    target={link.url.startsWith("mailto:") ? undefined : "_blank"}
                    rel={link.url.startsWith("mailto:") ? undefined : "noreferrer"}
                    aria-label={`Visit my ${link.title}`}
                    className="studio-subcard hover:border-foreground/20 p-2.5 sm:p-3.5 flex flex-col justify-between gap-2 group transition-all min-w-0"
                  >
                    <div className="flex items-center sm:items-start justify-between gap-1.5 sm:gap-2.5">
                      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                        <span
                          className="w-8 h-8 sm:w-9 sm:h-9 rounded-[10px] sm:rounded-[13px] text-white flex items-center justify-center shrink-0 shadow-2xs"
                          style={{ backgroundColor: link.iconBg }}
                        >
                          <Icon size={14} aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-heading font-bold text-xs sm:text-[13.5px] text-foreground leading-tight truncate m-0">
                              {link.title}
                            </h4>
                            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[9.5px] font-semibold bg-card border border-border text-muted-foreground shrink-0">
                              {link.badge}
                            </span>
                          </div>
                          <p className="text-muted-foreground text-[10.5px] sm:text-[11.5px] line-clamp-1 leading-snug mt-0.5 m-0">
                            <span className="sm:hidden">{link.badge}</span>
                            <span className="hidden sm:inline">{link.desc}</span>
                          </p>
                        </div>
                      </div>

                      <span
                        className={`w-6 h-6 sm:w-auto sm:h-auto sm:px-2.5 sm:py-1 rounded-full text-[10.5px] font-semibold inline-flex items-center justify-center gap-1 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                          link.isHighlight
                            ? "studio-btn-accent"
                            : "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)]"
                        }`}
                      >
                        <span className="hidden xl:inline">{link.btnText}</span>
                        <ExternalLink size={10} aria-hidden="true" />
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2.5 sm:pt-3 mt-2.5 sm:mt-3 border-t border-border text-[10.5px] sm:text-[11px] text-muted-foreground shrink-0">
              <span>{isID ? "Respon rata-rata < 24 jam" : "Avg. response < 24 hours"}</span>
              <span className="font-semibold text-foreground">Bekasi, ID (WIB)</span>
            </div>
          </div>

          {/* Card-to-Card Bridge Connecting Direct Channels & Guestbook */}
          <CardPairConnector desktopSplitPct={41.67} />

          {/* RIGHT SIDE: Identical Height Studio Guestbook Bento */}
          <div className="lg:col-span-7 h-[420px] sm:h-[510px] lg:h-[540px]">
            <GuestbookFeed />
          </div>
        </div>

        {/* Connected Bridge Merging Top Dual Cards into Private Email Form */}
        <ScrollSectionConnector variant="converge" className="mt-1.5 sm:mt-2.5" />

        {/* Executive Private Email Form Bento Card */}
        <AnimatedSection delay={0.14}>
          <div className="mt-1 sm:mt-2 max-w-6xl mx-auto">
            <div className="studio-bento-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* LEFT INFO PANEL: Matte Obsidian VIP Card */}
              <div className="lg:col-span-5 relative p-4 sm:p-7 bg-[#18181b] text-white flex flex-col justify-between gap-3.5 sm:gap-5 overflow-hidden">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-20 -right-16 w-64 h-64 rounded-full blur-3xl opacity-30"
                  style={{ background: "var(--p-accent)" }}
                />

                <div className="relative z-10 space-y-3.5">
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10.5px] font-bold"
                    style={{
                      background: "var(--p-accent-gradient)",
                      color: "var(--p-accent-on)",
                    }}
                  >
                    <Sparkles size={11} />
                    <span>{isID ? "Direct & Privat" : "Direct & Private"}</span>
                  </span>

                  <div className="space-y-1.5">
                    <h3 className="font-heading text-lg sm:text-xl lg:text-[22px] font-extrabold leading-snug tracking-tight text-white m-0">
                      {t("Send Private Email")}
                    </h3>
                    <p className="text-zinc-300 text-xs sm:text-[13px] leading-relaxed m-0">
                      {t("Email Form Desc")}
                    </p>
                  </div>

                  <div className="space-y-2 pt-1 text-xs">
                    <div className="flex items-center gap-2.5 bg-white/[0.07] border border-white/10 rounded-[15px] px-3 py-2">
                      <span className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Mail size={13} />
                      </span>
                      <span className="font-medium truncate text-zinc-100 text-[11.5px] sm:text-xs">
                        muhammadrakhasyamputra@gmail.com
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 bg-white/[0.07] border border-white/10 rounded-[15px] px-3 py-2">
                      <span className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <Clock size={13} />
                      </span>
                      <span className="font-medium text-zinc-100 text-[11.5px] sm:text-xs">
                        {isID ? "Estimasi balasan < 24 jam" : "Typical reply < 24 hours"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 bg-white/[0.07] border border-white/10 rounded-[15px] px-3 py-2">
                      <span className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                        <MapPin size={13} />
                      </span>
                      <span className="font-medium text-zinc-100 text-[11.5px] sm:text-xs">
                        Bekasi, Indonesia (WIB)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Coura Mascot Footer Card */}
                <div className="relative z-10 flex items-center gap-3 rounded-[18px] bg-white/[0.08] border border-white/12 p-2.5">
                  <motion.img
                    src="/Coura - Halo.webp"
                    alt="Coura mascot waving"
                    className="w-11 h-11 object-contain drop-shadow-md shrink-0 select-none"
                    animate={{ y: [0, -3, 0] }}
                    transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
                    draggable={false}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold leading-snug text-white m-0">
                      {isID
                        ? "Hai! Coura siap bantu sampaikan pesanmu"
                        : "Hi! Coura will deliver your note"}
                    </p>
                    <p className="text-[11px] text-zinc-300 mt-0.5 flex items-center gap-1 m-0">
                      <ShieldCheck size={11} className="shrink-0 text-emerald-400" />
                      <span className="truncate">
                        {isID
                          ? "Tersimpan aman di email & inbox"
                          : "Sent to email & private inbox"}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* RIGHT FORM PANEL */}
              <div className="lg:col-span-7 p-4 sm:p-7 bg-card flex flex-col justify-between">
                <form
                  onSubmit={handleSubmit}
                  className="space-y-3.5 sm:space-y-4 h-full flex flex-col justify-between"
                >
                  <div className="space-y-3 sm:space-y-3.5">
                    {/* Quick Topic Chips */}
                    <div className="space-y-1.5">
                      <p className="text-[10.5px] sm:text-[11px] font-bold text-muted-foreground flex items-center gap-1.5 m-0">
                        <Tag size={11.5} style={{ color: "var(--p-accent)" }} />
                        <span>{isID ? "Pilih Topik Cepat" : "Quick Topic"}</span>
                      </p>
                      <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 flex-nowrap">
                        {quickTopics.map((topic) => {
                          const active = form.subject === topic;
                          return (
                            <button
                              key={topic}
                              type="button"
                              onClick={() => setForm((prev) => ({ ...prev, subject: topic }))}
                              className={`px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-[11.5px] font-semibold border transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                                active
                                  ? "bg-[var(--p-obsidian)] text-[var(--p-obsidian-on)] border-transparent shadow-2xs"
                                  : "bg-secondary text-muted-foreground border-border hover:text-foreground"
                              }`}
                            >
                              {topic}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Name & Email */}
                    <div className="grid sm:grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <label
                          htmlFor="user_name"
                          className="text-xs font-semibold text-foreground flex items-center gap-1"
                        >
                          <span>{isID ? "Nama Lengkap" : "Full Name"}</span>
                          <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                          <User
                            size={14}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                          />
                          <Input
                            required
                            id="user_name"
                            name="user_name"
                            autoComplete="name"
                            placeholder={isID ? "Contoh: Budi Santoso" : "e.g. Alex Morgan"}
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            className="h-10 pl-9 pr-3.5 rounded-xl bg-secondary border-border focus-visible:ring-2 focus-visible:ring-foreground/15 focus-visible:border-foreground focus-visible:ring-offset-0 text-xs sm:text-[13px]"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="user_email"
                          className="text-xs font-semibold text-foreground flex items-center gap-1"
                        >
                          <span>{isID ? "Alamat Email" : "Email Address"}</span>
                          <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                          <Mail
                            size={14}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                          />
                          <Input
                            required
                            id="user_email"
                            name="user_email"
                            type="email"
                            autoComplete="email"
                            placeholder="nama@email.com"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            className="h-10 pl-9 pr-3.5 rounded-xl bg-secondary border-border focus-visible:ring-2 focus-visible:ring-foreground/15 focus-visible:border-foreground focus-visible:ring-offset-0 text-xs sm:text-[13px]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Phone & Subject */}
                    <div className="grid sm:grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <label
                          htmlFor="user_phone"
                          className="text-xs font-semibold text-foreground flex items-center justify-between gap-2"
                        >
                          <span>{isID ? "No. Telepon / WhatsApp" : "Phone / WhatsApp"}</span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                            {isID ? "Opsional" : "Optional"}
                          </span>
                        </label>
                        <div className="relative">
                          <Phone
                            size={14}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                          />
                          <Input
                            id="user_phone"
                            name="user_phone"
                            type="tel"
                            autoComplete="tel"
                            placeholder="0812-3456-7890"
                            value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            className="h-10 pl-9 pr-3.5 rounded-xl bg-secondary border-border focus-visible:ring-2 focus-visible:ring-foreground/15 focus-visible:border-foreground focus-visible:ring-offset-0 text-xs sm:text-[13px]"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="subject"
                          className="text-xs font-semibold text-foreground flex items-center gap-1"
                        >
                          <span>{isID ? "Subjek Pesan" : "Subject"}</span>
                          <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                          <MessageSquare
                            size={14}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                          />
                          <Input
                            required
                            id="subject"
                            name="subject"
                            placeholder={isID ? "Perihal pesan Anda" : "What is this about?"}
                            value={form.subject}
                            onChange={(e) => setForm({ ...form, subject: e.target.value })}
                            className="h-10 pl-9 pr-3.5 rounded-xl bg-secondary border-border focus-visible:ring-2 focus-visible:ring-foreground/15 focus-visible:border-foreground focus-visible:ring-offset-0 text-xs sm:text-[13px]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Message */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="message"
                          className="text-xs font-semibold text-foreground flex items-center gap-1"
                        >
                          <span>{isID ? "Isi Pesan" : "Message"}</span>
                          <span className="text-rose-500">*</span>
                        </label>
                        <span className="text-[11px] font-mono text-muted-foreground">
                          {form.message.length} / 1500
                        </span>
                      </div>
                      <Textarea
                        required
                        maxLength={1500}
                        id="message"
                        name="message"
                        placeholder={
                          isID
                            ? "Ceritakan kebutuhan proyek, tawaran kerja sama, atau pertanyaan Anda..."
                            : "Tell me about your project, collaboration idea, or question..."
                        }
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        className="min-h-[108px] p-3.5 rounded-xl bg-secondary border-border focus-visible:ring-2 focus-visible:ring-foreground/15 focus-visible:border-foreground focus-visible:ring-offset-0 text-xs sm:text-[13px] resize-none leading-relaxed"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-1 space-y-2">
                    <button
                      type="submit"
                      disabled={status === "sending" || status === "success"}
                      className={`w-full h-11 rounded-full text-xs sm:text-[13px] font-bold transition-all active:scale-[0.99] disabled:opacity-80 disabled:pointer-events-none flex items-center justify-center gap-2 cursor-pointer ${
                        status === "success"
                          ? "bg-emerald-600 text-white"
                          : "studio-btn-accent"
                      }`}
                    >
                      {status === "sending" ? (
                        <>
                          <Loader2 size={15} className="animate-spin" />
                          <span>{t("Sending...") || "Mengirim pesan..."}</span>
                        </>
                      ) : status === "success" ? (
                        <>
                          <CheckCircle2 size={16} />
                          <span>
                            {isID
                              ? "Pesan Berhasil Terkirim!"
                              : "Message Sent Successfully!"}
                          </span>
                        </>
                      ) : (
                        <>
                          <Send size={14} />
                          <span>
                            {isID ? "Kirim Pesan Sekarang" : "Send Message Now"}
                          </span>
                        </>
                      )}
                    </button>

                    <p className="text-[11px] text-center text-muted-foreground m-0">
                      {isID
                        ? "Data Anda aman & hanya digunakan untuk membalas pesan ini."
                        : "Your details stay private and are only used to reply to your message."}
                    </p>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
};

export default Contact;
