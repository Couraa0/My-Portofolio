import { useEffect, useState } from 'react';
import MaintenancePage from '@/pages/system/MaintenancePage';
import {
  getMaintenanceSettings,
  updateMaintenanceSettings,
  isMissingMaintenanceTableError,
  DEFAULT_MAINTENANCE_SETTINGS,
  type MaintenanceSettings,
} from '@/lib/supabase';
import { toast } from 'sonner';
import { AdminCardsGridSkeleton } from '@/components/skeletons/PageSkeletons';
import {
  Wrench,
  Power,
  Save,
  RefreshCw,
  Loader2,
  AlertTriangle,
  Copy,
  Clock,
  Eye,
  Globe,
  CheckCircle2,
  MessageSquare,
  CalendarClock,
  RotateCcw,
  X,
} from 'lucide-react';

function toLocalDateTimeInput(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function fromLocalDateTimeInput(localVal: string): string | null {
  if (!localVal) return null;
  const d = new Date(localVal);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

const TEMPLATES = [
  {
    label: 'Upgrade Fitur',
    title: "We're Upgrading Things!",
    message:
      "Rakha's portfolio is currently undergoing scheduled maintenance to roll out new features and performance improvements. We'll be back shortly!",
  },
  {
    label: 'Perbaikan Sistem',
    title: 'Scheduled System Maintenance',
    message:
      'We are performing quick database & server maintenance to keep everything running smoothly. Thank you for your patience!',
  },
  {
    label: 'Update Konten',
    title: 'Refreshing Portfolio Content',
    message:
      'Currently updating latest projects, experiences, and achievements. Feel free to reach out via LinkedIn or WhatsApp in the meantime.',
  },
];

const MAINTENANCE_SQL = `CREATE TABLE IF NOT EXISTS maintenance_settings (
  id VARCHAR(50) PRIMARY KEY,
  is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  title TEXT NOT NULL DEFAULT 'We''re Upgrading Things!',
  message TEXT NOT NULL DEFAULT 'Website is currently under scheduled maintenance.',
  estimated_end TIMESTAMP WITH TIME ZONE,
  apply_to_bio BOOLEAN NOT NULL DEFAULT FALSE,
  show_contact_links BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE maintenance_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access" ON maintenance_settings
  FOR SELECT USING (true);

CREATE POLICY "Allow authenticated all" ON maintenance_settings
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

INSERT INTO maintenance_settings (id, is_enabled, title, message, apply_to_bio, show_contact_links)
VALUES (
  'global',
  false,
  'We''re Upgrading Things!',
  'Rakha''s portfolio is currently undergoing scheduled maintenance & system upgrades. Please check back again shortly.',
  false,
  true
)
ON CONFLICT (id) DO NOTHING;`;

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/20"
      style={{
        backgroundColor: checked ? '#18181b' : '#d4d4d8',
      }}
    >
      <span
        className="pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200"
        style={{
          transform: checked ? 'translateX(20px)' : 'translateX(0px)',
        }}
      />
    </button>
  );
}

const inputBaseClass =
  'w-full rounded-2xl border-[1.5px] border-[#ebecef] bg-[#f7f8fa] px-4 py-2.5 text-sm text-[#141417] placeholder:text-zinc-400 transition-all hover:border-zinc-300 hover:bg-white focus:border-[#18181b] focus:bg-white focus:outline-none focus:ring-4 focus:ring-zinc-900/5';

