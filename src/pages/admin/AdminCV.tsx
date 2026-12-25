import { useState, useEffect } from 'react';
import { getCVSettings, updateCVSettings, uploadCV, deleteCVFile } from '@/lib/supabase';
import { toast } from 'sonner';
import { AdminCardsGridSkeleton } from '@/components/skeletons/PageSkeletons';
import {
  FileText,
  Save,
  Loader2,
  AlertTriangle,
  Globe,
  RefreshCw,
  Copy,
  Upload,
  ExternalLink,
  CheckCircle2,
  FileCheck,
} from 'lucide-react';

interface CVCardConfig {
  id: 'cv_en' | 'cv_id';
  lang: 'en' | 'id';
  title: string;
  subtitle: string;
  badgeText: string;
  badgeStyle: React.CSSProperties;
  iconBgStyle: React.CSSProperties;
  hoverBorderClass: string;
  linkColorClass: string;
  uploadTitle: string;
  icon: typeof Globe;
}

const CV_CARDS: CVCardConfig[] = [
  {
    id: 'cv_en',
    lang: 'en',
    title: 'CV (English / Default)',
    subtitle: 'Digunakan saat pengunjung memilih Bahasa Inggris',
    badgeText: 'Default',
    badgeStyle: {
      backgroundColor: '#eff6ff',
      color: '#1d4ed8',
      borderColor: '#bfdbfe',
    },
    iconBgStyle: {
      backgroundColor: '#eff6ff',
      color: '#2563eb',
      borderColor: '#dbeafe',
    },
    hoverBorderClass: 'hover:border-blue-300',
    linkColorClass: 'text-blue-600 hover:text-blue-800',
    uploadTitle: 'Sedang mengunggah file PDF English...',
    icon: Globe,
  },
  {
    id: 'cv_id',
    lang: 'id',
    title: 'CV (Bahasa Indonesia)',
    subtitle: 'Digunakan saat pengunjung memilih Bahasa Indonesia',
    badgeText: 'ID Version',
    badgeStyle: {
      backgroundColor: '#ecfdf5',
      color: '#047857',
      borderColor: '#a7f3d0',
    },
    iconBgStyle: {
      backgroundColor: '#ecfdf5',
      color: '#059669',
      borderColor: '#d1fae5',
    },
    hoverBorderClass: 'hover:border-emerald-300',
    linkColorClass: 'text-emerald-600 hover:text-emerald-800',
    uploadTitle: 'Sedang mengunggah file PDF Indonesia...',
    icon: FileCheck,
  },
];

const inputBaseClass =
  'w-full rounded-xl border-[1.5px] border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all hover:border-slate-300 hover:bg-white focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-600/10';

