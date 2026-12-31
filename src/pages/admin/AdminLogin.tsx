import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { supabase, ADMIN_PATH } from '@/lib/supabase';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  ArrowLeft,
  Sparkles,
  Activity,
  MessageSquare,
  FileText,
  Share2,
  CheckCircle2,
  Shield,
  Zap,
} from 'lucide-react';
import { logActivity } from '@/lib/logger';
import { recordAdminLoginAttempt } from '@/lib/alerts';
import AdminPinGate, {
  ADMIN_PIN_SESSION_KEY,
  type PinEscalationStage,
} from '@/components/admin/AdminPinGate';
import './admin.css';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [pinVerified, setPinVerified] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(ADMIN_PIN_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pinStage, setPinStage] = useState<PinEscalationStage>('safe');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate(`/${ADMIN_PATH}/dashboard`, { replace: true });
      }
    });
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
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
        localStorage.setItem('admin_authenticated', 'true');
        localStorage.setItem('admin_email', data.user?.email || email);

        void recordAdminLoginAttempt(true, data.user?.email || email);

        logActivity({
          category: 'SECURITY',
          level: 'SUCCESS',
          action: 'Admin Login Berhasil',
          details: `Admin ${data.user?.email || email} berhasil otentikasi masuk ke dashboard`,
          page_url: window.location.pathname,
        });

        navigate(`/${ADMIN_PATH}/dashboard`);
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

  const gateActive = !pinVerified;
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
    <div className="admin-login-page" style={pageBgStyle}>
      <Helmet>
        <title>Rakha | Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="login-bg">
        <div
          className="login-orb login-orb-1"
          style={
            gateActive && (pinStage === 'lock3' || pinStage === 'alarm2')
              ? {
                background:
                  'radial-gradient(circle, rgba(239, 68, 68, 0.38), transparent 70%)',
              }
              : gateActive && pinStage === 'warn1'
                ? {
                  background:
                    'radial-gradient(circle, rgba(245, 158, 11, 0.28), transparent 70%)',
                }
                : undefined
          }
        />
        <div
          className="login-orb login-orb-2"
          style={
            gateActive && pinStage === 'lock3'
              ? {
                background:
                  'radial-gradient(circle, rgba(37, 99, 235, 0.34), transparent 70%)',
              }
              : gateActive && pinStage === 'alarm2'
                ? {
                  background:
                    'radial-gradient(circle, rgba(225, 29, 72, 0.32), transparent 70%)',
                }
                : undefined
          }
        />
        <div className="login-orb login-orb-3" />
        <div className="login-grid" />
        {gateActive && (pinStage === 'alarm2' || pinStage === 'lock3') && (
          <div
            className="absolute inset-0 animate-pulse pointer-events-none"
            style={{
              boxShadow:
                pinStage === 'lock3'
                  ? 'inset 0 0 120px rgba(220, 38, 38, 0.5)'
                  : 'inset 0 0 90px rgba(220, 38, 38, 0.28)',
            }}
          />
        )}
      </div>

      {!pinVerified ? (
        <AdminPinGate
          onUnlock={() => {
            setPinStage('safe');
            setPinVerified(true);
          }}
          onStageChange={setPinStage}
        />
      ) : (
        <div className="login-container-dual">
          {/* Left Side: Login Form */}
          <div className="login-form-side">
            <div>
              {/* Header */}
              <div className="login-header text-left">
                <div className="login-badge-pill">
                  <Sparkles size={12} style={{ color: 'var(--a-accent)' }} />
                  <span>Coura Studio • V3.0</span>
                </div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="login-icon-wrap !mb-0 !w-12 !h-12 !rounded-xl">
                    <ShieldCheck size={26} className="login-icon" />
                  </div>
                  <div>
                    <h1 className="login-title !text-xl">Admin Dashboard</h1>
                    <p className="text-xs text-slate-500 font-medium">Muhammad Rakha Syamputra</p>
                  </div>
                </div>
                <p className="login-subtitle text-xs text-slate-500">
                  Akses pusat kendali terenkripsi untuk mengelola konten, analitik, dan log portofolio.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleLogin} className="login-form">
                {error && (
                  <div className="login-error">
                    <Shield size={16} className="shrink-0 text-rose-500" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label" htmlFor="admin-email">
                    <span>Email Akun Admin</span>
                  </label>
                  <div className="input-wrap">
                    <Mail size={18} className="input-icon" />
                    <input
                      id="admin-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@rakhasyamputra.my.id"
                      className="form-input text-sm"
                      required
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="admin-password">
                    <span>Kata Sandi / Password</span>
                  </label>
                  <div className="input-wrap">
                    <Lock size={18} className="input-icon" />
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi..."
                      className="form-input text-sm"
                      required
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      tabIndex={-1}
                      aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Security Trust Badges */}
                <div className="flex items-center gap-2 py-1 text-[11px] text-zinc-500 font-medium flex-wrap">
                  <span className="inline-flex items-center gap-1 bg-[#f7f8fa] text-zinc-700 px-2.5 py-0.5 rounded-full border border-[#ebecef]">
                    <Lock size={11} className="text-zinc-900" /> Supabase JWT
                  </span>
                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 size={11} className="text-emerald-600" /> Row-Level Security
                  </span>
                  <span className="inline-flex items-center gap-1 bg-[#f7f8fa] text-zinc-700 px-2.5 py-0.5 rounded-full border border-[#ebecef]">
                    <Zap size={11} style={{ color: 'var(--a-accent)' }} /> Audit Trail
                  </span>
                </div>

                <button
                  id="admin-login-btn"
                  type="submit"
                  className="login-btn !mt-2"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="login-spinner" />
                      <span>Memverifikasi Akses...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={18} />
                      <span>Masuk ke Dashboard</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            <div className="pt-6 border-t border-slate-100 mt-6 flex flex-col gap-2">
              <Link to="/" className="login-back-link">
                <ArrowLeft size={14} />
                <span>Kembali ke Website Portofolio</span>
              </Link>
              <p className="text-[11px] text-slate-400 text-center m-0">
                © {new Date().getFullYear()} Muhammad Rakha Syamputra • Portfolio CMS
              </p>
            </div>
          </div>

          {/* Right Side: Showcase Panel */}
          <div className="login-showcase-side">
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="login-showcase-badge">
                  <Sparkles size={13} className="text-amber-300" />
                  <span>Command Center</span>
                </div>
                <span className="text-[11px] bg-white/20 text-white font-mono font-bold px-2.5 py-0.5 rounded-full border border-white/35">
                  V3.0 Active
                </span>
              </div>

              <div className="flex items-center gap-3 mb-6">
                <img
                  src="/Coura - Idea.webp"
                  alt="Coura Idea Mascot"
                  className="w-16 h-16 drop-shadow-lg select-none"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <div>
                  <h3 className="text-lg font-extrabold text-white leading-tight">
                    Coura Studio CMS
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Executive Bento Admin Workspace • Muhammad Rakha Syamputra
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="login-feature-item">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                    <Activity size={15} style={{ color: 'var(--a-accent)' }} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-white">Live Telemetry &amp; Logs</h4>
                    <p className="text-[11px] text-zinc-400 leading-snug">
                      Pelacakan pengunjung, audit trail sistem, dan download laporan spreadsheet.
                    </p>
                  </div>
                </div>

                <div className="login-feature-item">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                    <MessageSquare size={15} className="text-amber-300" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-white">Direct Guestbook Interaction</h4>
                    <p className="text-[11px] text-zinc-400 leading-snug">
                      Respon langsung pesan apresiasi pengunjung dengan badge verified admin.
                    </p>
                  </div>
                </div>

                <div className="login-feature-item">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                    <FileText size={15} className="text-emerald-300" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-white">Dual CV &amp; Resume Engine</h4>
                    <p className="text-[11px] text-zinc-400 leading-snug">
                      Upload &amp; routing otomatis dokumen PDF versi English &amp; Bahasa Indonesia.
                    </p>
                  </div>
                </div>

                <div className="login-feature-item">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                    <Share2 size={15} className="text-rose-300" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-white">Social Feed Embed Manager</h4>
                    <p className="text-[11px] text-zinc-400 leading-snug">
                      Sematkan postingan LinkedIn dan Instagram langsung ke beranda portofolio.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 mt-6 flex items-center justify-between text-xs text-zinc-300">
              <span className="flex items-center gap-2 font-semibold">
                <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
                </span>
                99.9% Database Uptime
              </span>
              <span className="text-[11px] text-zinc-400">Supabase Connected</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
