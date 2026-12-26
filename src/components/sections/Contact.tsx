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
      bgColor: "bg-card border-blue-500/20 hover:border-blue-500/50 shadow-lg shadow-blue-500/5",
      textColor: "text-foreground",
      iconColor: "text-blue-500",
      btnBg: "bg-blue-600 hover:bg-blue-700 text-white font-bold",
      port: "PORT_443",
      ping: "28ms",
      uptime: "99.98%",
      colSpan: "col-span-1 md:col-span-2",
    },
    {
      id: "github",
      title: t("Github Title"),
      desc: t("Github Desc"),
      url: "https://github.com/Couraa0",
      btnText: t("Github Btn"),
      icon: Github,
      bgColor: "bg-card border-slate-500/20 hover:border-slate-500/50 shadow-lg shadow-slate-500/5",
      textColor: "text-foreground",
      iconColor: "text-slate-600 dark:text-slate-300",
      btnBg: "bg-slate-800 dark:bg-slate-200 hover:bg-slate-900 text-white dark:text-black font-bold",
      port: "PORT_22",
      ping: "41ms",
      uptime: "100.00%",
      colSpan: "col-span-1",
    },
    {
      id: "instagram",
      title: t("Instagram Title"),
      desc: t("Instagram Desc"),
      url: "https://www.instagram.com/couraa0",
      btnText: t("Instagram Btn"),
      icon: Instagram,
      bgColor: "bg-card border-purple-500/20 hover:border-purple-500/50 shadow-lg shadow-purple-500/5",
      textColor: "text-foreground",
      iconColor: "text-purple-500",
      btnBg: "bg-indigo-600 hover:bg-indigo-700 text-white font-bold",
      port: "PORT_8080",
      ping: "56ms",
      uptime: "99.85%",
      colSpan: "col-span-1",
    },
    {
      id: "gmail",
      title: t("Email Title"),
      desc: t("Email Desc"),
      url: "mailto:muhammadrakhasyamputra@gmail.com",
      btnText: t("Email Btn"),
      icon: Mail,
      bgColor: "bg-card border-sky-500/20 hover:border-sky-500/50 shadow-lg shadow-sky-500/5",
      textColor: "text-foreground",
      iconColor: "text-sky-500",
      btnBg: "bg-sky-600 hover:bg-sky-700 text-white font-bold",
      port: "PORT_25",
      ping: "19ms",
      uptime: "99.99%",
      colSpan: "col-span-1 md:col-span-2",
    },
  ];

  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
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
    const sentAt = new Date().toLocaleString("id-ID", {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "Asia/Jakarta",
    }) + " WIB";

    try {
      // 1. Simpan ke Supabase `contact_messages` (tanpa .select() agar anonim tidak kena RLS)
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

      // 2. Kirim ke email Rakha via EmailJS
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
        throw mailed.error || saved.error || new Error("Gagal menyimpan & mengirim pesan.");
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
    <section id="contact" className="py-24 bg-background relative z-10 text-left">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">

        {/* Header */}
        <SectionHeader
          icon={<Mail size={22} />}
          title={t("Contact")}
          subtitle={t("Contact Subtitle")}
          mascotSrc="/Coura- Love.webp"
          mascotAlt="Coura mascot showing love"
          accentGradient="from-sky-500 to-indigo-600"
          className="mb-8 sm:mb-10"
        />

        {/* Console split view */}
        <div className="grid lg:grid-cols-12 gap-8 max-w-6xl mx-auto items-stretch">

          {/* LEFT SIDE: Port sockets (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-500">
              SOCIAL_PORT_CONNECTIONS
            </h3>

            {socialLinks.map((link) => {
              const Icon = link.icon;
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Visit my ${link.title}`}
                  className={`${link.colSpan} ${link.bgColor} p-5 rounded-2xl border ${link.textColor} relative overflow-hidden group hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between`}
                  style={{ minHeight: "150px" }}
                >
                  <div className="relative z-10 w-full">
                    {/* Socket Port Code Header */}
                    <div className="flex justify-between items-center mb-3">
                      <span className="font-mono text-[9px] text-slate-400 font-bold bg-muted/60 p-1 px-1.5 border border-border/40 rounded">
                        {link.port}
                      </span>

                      {/* Live port stats */}
                      <div className="flex items-center gap-2 font-mono text-[8px] text-slate-500 font-bold">
                        <span>LATENCY: {link.ping}</span>
                        <span>UPTIME: {link.uptime}</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mb-2">
                      <Icon className={`w-5 h-5 ${link.iconColor} shrink-0`} aria-hidden="true" />
                      <h4 className="font-bold text-base leading-none">{link.title}</h4>
                    </div>

                    <p className="text-muted-foreground text-xs mb-5 line-clamp-2 leading-relaxed">
                      {link.desc}
                    </p>
                  </div>

                  <div className="relative z-10">
                    <span className={`${link.btnBg} text-[10px] font-bold py-1.5 px-3 rounded-lg transition-colors duration-200 inline-flex items-center gap-1.5`}>
                      {link.btnText}
                      <ExternalLink size={12} aria-hidden="true" />
                    </span>
                  </div>
                </a>
              );
            })}
          </div>

          {/* RIGHT SIDE: Guestbook (7 cols) */}
          <div className="lg:col-span-7 relative h-[600px] lg:h-auto lg:min-h-0">
            <div className="w-full h-full lg:absolute lg:inset-0">
              <GuestbookFeed />
            </div>
          </div>

        </div>

        {/* Modern Private Email Form Section */}
        <AnimatedSection delay={0.2}>
          <div className="mt-16 pt-12 border-t border-border/60 max-w-6xl mx-auto">
            <div className="rounded-[28px] border border-sky-200/70 dark:border-sky-900/60 bg-card shadow-[0_20px_60px_-28px_rgba(2,132,199,0.28)] overflow-hidden grid lg:grid-cols-12">

              {/* LEFT INFO PANEL (Sky Gradient + Coura Mascot) */}
              <div className="lg:col-span-5 relative p-7 sm:p-8 bg-gradient-to-br from-sky-500 via-sky-600 to-indigo-600 text-white flex flex-col justify-between gap-6 overflow-hidden">
                {/* Ambient glow & subtle dot pattern */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage: "radial-gradient(rgba(255,255,255,0.85) 1px, transparent 1px)",
                    backgroundSize: "18px 18px",
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-16 -right-12 w-56 h-56 rounded-full bg-white/15 blur-2xl"
                />

                <div className="relative z-10 space-y-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/18 border border-white/25 backdrop-blur-sm text-[11px] font-bold">
                    <Sparkles size={12} />
                    {isID ? "Direct & Privat" : "Direct & Private"}
                  </span>

                  <div className="space-y-2">
                    <h3 className="font-heading text-2xl sm:text-[28px] font-extrabold leading-tight tracking-tight">
                      {t("Send Private Email")}
                    </h3>
                    <p className="text-sky-50/90 text-xs sm:text-sm leading-relaxed">
                      {t("Email Form Desc")}
                    </p>
                  </div>

                  {/* Quick contact meta pills */}
                  <div className="space-y-2.5 pt-2 text-xs">
                    <div className="flex items-center gap-2.5 bg-white/12 border border-white/15 rounded-2xl px-3.5 py-2.5 backdrop-blur-sm">
                      <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                        <Mail size={14} />
                      </span>
                      <span className="font-medium truncate">muhammadrakhasyamputra@gmail.com</span>
                    </div>

                    <div className="flex items-center gap-2.5 bg-white/12 border border-white/15 rounded-2xl px-3.5 py-2.5 backdrop-blur-sm">
                      <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                        <Clock size={14} />
                      </span>
                      <span className="font-medium">
                        {isID ? "Estimasi balasan < 24 jam" : "Typical reply < 24 hours"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 bg-white/12 border border-white/15 rounded-2xl px-3.5 py-2.5 backdrop-blur-sm">
                      <span className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                        <MapPin size={14} />
                      </span>
                      <span className="font-medium">Bekasi, Indonesia (WIB)</span>
                    </div>
                  </div>
                </div>

                {/* Coura Mascot Footer Card */}
                <div className="relative z-10 flex items-center gap-3 rounded-2xl bg-white/15 border border-white/20 backdrop-blur-md p-3">
                  <motion.img
                    src="/Coura - Halo.webp"
                    alt="Coura mascot waving"
                    className="w-16 h-16 object-contain drop-shadow-md shrink-0 select-none"
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
                    draggable={false}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold leading-snug">
                      {isID ? "Hai! Coura siap bantu sampaikan pesanmu" : "Hi! Coura will deliver your note"}
                    </p>
                    <p className="text-[11px] text-sky-100/90 mt-0.5 flex items-center gap-1">
                      <ShieldCheck size={12} className="shrink-0" />
                      {isID ? "Tersimpan aman di email & inbox" : "Sent to email & private inbox"}
                    </p>
                  </div>
                </div>
              </div>

              {/* RIGHT FORM PANEL */}
              <div className="lg:col-span-7 p-6 sm:p-8 bg-card flex flex-col justify-between">
                <form onSubmit={handleSubmit} className="space-y-5 h-full flex flex-col justify-between">
                  <div className="space-y-4">
                    {/* Quick Topic Chips */}
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <Tag size={12} className="text-sky-500" />
                        {isID ? "Pilih Topik Cepat" : "Quick Topic"}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {quickTopics.map((topic) => {
                          const active = form.subject === topic;
                          return (
                            <button
                              key={topic}
                              type="button"
                              onClick={() => setForm((prev) => ({ ...prev, subject: topic }))}
                              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                                active
                                  ? "bg-sky-600 text-white border-sky-600 shadow-sm shadow-sky-600/20"
                                  : "bg-sky-50/70 dark:bg-sky-950/30 text-sky-700 dark:text-sky-300 border-sky-200/80 dark:border-sky-800/60 hover:border-sky-400"
                              }`}
                            >
                              {topic}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Name & Email 2-col row */}
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="user_name"
                          className="text-xs font-bold text-foreground flex items-center gap-1"
                        >
                          {isID ? "Nama Lengkap" : "Full Name"}
                          <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                          <User
                            size={15}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                          />
                          <Input
                            required
                            id="user_name"
                            name="user_name"
                            autoComplete="name"
                            placeholder={isID ? "Contoh: Budi Santoso" : "e.g. Alex Morgan"}
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            className="h-11 pl-10 pr-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-900/50 border-border/80 focus-visible:ring-4 focus-visible:ring-sky-500/15 focus-visible:border-sky-500 focus-visible:ring-offset-0 text-sm"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="user_email"
                          className="text-xs font-bold text-foreground flex items-center gap-1"
                        >
                          {isID ? "Alamat Email" : "Email Address"}
                          <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                          <Mail
                            size={15}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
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
                            className="h-11 pl-10 pr-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-900/50 border-border/80 focus-visible:ring-4 focus-visible:ring-sky-500/15 focus-visible:border-sky-500 focus-visible:ring-offset-0 text-sm"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Phone / WhatsApp & Subject 2-col row */}
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="user_phone"
                          className="text-xs font-bold text-foreground flex items-center justify-between gap-2"
                        >
                          <span>{isID ? "No. Telepon / WhatsApp" : "Phone / WhatsApp"}</span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            {isID ? "Opsional" : "Optional"}
                          </span>
                        </label>
                        <div className="relative">
                          <Phone
                            size={15}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                          />
                          <Input
                            id="user_phone"
                            name="user_phone"
                            type="tel"
                            autoComplete="tel"
                            placeholder="0812-3456-7890"
                            value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            className="h-11 pl-10 pr-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-900/50 border-border/80 focus-visible:ring-4 focus-visible:ring-sky-500/15 focus-visible:border-sky-500 focus-visible:ring-offset-0 text-sm"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="subject"
                          className="text-xs font-bold text-foreground flex items-center gap-1"
                        >
                          {isID ? "Subjek Pesan" : "Subject"}
                          <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                          <MessageSquare
                            size={15}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                          />
                          <Input
                            required
                            id="subject"
                            name="subject"
                            placeholder={isID ? "Perihal pesan Anda" : "What is this about?"}
                            value={form.subject}
                            onChange={(e) => setForm({ ...form, subject: e.target.value })}
                            className="h-11 pl-10 pr-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-900/50 border-border/80 focus-visible:ring-4 focus-visible:ring-sky-500/15 focus-visible:border-sky-500 focus-visible:ring-offset-0 text-sm"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Message Textarea */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="message"
                          className="text-xs font-bold text-foreground flex items-center gap-1"
                        >
                          {isID ? "Isi Pesan" : "Message"}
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
                        className="min-h-[140px] p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-900/50 border-border/80 focus-visible:ring-4 focus-visible:ring-sky-500/15 focus-visible:border-sky-500 focus-visible:ring-offset-0 text-sm resize-none leading-relaxed"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2 space-y-2.5">
                    <button
                      type="submit"
                      disabled={status === "sending" || status === "success"}
                      className={`w-full h-12 rounded-2xl text-white text-sm font-extrabold transition-all shadow-lg active:scale-[0.99] disabled:opacity-80 disabled:pointer-events-none relative overflow-hidden flex items-center justify-center gap-2 ${
                        status === "success"
                          ? "bg-emerald-600 shadow-emerald-600/25"
                          : "bg-gradient-to-r from-sky-500 via-sky-600 to-indigo-600 hover:brightness-110 shadow-sky-600/25"
                      }`}
                    >
                      {status === "sending" ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>{t("Sending...") || "Mengirim pesan..."}</span>
                        </>
                      ) : status === "success" ? (
                        <>
                          <CheckCircle2 size={17} />
                          <span>{isID ? "Pesan Berhasil Terkirim!" : "Message Sent Successfully!"}</span>
                        </>
                      ) : (
                        <>
                          <Send size={15} />
                          <span>{isID ? "Kirim Pesan Sekarang" : "Send Message Now"}</span>
                        </>
                      )}
                    </button>

                    <p className="text-[11px] text-center text-muted-foreground">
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
