import { useState } from "react";
import { Mail, Instagram, Linkedin, Github, ExternalLink, Terminal, ShieldAlert, Cpu, Loader2, MessageSquare, Copy, Check, Sparkles } from "lucide-react";
import AnimatedSection from "./AnimatedSection";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import emailjs from "@emailjs/browser";
import { EMAILJS_CONFIG, getRateLimitSecondsLeft, markSent } from "@/lib/emailjs";
import { toast } from "sonner";
import GuestbookFeed from "./GuestbookFeed";
import { motion } from "framer-motion";
import { logActivity } from "@/lib/logger";
import SpatialTiltCard from "./SpatialTiltCard";

const Contact = () => {
  const { t } = useTranslation();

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

  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState("idle");
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText("muhammadrakhasyamputra@gmail.com");
    setCopiedEmail(true);
    toast.success("Email copied to clipboard!", {
      description: "muhammadrakhasyamputra@gmail.com",
    });
    setTimeout(() => setCopiedEmail(false), 2500);
  };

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

    try {
      await emailjs.send(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        {
          from_name: form.name,
          to_name: "Muhammad Rakha Syamputra",
          user_name: form.name,
          name: form.name,
          from_email: form.email,
          user_email: form.email,
          email: form.email,
          reply_to: form.email,
          subject: form.subject
            ? `New message: ${form.subject}`
            : "New message from your portfolio",
          message: form.message,
        },
        {
          publicKey: EMAILJS_CONFIG.publicKey,
        }
      );

      markSent();
      setStatus("success");

      logActivity({
        category: 'FORM',
        level: 'SUCCESS',
        action: 'Pengiriman Formulir Kontak',
        details: `Pengirim: ${form.name} (${form.email}) | Subjek: ${form.subject || 'Tanpa Subjek'}`,
        page_url: window.location.pathname,
      });

      setForm({ name: "", email: "", subject: "", message: "" });
      toast.dismiss(loadingToast);
      toast.success(t("Success!") || "Terkirim!", {
        description: t("Success Desc") || "Pesan Anda telah berhasil dikirim ke email saya.",
      });
      setTimeout(() => setStatus("idle"), 3000);
    } catch (error: any) {
      console.error("Failed to send email:", error);
      logActivity({
        category: 'FORM',
        level: 'ERROR',
        action: 'Gagal Mengirim Formulir Kontak',
        details: `Pengirim: ${form.name} (${form.email}) | Error: ${error?.text || error?.message || 'EmailJS error'}`,
        page_url: window.location.pathname,
      });
      toast.dismiss(loadingToast);
      toast.error(t("Form fail") || "Gagal mengirim", {
        description: t("Database connection error") || "Terjadi kesalahan pada server. Silakan coba lagi nanti.",
      });
      setStatus("idle");
    }
  };

  return (
    <section id="contact" className="py-24 bg-background relative z-10 text-left">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">

        {/* Header */}
        <AnimatedSection>
          <div className="mb-10 pb-6 border-b border-border/60 relative">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>OPEN FOR CONSULTATION & COLLABORATION</span>
              </span>

              {/* 1-Click Copy Email Pill */}
              <button
                onClick={handleCopyEmail}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold bg-primary/10 text-primary border border-primary/25 hover:bg-primary hover:text-white transition-all shadow-xs"
              >
                {copiedEmail ? <Check size={13} /> : <Copy size={13} />}
                <span>{copiedEmail ? "Email Tersalin!" : "Salin Email"}</span>
              </button>
            </div>

            <h2 className="font-heading text-2xl md:text-3xl font-black flex items-center gap-3 mb-2 text-foreground tracking-tight">
              <Mail size={28} className="text-primary" />
              <span>{t("Contact")}</span>
            </h2>
            <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed">
              {t("Contact Subtitle")}
            </p>

            {/* Coura Love mascot */}
            <motion.img
              src="/Coura- Love.png"
              alt="Coura mascot showing love"
              className="absolute -right-2 sm:right-0 -top-6 w-16 sm:w-20 h-auto drop-shadow-md select-none hidden md:block pointer-events-none"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              draggable={false}
            />
          </div>
        </AnimatedSection>

        {/* Console split view */}
        <div className="grid lg:grid-cols-12 gap-8 max-w-6xl mx-auto items-stretch">
          
          {/* LEFT SIDE: Port sockets (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <h3 className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              COMMUNICATION_CHANNELS
            </h3>
            
            {socialLinks.map((link) => {
              const Icon = link.icon;
              return (
                <SpatialTiltCard key={link.id} maxTilt={6} className={link.colSpan}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Visit my ${link.title}`}
                    className={`bento-card p-5 rounded-2xl border ${link.textColor} relative overflow-hidden group flex flex-col justify-between h-full`}
                    style={{ minHeight: "150px" }}
                  >
                    <div className="relative z-10 w-full">
                      {/* Socket Port Code Header */}
                      <div className="flex justify-between items-center mb-3">
                        <span className="font-mono text-[9px] text-muted-foreground font-bold bg-muted/60 p-1 px-1.5 border border-border/40 rounded">
                          {link.port}
                        </span>
                        
                        {/* Live port stats */}
                        <div className="flex items-center gap-2 font-mono text-[8px] text-muted-foreground font-bold">
                          <span>LATENCY: {link.ping}</span>
                          <span>UPTIME: {link.uptime}</span>
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        </div>
                      </div>

                      <div className="flex items-center gap-3 mb-2">
                        <Icon className={`w-5 h-5 ${link.iconColor} shrink-0`} aria-hidden="true" />
                        <h4 className="font-bold text-base leading-none text-foreground">{link.title}</h4>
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
                </SpatialTiltCard>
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

        {/* Email Form Section */}
        <AnimatedSection delay={0.2}>
          <div className="mt-16 pt-10 border-t border-border/50 max-w-4xl mx-auto">
            <div className="mb-8 text-center relative flex flex-col items-center">
              <h3 className="font-heading text-2xl font-bold flex items-center justify-center gap-2 mb-2 text-foreground font-mono relative">
                <Mail size={24} className="text-blue-500" />
                {t("Send Private Email")}
                <motion.img
                  src="/Coura- Love.png"
                  alt="Coura mascot showing love"
                  className="absolute -right-14 -top-3 w-12 h-auto drop-shadow-md select-none hidden sm:block pointer-events-none"
                  animate={{ y: [0, -4, 0], rotate: [0, -3, 3, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  draggable={false}
                />
              </h3>
              <p className="text-muted-foreground text-sm max-w-xl mx-auto">
                {t("Email Form Desc")}
              </p>
            </div>
            
            <div className="rounded-2xl border border-border/80 bento-card p-6 relative overflow-hidden flex flex-col justify-between shadow-lg">
              
              {/* Grid backdrop */}
              <div className="absolute inset-0 bg-grid opacity-[0.08] pointer-events-none" />

              <div className="relative z-10 w-full space-y-4 text-left flex-grow flex flex-col">
                {/* Transceiver Header */}
                <div className="flex items-center justify-between font-mono text-[9px] text-slate-500 pb-3.5 border-b border-border/50 shrink-0">
                  <span className="flex items-center gap-1.5"><Terminal size={12} className="text-blue-500" /> SECURE_COMMS_TRANSCEIVER</span>
                  <div className="flex items-center gap-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 p-1 px-2 border border-blue-500/10 rounded font-bold">
                    <Cpu size={10} />
                    <span>ENCRYPTED_SSL</span>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="pt-3 flex-grow flex flex-col justify-between space-y-6">
                  
                  <div className="space-y-5">
                    {/* Name field as coding variable */}
                    <div className="space-y-1.5">
                      <label htmlFor="user_name" className="font-mono text-[10px] text-slate-500 dark:text-slate-400 font-bold block">
                        const senderName = 
                      </label>
                      <div className="relative group/input">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-blue-500/60 font-semibold group-focus-within/input:text-blue-500">"</span>
                        <Input
                          required
                          id="user_name"
                          name="user_name"
                          aria-label={t("Name placeholder") || "Name"}
                          placeholder={t("Name placeholder") || "Name"}
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          className="bg-card pl-6 border-border/60 focus:border-blue-500/40 focus-visible:ring-2 focus-visible:ring-blue-500/10 focus-visible:ring-offset-0 h-11 rounded-xl transition-all font-mono text-xs text-foreground placeholder:text-muted-foreground/50"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-blue-500/60 font-semibold group-focus-within/input:text-blue-500">";</span>
                      </div>
                    </div>

                    {/* Email field as coding variable */}
                    <div className="space-y-1.5">
                      <label htmlFor="user_email" className="font-mono text-[10px] text-slate-500 dark:text-slate-400 font-bold block">
                        const senderEmail = 
                      </label>
                      <div className="relative group/input">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-blue-500/60 font-semibold group-focus-within/input:text-blue-500">"</span>
                        <Input
                          required
                          id="user_email"
                          name="user_email"
                          type="email"
                          aria-label={t("Email placeholder") || "Email"}
                          placeholder={t("Email placeholder") || "Email"}
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          className="bg-card pl-6 border-border/60 focus:border-blue-500/40 focus-visible:ring-2 focus-visible:ring-blue-500/10 focus-visible:ring-offset-0 h-11 rounded-xl transition-all font-mono text-xs text-foreground placeholder:text-muted-foreground/50"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-blue-500/60 font-semibold group-focus-within/input:text-blue-500">";</span>
                      </div>
                    </div>

                    {/* Subject field as coding variable */}
                    <div className="space-y-1.5">
                      <label htmlFor="subject" className="font-mono text-[10px] text-slate-500 dark:text-slate-400 font-bold block">
                        const messageSubject = 
                      </label>
                      <div className="relative group/input">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-blue-500/60 font-semibold group-focus-within/input:text-blue-500">"</span>
                        <Input
                          required
                          id="subject"
                          name="subject"
                          aria-label={t("Subject placeholder") || "Subject"}
                          placeholder={t("Subject placeholder") || "Subject"}
                          value={form.subject}
                          onChange={(e) => setForm({ ...form, subject: e.target.value })}
                          className="bg-card pl-6 border-border/60 focus:border-blue-500/40 focus-visible:ring-2 focus-visible:ring-blue-500/10 focus-visible:ring-offset-0 h-11 rounded-xl transition-all font-mono text-xs text-foreground placeholder:text-muted-foreground/50"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-blue-500/60 font-semibold group-focus-within/input:text-blue-500">";</span>
                      </div>
                    </div>

                    {/* Message field as coding variable */}
                    <div className="space-y-1.5">
                      <label htmlFor="message" className="font-mono text-[10px] text-slate-500 dark:text-slate-400 font-bold block">
                        const messagePayload = `
                      </label>
                      <div className="relative group/input">
                        <Textarea
                          required
                          id="message"
                          name="message"
                          aria-label={t("Message placeholder") || "Message"}
                          placeholder={t("Message placeholder") || "Message"}
                          value={form.message}
                          onChange={(e) => setForm({ ...form, message: e.target.value })}
                          className="bg-card pl-4 pr-4 border-border/60 focus:border-blue-500/40 focus-visible:ring-2 focus-visible:ring-blue-500/10 focus-visible:ring-offset-0 min-h-[120px] sm:min-h-[150px] rounded-xl resize-none transition-all font-mono text-xs text-foreground placeholder:text-muted-foreground/50 leading-relaxed flex-grow"
                        />
                        <span className="absolute bottom-2.5 right-3 font-mono text-xs text-blue-500/60 font-semibold group-focus-within/input:text-blue-500">`;</span>
                      </div>
                    </div>
                  </div>

                  {/* Submit Command */}
                  <div className="pt-2 mt-auto w-full">
                    <button
                      type="submit"
                      disabled={status === "sending" || status === "success"}
                      className={`w-full h-11 rounded-xl text-white font-mono text-xs font-bold transition-all shadow-md shadow-blue-500/10 hover:shadow-lg hover:shadow-blue-500/20 active:scale-[0.99] disabled:opacity-75 disabled:pointer-events-none relative overflow-hidden flex items-center justify-center gap-2 ${
                        status === "success" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-blue-600 hover:bg-blue-700"
                      }`}
                    >
                      {/* Transmit scanner effect */}
                      {status === "sending" && (
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-white/20 to-blue-500/0 -translate-x-full animate-[shimmer_1.5s_infinite]" />
                      )}
                      
                      {status === "sending" ? (
                        <>
                          <Loader2 size={13} className="animate-spin" />
                          <span>TRANSMITTING_COMM...</span>
                        </>
                      ) : status === "success" ? (
                        <span>TRANSMIT_SUCCESSFUL [200_OK]</span>
                      ) : (
                        <>
                          <Terminal size={13} />
                          <span>AUTHORIZE_AND_TRANSMIT()</span>
                        </>
                      )}
                    </button>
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
