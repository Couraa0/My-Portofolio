import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { supabase, ADMIN_PATH } from '@/lib/supabase';
import {
  clearAdminEmailTrust,
  clearAdminPinSession,
  getAdminEmailTrust,
  isAdminPinVerifiedInSession,
  markAdminEmailTrusted,
} from '@/lib/adminSession';
import { useStudioAccent } from '@/lib/studioAccent';
import StudioColorToggle from '@/components/common/StudioColorToggle';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Lock,
  Mail,
  MessageSquare,
  Shield,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { logActivity } from '@/lib/logger';
import { recordAdminLoginAttempt } from '@/lib/alerts';
import AdminPinGate, {
  type PinEscalationStage,
} from '@/components/admin/AdminPinGate';
import './admin.css';

type LoginStep = 'checking' | 'email' | 'pin';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { accent } = useStudioAccent();

  const [step, setStep] = useState<LoginStep>('checking');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pinStage, setPinStage] = useState<PinEscalationStage>('safe');

  useEffect(() => {
    let active = true;

    const bootstrapAuth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!active) return;

        if (!session) {
          clearAdminEmailTrust();
          clearAdminPinSession();
          setStep('email');
          return;
        }

        const trust = getAdminEmailTrust();
        if (!trust.valid) {
          // 3 hari telah lewat: wajib login ulang dengan email & password
          try {
            await supabase.auth.signOut();
          } catch {
            // Ignore sign-out errors
          }
          clearAdminEmailTrust();
          clearAdminPinSession();
          if (active) setStep('email');
          return;
        }

        const activeEmail = session.user.email || trust.email || '';
        setEmail(activeEmail);

        if (isAdminPinVerifiedInSession()) {
          navigate(`/${ADMIN_PATH}/dashboard`, { replace: true });
          return;
        }

        // Silent email trust window still active -> go straight to PIN
        setStep('pin');
      } catch {
        if (active) setStep('email');
      }
    };

    void bootstrapAuth();

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        const errorMsg =
          authError.message === 'Invalid login credentials' || authError.status === 400
            ? 'Email atau password salah. Silakan periksa kembali akun Anda.'
            : authError.message || 'Gagal masuk. Silakan coba lagi.';

        setError(errorMsg);

        logActivity({
          category: 'SECURITY',
          level: 'WARNING',
          action: 'Percobaan Admin Login Gagal',
          details: `Email: ${email} | Alasan: ${authError.message}`,
          page_url: window.location.pathname,
        });

        void recordAdminLoginAttempt(false, email, authError.message);
      } else if (data.session) {
        const verifiedEmail = data.user?.email || email.trim();
        markAdminEmailTrusted(verifiedEmail);
        clearAdminPinSession();
        setPassword('');
        setPinStage('safe');

        void recordAdminLoginAttempt(true, verifiedEmail);

        logActivity({
          category: 'SECURITY',
          level: 'SUCCESS',
          action: 'Autentikasi Akun Admin Berhasil',
          details: `Akun ${verifiedEmail} berhasil diverifikasi`,
          page_url: window.location.pathname,
        });

        // Flow wajib: Email dulu -> baru PIN
        setStep('pin');
      }
    } catch (err: unknown) {
      setError('Terjadi kesalahan tidak terduga pada server. Silakan coba lagi.');
      const errMsg = err instanceof Error ? err.message : 'Error tidak dikenal saat login';
      logActivity({
        category: 'SECURITY',
        level: 'ERROR',
        action: 'Error Sistem Pada Admin Login',
        details: errMsg,
      });
      void recordAdminLoginAttempt(false, email, errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchEmail = useCallback(async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignore sign-out errors
    }
    clearAdminEmailTrust();
    clearAdminPinSession();
    setEmail('');
    setPassword('');
    setError('');
    setPinStage('safe');
    setStep('email');
  }, []);

  const gateActive = step === 'pin';
  const isEscalated = gateActive && pinStage !== 'safe' && pinStage !== 'unlocked';

  const pageBgStyle =
    gateActive && pinStage === 'lock3'
      ? {
          background:
            'radial-gradient(circle at 50% 0%, #450a0a 0%, #1c0508 55%, #090205 100%)',
        }
      : gateActive && pinStage === 'alarm2'
        ? {
            background:
              'radial-gradient(circle at 50% 0%, #fee2e2 0%, #fef2f2 45%, #fff1f2 100%)',
          }
        : gateActive && pinStage === 'warn1'
          ? {
              background:
                'radial-gradient(circle at 50% 0%, #fef3c7 0%, #fffbeb 50%, #fff7ed 100%)',
            }
          : undefined;

  return (
    <div
      className="min-h-screen min-h-[100dvh] w-full flex flex-col items-center justify-center relative overflow-hidden px-3.5 sm:px-6 pt-[70px] pb-6 sm:py-16 bg-background text-foreground transition-colors duration-300"
      data-admin-accent={accent}
      data-studio-accent={accent}
      style={pageBgStyle}
    >
      <Helmet>
        <title>Rakha | Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      {/* Portfolio-Matched Studio Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Accent Ambient Orbs */}
        <div
          className="absolute -top-36 -right-28 w-[480px] h-[480px] rounded-full blur-[110px] opacity-80"
          style={{
            background:
              gateActive && (pinStage === 'lock3' || pinStage === 'alarm2')
                ? 'radial-gradient(circle, rgba(239,68,68,0.38), transparent 70%)'
                : gateActive && pinStage === 'warn1'
                  ? 'radial-gradient(circle, rgba(245,158,11,0.28), transparent 70%)'
                  : 'radial-gradient(circle, var(--p-accent-tint), transparent 70%)',
          }}
        />
        <div
          className="absolute -bottom-36 -left-28 w-[460px] h-[460px] rounded-full blur-[110px] opacity-65"
          style={{
            background:
              gateActive && pinStage === 'lock3'
                ? 'radial-gradient(circle, rgba(37,99,235,0.35), transparent 70%)'
                : gateActive && pinStage === 'alarm2'
                  ? 'radial-gradient(circle, rgba(225,29,72,0.3), transparent 70%)'
                  : 'radial-gradient(circle, rgba(24,24,27,0.12), transparent 70%)',
          }}
        />
        {/* Studio Dot Grid */}
        <div
          className="absolute inset-0 opacity-60 dark:opacity-25"
          style={{
            backgroundImage: 'radial-gradient(rgba(15,23,42,0.12) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
            maskImage: 'radial-gradient(ellipse 72% 72% at 50% 50%, #000 45%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 72% 72% at 50% 50%, #000 45%, transparent 100%)',
          }}
        />
        {gateActive && (pinStage === 'alarm2' || pinStage === 'lock3') && (
          <div
            className="absolute inset-0 animate-pulse"
            style={{
              boxShadow:
                pinStage === 'lock3'
                  ? 'inset 0 0 120px rgba(220, 38, 38, 0.5)'
                  : 'inset 0 0 90px rgba(220, 38, 38, 0.28)',
            }}
          />
        )}
      </div>

      {/* Top Floating Studio Bar (Matches Portfolio Navbar Pill) */}
      <header className="fixed top-4 left-4 right-4 z-30 flex items-center justify-between gap-2 max-w-[980px] mx-auto pointer-events-none">
        <Link
          to="/"
          className={`pointer-events-auto inline-flex items-center gap-2 h-10 px-3.5 rounded-full border text-xs font-bold shadow-sm backdrop-blur-md transition-all hover:-translate-y-0.5 ${
            isEscalated && pinStage === 'lock3'
              ? 'bg-black/50 border-red-500/40 text-red-100 hover:bg-black/70'
              : 'bg-card/90 border-border text-foreground hover:bg-secondary'
          }`}
        >
          <span
            className="w-6 h-6 rounded-full flex items-center justify-center overflow-hidden border border-border bg-white shrink-0"
          >
            <img src="/letter-r.png" alt="R" className="w-4 h-4 object-contain" />
          </span>
          <span className="hidden sm:inline font-heading">mrakha.my.id</span>
          <ArrowLeft size={13} className="sm:hidden" />
        </Link>

        <div className="pointer-events-auto flex items-center gap-2">
          <StudioColorToggle size="sm" />
        </div>
      </header>

      {/* Main Content */}
      {step === 'checking' ? (
        <div className="relative z-10 w-full max-w-[440px] rounded-[30px] bg-card border border-border p-8 text-center shadow-[0_24px_60px_-20px_rgba(15,23,42,0.14)] space-y-4">
          <div
            className="mx-auto w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{
              background: 'var(--p-accent-gradient)',
              color: 'var(--p-accent-on)',
              boxShadow: '0 10px 24px -8px var(--p-accent-glow)',
            }}
          >
            <ShieldCheck size={24} className="animate-pulse" />
          </div>
          <div className="space-y-1">
            <p className="font-heading font-extrabold text-base text-foreground m-0">
              Memeriksa Sesi Admin...
            </p>
            <p className="text-xs text-muted-foreground m-0">
              Mohon tunggu sebentar...
            </p>
          </div>
        </div>
      ) : step === 'pin' ? (
        <AdminPinGate
          onSwitchEmail={() => void handleSwitchEmail()}
          onUnlock={() => {
            setPinStage('safe');
            navigate(`/${ADMIN_PATH}/dashboard`, { replace: true });
          }}
          onStageChange={setPinStage}
        />
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-[960px] grid grid-cols-1 lg:grid-cols-[1.06fr_0.94fr] rounded-[32px] bg-card border border-border overflow-hidden shadow-[0_28px_72px_-20px_rgba(15,23,42,0.15)] dark:shadow-[0_32px_80px_-20px_rgba(0,0,0,0.75)]"
        >
          {/* Left Side: Email & Password Form (Step 1) */}
          <div className="p-6 sm:p-10 lg:p-11 flex flex-col justify-between bg-card">
            <div>
              {/* Header Badge */}
              <div className="flex items-center justify-between gap-2 mb-6 flex-wrap">
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider border text-[var(--p-accent-deep)] dark:text-[var(--p-accent-light)]"
                  style={{
                    backgroundColor: 'var(--p-accent-soft)',
                    borderColor: 'var(--p-accent-border)',
                  }}
                >
                  <Sparkles size={12} style={{ color: 'var(--p-accent)' }} />
                  <span>Coura Studio • CMS V3.0</span>
                </span>
              </div>

              {/* Mobile Coura Greeting Card (lg:hidden) */}
              <div className="flex lg:hidden items-center gap-3 p-3 rounded-2xl bg-secondary border border-border mb-5">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center p-1 shrink-0 border border-border bg-card"
                >
                  <img
                    src="/Coura - Halo.webp"
                    alt="Coura"
                    className="w-full h-full object-contain select-none"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-heading text-xs font-extrabold text-foreground m-0 truncate">
                    Coura Studio Workspace
                  </p>
                  <p className="text-[11px] text-muted-foreground m-0 truncate">
                    Portofolio · Analitik · Konten
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/12 border border-emerald-500/25 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Live
                </span>
              </div>

              {/* Header */}
              <div className="mb-6">
                <div className="flex items-center gap-3.5 mb-3">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                    style={{
                      background: 'var(--p-accent-gradient)',
                      color: 'var(--p-accent-on)',
                      boxShadow: '0 10px 26px -8px var(--p-accent-glow)',
                    }}
                  >
                    <ShieldCheck size={24} />
                  </div>
                  <div className="min-w-0">
                    <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-foreground leading-tight m-0">
                      Masuk Admin Studio
                    </h1>
                    <p className="text-xs font-medium text-muted-foreground m-0 mt-0.5 truncate">
                      Muhammad Rakha Syamputra
                    </p>
                  </div>
                </div>
                <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed m-0">
                  Area khusus administrator untuk mengelola konten, analitik, dan aktivitas portofolio.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleEmailLogin} className="space-y-4">
                {error && (
                  <div className="rounded-2xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-2">
                    <Shield size={15} className="shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-foreground" htmlFor="admin-email">
                    Email Akun Admin
                  </label>
                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                    />
                    <input
                      id="admin-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Masukkan email..."
                      className="w-full h-12 pl-10 pr-4 rounded-2xl bg-secondary border-[1.5px] border-border text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition-all focus:bg-card focus:border-[var(--p-accent)] focus:ring-4 focus:ring-[var(--p-accent-tint)]"
                      required
                      autoComplete="email"
                      autoFocus
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-foreground" htmlFor="admin-password">
                    Kata Sandi / Password
                  </label>
                  <div className="relative">
                    <Lock
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
                    />
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi..."
                      className="w-full h-12 pl-10 pr-11 rounded-2xl bg-secondary border-[1.5px] border-border text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition-all focus:bg-card focus:border-[var(--p-accent)] focus:ring-4 focus:ring-[var(--p-accent-tint)]"
                      required
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-card transition-colors cursor-pointer"
                      onClick={() => setShowPassword(!showPassword)}
                      tabIndex={-1}
                      aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                {/* Minimal Non-Sensitive Badges */}
                <div className="flex items-center gap-1.5 flex-wrap text-[10.5px] font-semibold pt-1">
                  <span className="inline-flex items-center gap-1 bg-secondary text-foreground px-2.5 py-1 rounded-full border border-border">
                    <Lock size={11} style={{ color: 'var(--p-accent)' }} /> Koneksi Terenkripsi
                  </span>
                  <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-500/25">
                    <CheckCircle2 size={11} /> Akses Terbatas
                  </span>
                </div>

                <button
                  id="admin-login-btn"
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-5 rounded-full text-sm font-heading font-bold flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed hover:-translate-y-0.5 active:scale-[0.99] mt-1"
                  style={{
                    backgroundColor: 'var(--p-obsidian)',
                    color: 'var(--p-obsidian-on)',
                    boxShadow: '0 14px 28px -10px rgba(15, 23, 42, 0.38)',
                  }}
                >
                  {loading ? (
                    <>
                      <span className="login-spinner" />
                      <span>Memverifikasi...</span>
                    </>
                  ) : (
                    <>
                      <span>Masuk</span>
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              </form>
            </div>

            <div className="pt-5 mt-6 border-t border-border flex flex-col gap-2">
              <Link
                to="/"
                className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground py-1.5 rounded-full hover:bg-secondary transition-colors"
              >
                <ArrowLeft size={13} />
                <span>Kembali ke Website Portofolio</span>
              </Link>
              <p className="text-[10.5px] text-muted-foreground/80 text-center m-0">
                © {new Date().getFullYear()} Muhammad Rakha Syamputra • Portfolio CMS
              </p>
            </div>
          </div>

          {/* Right Side: Portfolio Studio Showcase Panel */}
          <div
            className="hidden lg:flex flex-col justify-between p-10 text-white relative overflow-hidden"
            style={{
              background:
                'radial-gradient(circle at 86% 14%, var(--p-accent-glow) 0%, transparent 48%), radial-gradient(circle at 10% 92%, rgba(255,255,255,0.08) 0%, transparent 46%), linear-gradient(155deg, #1f1f24 0%, #141417 58%, #09090b 100%)',
            }}
          >
            {/* Subtle diagonal stripe texture */}
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(-45deg, #ffffff 0px, #ffffff 1px, transparent 1px, transparent 14px)',
              }}
              aria-hidden="true"
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-7">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold">
                  <Sparkles size={12} style={{ color: 'var(--p-accent-light)' }} />
                  <span>Command Center</span>
                </span>
                <span className="text-[10.5px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20">
                  V3.0 Live
                </span>
              </div>

              {/* Hero Coura Mascot Card */}
              <div className="flex items-center gap-4 p-4 rounded-[22px] bg-white/[0.07] border border-white/12 backdrop-blur-md mb-5">
                <div
                  className="w-16 h-16 rounded-2xl p-1.5 flex items-center justify-center shrink-0 border border-white/20"
                  style={{
                    background: 'var(--p-accent-gradient)',
                    boxShadow: '0 10px 26px -8px var(--p-accent-glow)',
                  }}
                >
                  <img
                    src="/Coura - Halo.webp"
                    alt="Coura Mascot"
                    className="w-full h-full object-contain drop-shadow-lg select-none"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="font-heading text-lg font-extrabold text-white leading-tight m-0 truncate">
                      Coura Studio CMS
                    </h2>
                  </div>
                  <p className="text-[11.5px] text-zinc-300 mt-1 m-0 leading-snug">
                    Executive Bento Workspace · Muhammad Rakha Syamputra
                  </p>
                </div>
              </div>

              {/* 2x2 Bento Feature Grid */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    icon: Activity,
                    title: 'Live Telemetry',
                    desc: 'Edge latency, Web Vitals & GA4 analytics.',
                    color: 'var(--p-accent-light)',
                  },
                  {
                    icon: MessageSquare,
                    title: 'Inbox & Feed',
                    desc: 'Balas pesan kontak & moderasi guestbook.',
                    color: '#fcd34d',
                  },
                  {
                    icon: Wallet,
                    title: 'Finance Hub',
                    desc: 'Ringkasan arus kas & progres tabungan.',
                    color: '#6ee7b7',
                  },
                  {
                    icon: FileText,
                    title: 'Content & CV',
                    desc: 'Projects, Experience & dual CV EN/ID.',
                    color: '#fda4af',
                  },
                ].map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <div
                      key={feat.title}
                      className="flex flex-col gap-2.5 p-4 rounded-[20px] bg-white/[0.06] border border-white/10 hover:bg-white/[0.11] hover:border-white/20 transition-all duration-200"
                    >
                      <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                        <Icon size={17} style={{ color: feat.color }} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-[12.5px] font-bold text-white m-0">{feat.title}</h3>
                        <p className="text-[11px] text-zinc-400 leading-snug m-0 mt-1">
                          {feat.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="relative z-10 pt-5 mt-6 border-t border-white/10 flex items-center justify-between text-xs text-zinc-300">
              <span className="flex items-center gap-2 font-semibold">
                <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
                </span>
                99.9% Database Uptime
              </span>
              <span className="text-[11px] text-zinc-400 font-mono">Sistem Online</span>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