export default function AdminCV() {
  const [links, setLinks] = useState<{ cv_en: string; cv_id: string }>({
    cv_en: '',
    cv_id: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<{ en: boolean; id: boolean }>({
    en: false,
    id: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [tableMissing, setTableMissing] = useState(false);

  const fetchCVLinks = async () => {
    setLoading(true);
    setError(null);
    setTableMissing(false);
    try {
      const data = await getCVSettings();
      const mapped = { cv_en: '', cv_id: '' };
      data.forEach((item) => {
        if (item.id === 'cv_en') mapped.cv_en = item.url;
        if (item.id === 'cv_id') mapped.cv_id = item.url;
      });
      setLinks(mapped);
    } catch (err: unknown) {
      const e = err as { code?: string; message?: string };
      console.error('Error fetching CV links:', err);
      if (
        e?.code === 'PGRST116' ||
        e?.message?.includes('relation') ||
        e?.message?.includes('does not exist')
      ) {
        setTableMissing(true);
      } else {
        setError(e?.message || 'Gagal memuat data CV.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCVLinks();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await Promise.all([
        updateCVSettings('cv_en', links.cv_en),
        updateCVSettings('cv_id', links.cv_id),
      ]);
      toast.success('Link CV berhasil diperbarui!');
      fetchCVLinks();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan';
      toast.error('Gagal menyimpan link CV: ' + msg);
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    lang: 'en' | 'id'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Hanya file PDF yang diperbolehkan untuk CV.');
      return;
    }

    setUploading((prev) => ({ ...prev, [lang]: true }));

    try {
      const oldUrl = lang === 'en' ? links.cv_en : links.cv_id;
      const fileName = lang === 'en' ? 'cv-english' : 'cv-indonesia';
      const newUrl = await uploadCV(file, fileName);
      if (oldUrl) await deleteCVFile(oldUrl);
      setLinks((prev) => ({
        ...prev,
        [lang === 'en' ? 'cv_en' : 'cv_id']: newUrl,
      }));
      toast.success(
        `File CV (${lang === 'en' ? 'English' : 'Indonesia'}) berhasil diunggah!`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan';
      toast.error('Gagal mengunggah file CV: ' + msg);
    } finally {
      setUploading((prev) => ({ ...prev, [lang]: false }));
      e.target.value = '';
    }
  };

  const copySQL = () => {
    const sql = `CREATE TABLE IF NOT EXISTS cv_settings (
  id VARCHAR(50) PRIMARY KEY,
  url TEXT NOT NULL,
  description TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE cv_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access" ON cv_settings FOR SELECT USING (true);
CREATE POLICY "Allow authenticated all" ON cv_settings FOR ALL TO authenticated USING (true);

INSERT INTO cv_settings (id, url, description) VALUES
('cv_en', 'https://drive.google.com/file/d/11IWyd4FVIs1QjJGyMLBSaVOV83W-2fwe/view?usp=sharing', 'CV English / Default'),
('cv_id', 'https://drive.google.com/file/d/11IWyd4FVIs1QjJGyMLBSaVOV83W-2fwe/view?usp=sharing', 'CV Indonesia')
ON CONFLICT (id) DO NOTHING;`;
    navigator.clipboard.writeText(sql);
    toast.success('Query SQL berhasil disalin!');
  };

  const isUploadingAny = uploading.en || uploading.id;

  return (
    <div className="admin-section">
      {/* Compact Action Bar (title already shown in Topbar) */}
      <div className="page-hero">
        <div className="page-hero-inner">
          <div className="page-hero-left">
            <div className="page-hero-meta">
              <span className="count-badge">2 Bahasa</span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                  links.cv_en
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                EN: {links.cv_en ? 'Terisi' : 'Kosong'}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                  links.cv_id
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                ID: {links.cv_id ? 'Terisi' : 'Kosong'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-slate-50 text-slate-600 border border-slate-200">
                bucket: /cv
              </span>
            </div>
          </div>
          <div className="page-hero-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={fetchCVLinks}
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              Refresh
            </button>
            <button
              id="save-cv-btn"
              type="button"
              className="btn-primary"
              onClick={handleSave}
              disabled={saving || isUploadingAny || loading || tableMissing}
            >
              {saving ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <AdminCardsGridSkeleton count={2} columns="grid-cols-1 lg:grid-cols-2" />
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
                  cv_settings
                </code>{' '}
                belum ditemukan di Supabase. Silakan jalankan query di bawah pada Supabase SQL Editor.
              </p>
            </div>
          </div>

          <div className="relative rounded-xl border border-slate-200 bg-slate-900 p-4 text-slate-200">
            <button
              type="button"
              onClick={copySQL}
              className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-all"
            >
              <Copy size={14} /> Salin SQL
            </button>
            <pre className="text-xs font-mono text-slate-300 overflow-x-auto whitespace-pre-wrap leading-relaxed pr-24">
{`CREATE TABLE IF NOT EXISTS cv_settings (
  id VARCHAR(50) PRIMARY KEY,
  url TEXT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE cv_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read" ON cv_settings FOR SELECT USING (true);
CREATE POLICY "Allow auth all"    ON cv_settings FOR ALL TO authenticated USING (true);

INSERT INTO cv_settings (id, url) VALUES
  ('cv_en', 'https://your-cv-link-en'),
  ('cv_id', 'https://your-cv-link-id')
ON CONFLICT (id) DO NOTHING;`}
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

          {/* 2-Column CV Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
            {CV_CARDS.map((card) => {
              const Icon = card.icon;
              const value = links[card.id];
              const isUploading = uploading[card.lang];
              const inputId = `cv-url-${card.lang}`;
              const fileInputId = `file-${card.lang}`;

              return (
                <div
                  key={card.id}
                  className={`bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm ${card.hoverBorderClass} transition-all flex flex-col justify-between gap-4`}
                >
                  <div className="space-y-5">
                    {/* Card Header */}
                    <div className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-2.5 pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-11 h-11 rounded-xl border flex items-center justify-center shrink-0"
                          style={card.iconBgStyle}
                        >
                          <Icon size={21} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-slate-900 text-sm sm:text-base truncate">
                            {card.title}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                            {card.subtitle}
                          </p>
                        </div>
                      </div>
                      <span
                        className="text-[11px] font-bold px-2.5 py-1 rounded-full border shrink-0"
                        style={card.badgeStyle}
                      >
                        {card.badgeText}
                      </span>
                    </div>

                    {/* URL Input */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor={inputId}
                          className="block text-xs font-bold text-slate-700"
                        >
                          Tautan URL CV <span className="text-rose-500">*</span>
                        </label>
                        {value && (
                          <a
                            href={value}
                            target="_blank"
                            rel="noreferrer"
                            className={`inline-flex items-center gap-1 font-bold text-xs ${card.linkColorClass}`}
                          >
                            <ExternalLink size={12} />
                            <span>Buka Link</span>
                          </a>
                        )}
                      </div>
                      <input
                        id={inputId}
                        type="url"
                        className={inputBaseClass}
                        value={value}
                        onChange={(e) =>
                          setLinks((prev) => ({
                            ...prev,
                            [card.id]: e.target.value,
                          }))
                        }
                        placeholder="https://drive.google.com/file/d/.../view atau URL PDF"
                        required
                      />
                    </div>

                    {/* Dropzone Upload */}
                    <div className="space-y-1.5">
                      <span className="block text-xs font-bold text-slate-700">
                        Unggah File PDF Baru (Otomatis Update Tautan)
                      </span>
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => document.getElementById(fileInputId)?.click()}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            document.getElementById(fileInputId)?.click();
                          }
                        }}
                        className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                          isUploading
                            ? 'border-blue-400 bg-blue-50/50'
                            : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50 bg-slate-50/60'
                        }`}
                      >
                        {isUploading ? (
                          <div className="flex flex-col items-center gap-1.5">
                            <Loader2 size={24} className="spin text-blue-600" />
                            <p className="text-xs font-bold text-blue-700">
                              {card.uploadTitle}
                            </p>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-1.5">
                            <div
                              className="w-10 h-10 rounded-full border flex items-center justify-center"
                              style={card.iconBgStyle}
                            >
                              <Upload size={18} />
                            </div>
                            <p className="text-xs font-bold text-slate-700">
                              Klik di sini untuk upload PDF baru
                            </p>
                            <span className="text-[11px] text-slate-400">
                              Format PDF • Maksimal 10MB
                            </span>
                          </div>
                        )}
                      </div>
                      <input
                        id={fileInputId}
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, card.lang)}
                        disabled={isUploading}
                      />
                    </div>
                  </div>

                  {/* Storage Status Footer */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    {value?.includes('/storage/v1/object/public/') ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                        <CheckCircle2 size={15} />
                        <span>Tersimpan di Supabase Storage</span>
                      </span>
                    ) : (
                      <span className="text-slate-400 font-medium">
                        {value ? 'Menggunakan tautan eksternal' : 'Belum ada tautan diatur'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </form>
      )}
    </div>
  );
}