export default function AdminMaintenance() {
  const [form, setForm] = useState<MaintenanceSettings>(DEFAULT_MAINTENANCE_SETTINGS);
  const [estimatedInput, setEstimatedInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'enable' | 'disable' | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [tableMissing, setTableMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = async () => {
    setLoading(true);
    setError(null);
    setTableMissing(false);
    try {
      const data = await getMaintenanceSettings();
      setForm(data);
      setEstimatedInput(toLocalDateTimeInput(data.estimated_end));
    } catch (err: unknown) {
      if (isMissingMaintenanceTableError(err)) {
        setTableMissing(true);
      } else {
        const message = err instanceof Error ? err.message : 'Gagal memuat status maintenance.';
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const persistSettings = async (nextForm: MaintenanceSettings, nextLocalDate = estimatedInput) => {
    const payload = {
      ...nextForm,
      estimated_end: fromLocalDateTimeInput(nextLocalDate),
    };
    const updated = await updateMaintenanceSettings(payload);
    setForm(updated);
    setEstimatedInput(toLocalDateTimeInput(updated.estimated_end));
    return updated;
  };

  const executeToggle = async (nextEnabled: boolean) => {
    setToggling(true);
    try {
      const updated = await persistSettings({ ...form, is_enabled: nextEnabled });
      setConfirmAction(null);
      toast.success(
        updated.is_enabled
          ? 'Mode Maintenance AKTIF — Pengunjung dialihkan ke halaman maintenance.'
          : 'Mode Maintenance NONAKTIF — Website kembali online!'
      );
    } catch (err: unknown) {
      if (isMissingMaintenanceTableError(err)) {
        setTableMissing(true);
        setConfirmAction(null);
      } else {
        const msg = err instanceof Error ? err.message : 'Gagal mengubah status maintenance.';
        toast.error(msg);
      }
    } finally {
      setToggling(false);
    }
  };

  const handleQuickToggle = () => {
    setConfirmAction(form.is_enabled ? 'disable' : 'enable');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await persistSettings(form, estimatedInput);
      toast.success('Pengaturan maintenance berhasil disimpan!');
    } catch (err: unknown) {
      if (isMissingMaintenanceTableError(err)) {
        setTableMissing(true);
      } else {
        const msg = err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.';
        toast.error(msg);
      }
    } finally {
      setSaving(false);
    }
  };

  const addMinutesPreset = (minutes: number) => {
    const target = new Date(Date.now() + minutes * 60 * 1000);
    setEstimatedInput(toLocalDateTimeInput(target.toISOString()));
  };

  const copySQL = () => {
    navigator.clipboard.writeText(MAINTENANCE_SQL);
    toast.success('Query SQL Maintenance berhasil disalin!');
  };

  return (
    <div className="admin-section">
      {/* Compact Action Bar (title already shown in Topbar) */}
      <div className="page-hero">
        <div className="page-hero-inner">
          <div className="page-hero-left">
            <div className="page-hero-meta">
              <span
                className="count-badge"
                style={
                  form.is_enabled
                    ? { backgroundColor: '#fef3c7', color: '#b45309', borderColor: '#fde68a' }
                    : { backgroundColor: '#d1fae5', color: '#047857', borderColor: '#a7f3d0' }
                }
              >
                {form.is_enabled ? 'AKTIF' : 'ONLINE'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#f7f8fa] text-zinc-700 border border-[#ebecef]">
                Web: {form.is_enabled ? 'Locked' : 'Online'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#f7f8fa] text-zinc-700 border border-[#ebecef]">
                Bio: {form.is_enabled && form.apply_to_bio ? 'Locked' : 'Online'}
              </span>
              {form.updated_at && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#f7f8fa] text-zinc-500 border border-[#ebecef]">
                  Update {new Date(form.updated_at).toLocaleDateString('id-ID')}
                </span>
              )}
            </div>
          </div>

          <div className="page-hero-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setPreviewOpen(true)}
              disabled={loading || tableMissing}
            >
              <Eye size={16} />
              Preview Halaman
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={fetchSettings}
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              Refresh
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={handleSave}
              disabled={saving || loading || tableMissing}
            >
              {saving ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <AdminCardsGridSkeleton count={4} columns="grid-cols-1 lg:grid-cols-2" />
      ) : tableMissing ? (
        <div className="bg-white rounded-2xl border border-amber-200 p-6 shadow-sm space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shrink-0">
              <AlertTriangle size={22} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base mb-1">
                Tabel Database Belum Dibuat
              </h3>
              <p className="text-sm text-slate-600">
                Tabel{' '}
                <code className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-mono text-xs border border-slate-200">
                  maintenance_settings
                </code>{' '}
                belum ditemukan di Supabase. Salin lalu jalankan query di bawah pada Supabase SQL Editor, kemudian klik <strong>Refresh</strong>.
              </p>
            </div>
          </div>

          <div className="relative rounded-xl border border-slate-200 bg-slate-900 p-4 pt-12 sm:pt-4 text-slate-200">
            <button
              type="button"
              onClick={copySQL}
              className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-all"
            >
              <Copy size={14} /> Salin SQL
            </button>
            <pre className="text-xs font-mono text-slate-300 overflow-x-auto whitespace-pre-wrap leading-relaxed sm:pr-24">
              {MAINTENANCE_SQL}
            </pre>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-5">
          {error && (
            <div className="form-error flex items-center gap-2">
              <AlertTriangle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* Master Switch Banner Card */}
          <div
            className="rounded-2xl border p-5 sm:p-6 shadow-sm transition-all"
            style={
              form.is_enabled
                ? {
                    backgroundColor: '#fffbeb',
                    borderColor: '#fcd34d',
                  }
                : {
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                  }
            }
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border"
                  style={
                    form.is_enabled
                      ? {
                          backgroundColor: '#fef3c7',
                          borderColor: '#fcd34d',
                          color: '#d97706',
                        }
                      : {
                          backgroundColor: '#ecfdf5',
                          borderColor: '#a7f3d0',
                          color: '#059669',
                        }
                  }
                >
                  {form.is_enabled ? <Wrench size={20} /> : <CheckCircle2 size={20} />}
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-slate-900 text-base leading-snug">
                    {form.is_enabled
                      ? 'Website Sedang Dalam Mode Maintenance'
                      : 'Website Berjalan Normal (Online)'}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                    {form.is_enabled
                      ? 'Seluruh halaman publik portofolio menampilkan halaman Maintenance. Halaman Admin tetap dapat diakses normal.'
                      : 'Aktifkan saklar di samping untuk mengalihkan pengunjung sementara ke halaman Maintenance.'}
                  </p>
                  {form.updated_at && (
                    <p className="text-[11px] text-slate-400 font-mono">
                      Terakhir diperbarui: {new Date(form.updated_at).toLocaleString('id-ID')}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleQuickToggle}
                disabled={toggling}
                className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 h-11 rounded-full font-bold text-xs sm:text-sm text-white shadow-sm transition-all hover:opacity-95 active:scale-95 shrink-0 disabled:opacity-60 cursor-pointer border-0"
                style={{
                  background: form.is_enabled
                    ? 'linear-gradient(135deg, #059669 0%, #10b981 100%)'
                    : '#18181b',
                }}
              >
                {toggling ? <Loader2 size={16} className="spin" /> : <Power size={16} />}
                <span>
                  {form.is_enabled ? 'Matikan Maintenance' : 'Aktifkan Maintenance'}
                </span>
              </button>
            </div>
          </div>

          {/* 2-Column Configuration Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left Column: Text & Schedule Form */}
            <div className="lg:col-span-7 bg-white rounded-[26px] border border-[#ebecef] p-5 sm:p-6 shadow-xs space-y-5 flex flex-col justify-between">
              {/* Section Header */}
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-zinc-100">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#f7f8fa] text-[#141417] border border-[#ebecef] flex items-center justify-center shrink-0">
                    <MessageSquare size={16} />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#141417] text-sm sm:text-base">
                      Konten Halaman Maintenance
                    </h3>
                    <p className="text-xs text-zinc-500">
                      Atur judul, pesan, dan estimasi waktu selesai.
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Template Pills */}
              <div className="space-y-2">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Template Cepat
                </span>
                <div className="flex flex-wrap gap-2">
                  {TEMPLATES.map((tpl) => {
                    const isSelected = form.title === tpl.title;
                    return (
                      <button
                        key={tpl.label}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            title: tpl.title,
                            message: tpl.message,
                          }))
                        }
                        className={`text-xs font-semibold px-3.5 py-1.5 rounded-full border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#18181b] text-white border-[#18181b] shadow-2xs'
                            : 'bg-[#f7f8fa] hover:bg-zinc-200/70 text-zinc-700 border-[#ebecef]'
                        }`}
                      >
                        {tpl.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Title Input */}
              <div className="space-y-1.5">
                <label
                  htmlFor="maintenance-title"
                  className="block text-xs font-bold text-slate-700"
                >
                  Judul Utama <span className="text-rose-500">*</span>
                </label>
                <input
                  id="maintenance-title"
                  type="text"
                  className={inputBaseClass}
                  value={form.title}
                  onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="Contoh: We're Upgrading Things!"
                  required
                />
              </div>

              {/* Message Textarea */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="maintenance-message"
                    className="block text-xs font-bold text-slate-700"
                  >
                    Pesan untuk Pengunjung <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[11px] font-mono text-slate-400">
                    {form.message.length} karakter
                  </span>
                </div>
                <textarea
                  id="maintenance-message"
                  rows={4}
                  className={`${inputBaseClass} resize-y min-h-[108px] leading-relaxed`}
                  value={form.message}
                  onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
                  placeholder="Jelaskan bahwa website sedang dalam perbaikan..."
                  required
                />
              </div>

              {/* Estimated End DateTime + Presets */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label
                    htmlFor="maintenance-estimated"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700"
                  >
                    <CalendarClock size={14} className="text-blue-600" />
                    <span>Estimasi Selesai (Opsional — Countdown Live)</span>
                  </label>
                  {estimatedInput && (
                    <button
                      type="button"
                      onClick={() => setEstimatedInput('')}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:text-rose-700"
                    >
                      <RotateCcw size={11} />
                      Reset Timer
                    </button>
                  )}
                </div>

                <input
                  id="maintenance-estimated"
                  type="datetime-local"
                  className={inputBaseClass}
                  value={estimatedInput}
                  onChange={(e) => setEstimatedInput(e.target.value)}
                />

                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 mr-1">
                    <Clock size={12} /> Set cepat:
                  </span>
                  {[
                    { label: '+30 Menit', mins: 30 },
                    { label: '+1 Jam', mins: 60 },
                    { label: '+3 Jam', mins: 180 },
                    { label: '+24 Jam', mins: 1440 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => addMinutesPreset(preset.mins)}
                      className="text-xs font-semibold px-3 py-1 rounded-full bg-[#f7f8fa] text-zinc-700 hover:bg-[#18181b] hover:text-white border border-[#ebecef] transition-colors cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Scope & Display Options */}
            <div className="lg:col-span-5 bg-white rounded-[26px] border border-[#ebecef] p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="flex items-center gap-3 pb-4 border-b border-zinc-100">
                  <div className="w-9 h-9 rounded-full bg-[#f7f8fa] text-[#141417] border border-[#ebecef] flex items-center justify-center shrink-0">
                    <Globe size={16} />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#141417] text-sm sm:text-base">
                      Cakupan &amp; Opsi Tampilan
                    </h3>
                    <p className="text-xs text-zinc-500">
                      Pilih area yang terdampak saat maintenance aktif.
                    </p>
                  </div>
                </div>

                {/* Bio Hub Scope Switch */}
                <div
                  onClick={() =>
                    setForm((prev) => ({ ...prev, apply_to_bio: !prev.apply_to_bio }))
                  }
                  className="flex items-start justify-between gap-4 p-4 rounded-2xl border border-[#ebecef] hover:border-zinc-300 bg-[#f7f8fa] cursor-pointer transition-all"
                >
                  <div className="space-y-1">
                    <p className="font-semibold text-sm text-slate-900 leading-snug">
                      Sertakan Bio Hub (bio.mrakha.my.id)
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Jika nonaktif, pengunjung masih bisa membuka halaman Linktree Bio Hub sebagai kontak cadangan.
                    </p>
                  </div>
                  <div onClick={(e) => e.stopPropagation()} className="pt-0.5">
                    <ToggleSwitch
                      label="Sertakan Bio Hub"
                      checked={Boolean(form.apply_to_bio)}
                      onChange={(next) =>
                        setForm((prev) => ({ ...prev, apply_to_bio: next }))
                      }
                    />
                  </div>
                </div>

                {/* Quick Contact Links Switch */}
                <div
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      show_contact_links: !(prev.show_contact_links !== false),
                    }))
                  }
                  className="flex items-start justify-between gap-4 p-4 rounded-2xl border border-[#ebecef] hover:border-zinc-300 bg-[#f7f8fa] cursor-pointer transition-all"
                >
                  <div className="space-y-1">
                    <p className="font-semibold text-sm text-slate-900 leading-snug">
                      Tampilkan Kontak Cepat
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Menampilkan tombol WhatsApp, LinkedIn, GitHub, Instagram, Gmail & Bio Hub di halaman maintenance.
                    </p>
                  </div>
                  <div onClick={(e) => e.stopPropagation()} className="pt-0.5">
                    <ToggleSwitch
                      label="Tampilkan Kontak Cepat"
                      checked={form.show_contact_links !== false}
                      onChange={(next) =>
                        setForm((prev) => ({ ...prev, show_contact_links: next }))
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Live Summary Box */}
              <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4 space-y-2 text-xs">
                <p className="font-bold text-slate-700">Ringkasan Target:</p>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Web Portofolio (mrakha.my.id)</span>
                  <span
                    className="font-bold px-2 py-0.5 rounded-md"
                    style={
                      form.is_enabled
                        ? { backgroundColor: '#fef3c7', color: '#b45309' }
                        : { backgroundColor: '#d1fae5', color: '#047857' }
                    }
                  >
                    {form.is_enabled ? 'Maintenance' : 'Online'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Bio Hub (bio.mrakha.my.id)</span>
                  <span
                    className="font-bold px-2 py-0.5 rounded-md"
                    style={
                      form.is_enabled && form.apply_to_bio
                        ? { backgroundColor: '#fef3c7', color: '#b45309' }
                        : { backgroundColor: '#d1fae5', color: '#047857' }
                    }
                  >
                    {form.is_enabled && form.apply_to_bio ? 'Maintenance' : 'Online'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Confirmation Modal Before Activating / Deactivating Maintenance */}
      {previewOpen && (
        <div className="fixed inset-0 z-[2100] overflow-y-auto bg-background">
          <MaintenancePage
            settings={{
              ...form,
              estimated_end: fromLocalDateTimeInput(estimatedInput),
            }}
            isPreview
            onClosePreview={() => setPreviewOpen(false)}
          />
        </div>
      )}

      {confirmAction && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-maintenance-title"
          onClick={() => !toggling && setConfirmAction(null)}
        >
          <div
            className="modal"
            style={{ maxWidth: 460 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center border shrink-0"
                  style={
                    confirmAction === 'enable'
                      ? {
                          backgroundColor: '#fef3c7',
                          borderColor: '#fcd34d',
                          color: '#d97706',
                        }
                      : {
                          backgroundColor: '#ecfdf5',
                          borderColor: '#a7f3d0',
                          color: '#059669',
                        }
                  }
                >
                  {confirmAction === 'enable' ? (
                    <AlertTriangle size={18} />
                  ) : (
                    <CheckCircle2 size={18} />
                  )}
                </div>
                <h3 id="confirm-maintenance-title" className="modal-title">
                  {confirmAction === 'enable'
                    ? 'Aktifkan Mode Maintenance?'
                    : 'Matikan Mode Maintenance?'}
                </h3>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => !toggling && setConfirmAction(null)}
                aria-label="Tutup"
              >
                <X size={16} />
              </button>
            </div>

            <div className="modal-body">
              <p className="text-sm text-slate-600 leading-relaxed">
                {confirmAction === 'enable'
                  ? 'Apakah kamu yakin ingin mengaktifkan Mode Maintenance sekarang? Pengunjung publik akan langsung melihat halaman Maintenance.'
                  : 'Apakah kamu yakin ingin mematikan Mode Maintenance? Website akan langsung kembali online dan dapat diakses oleh seluruh pengunjung.'}
              </p>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Web Portofolio (mrakha.my.id)</span>
                  <span
                    className="font-bold px-2 py-0.5 rounded-md"
                    style={
                      confirmAction === 'enable'
                        ? { backgroundColor: '#fef3c7', color: '#b45309' }
                        : { backgroundColor: '#d1fae5', color: '#047857' }
                    }
                  >
                    {confirmAction === 'enable' ? 'Akan Maintenance' : 'Kembali Online'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Bio Hub (bio.mrakha.my.id)</span>
                  <span
                    className="font-bold px-2 py-0.5 rounded-md"
                    style={
                      confirmAction === 'enable' && form.apply_to_bio
                        ? { backgroundColor: '#fef3c7', color: '#b45309' }
                        : { backgroundColor: '#d1fae5', color: '#047857' }
                    }
                  >
                    {confirmAction === 'enable' && form.apply_to_bio
                      ? 'Akan Maintenance'
                      : confirmAction === 'enable'
                        ? 'Tetap Online'
                        : 'Kembali Online'}
                  </span>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setConfirmAction(null)}
                disabled={toggling}
              >
                Tidak
              </button>
              <button
                type="button"
                onClick={() => executeToggle(confirmAction === 'enable')}
                disabled={toggling}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-white shadow-sm transition-all hover:opacity-95 active:scale-95 disabled:opacity-60"
                style={{
                  background:
                    confirmAction === 'enable'
                      ? 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)'
                      : 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                }}
              >
                {toggling ? <Loader2 size={15} className="spin" /> : <Power size={15} />}
                <span>
                  {toggling
                    ? confirmAction === 'enable'
                      ? 'Mengaktifkan...'
                      : 'Mematikan...'
                    : confirmAction === 'enable'
                      ? 'Ya, Aktifkan'
                      : 'Ya, Matikan'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
