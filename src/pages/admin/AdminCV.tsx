import { useState, useEffect } from 'react';
import { getCVSettings, updateCVSettings, uploadCV, deleteCVFile, type CVSettings } from '@/lib/supabase';
import { toast } from 'sonner';
import {
  FileText,
  Save,
  Loader2,
  AlertTriangle,
  Globe,
  Check,
  RefreshCw,
  Copy,
  Upload,
  ExternalLink,
  Info,
  CheckCircle2,
  Sparkles,
  FileCheck,
} from 'lucide-react';

export default function AdminCV() {
  const [links, setLinks] = useState<{ cv_en: string; cv_id: string }>({
    cv_en: '',
    cv_id: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingEn, setUploadingEn] = useState(false);
  const [uploadingId, setUploadingId] = useState(false);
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
    } catch (err: any) {
      console.error('Error fetching CV links:', err);
      if (err.code === 'PGRST116' || err.message?.includes('relation') || err.message?.includes('does not exist')) {
        setTableMissing(true);
      } else {
        setError(err.message || 'Gagal memuat data CV.');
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
    } catch (err: any) {
      toast.error('Gagal menyimpan link CV: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, lang: 'en' | 'id') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Hanya file PDF yang diperbolehkan untuk CV.');
      return;
    }

    if (lang === 'en') setUploadingEn(true);
    else setUploadingId(true);

    try {
      const oldUrl = lang === 'en' ? links.cv_en : links.cv_id;
      const fileName = lang === 'en' ? 'cv-english' : 'cv-indonesia';
      const newUrl = await uploadCV(file, fileName);
      if (oldUrl) await deleteCVFile(oldUrl);
      setLinks((prev) => ({
        ...prev,
        [lang === 'en' ? 'cv_en' : 'cv_id']: newUrl,
      }));
      toast.success(`File CV (${lang === 'en' ? 'English' : 'Indonesia'}) berhasil diunggah!`);
    } catch (err: any) {
      toast.error('Gagal mengunggah file CV: ' + err.message);
    } finally {
      if (lang === 'en') setUploadingEn(false);
      else setUploadingId(false);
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

  return (
    <div className="admin-section">
      {/* Page Hero Header */}
      <div className="page-hero">
        <div className="page-hero-inner">
          <div className="page-hero-left">
            <div className="page-hero-icon page-hero-icon-blue">
              <FileText size={24} />
            </div>
            <div>
              <h2 className="page-hero-title">
                CV & Resume Settings
                <span className="count-badge">2 Bahasa</span>
              </h2>
              <p className="page-hero-desc">
                Kelola tautan file Google Drive / PDF dan unggah langsung resume untuk versi Bahasa Inggris & Indonesia.
              </p>
            </div>
          </div>
          <div className="page-hero-actions">
            <button className="btn-secondary" onClick={fetchCVLinks} disabled={loading}>
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              Refresh
            </button>
            <button
              id="save-cv-btn"
              className="btn-primary"
              onClick={handleSave as any}
              disabled={saving || uploadingEn || uploadingId}
            >
              {saving ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </div>
      </div>

      {/* Info Guide Card */}
      <div className="p-4 rounded-xl border border-blue-200/80 bg-blue-50/50 flex gap-3 items-start text-xs text-blue-900 shadow-sm">
        <Info size={18} className="mt-0.5 shrink-0 text-blue-600" />
        <div className="flex-1">
          <strong className="text-sm font-bold text-blue-950 block mb-1">Informasi Sinkronisasi CV Portofolio:</strong>
          <p className="text-blue-800 leading-relaxed">
            Tombol <span className="font-semibold text-blue-900">"Download CV"</span> di halaman utama dan header website akan otomatis mengarahkan pengunjung ke versi CV yang sesuai dengan pilihan bahasa aktif mereka (<span className="font-semibold text-blue-900">English</span> atau <span className="font-semibold text-blue-900">Bahasa Indonesia</span>).
          </p>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
          <Loader2 size={32} className="spin mx-auto mb-3 text-blue-600" />
          <p className="font-semibold text-sm">Memuat pengaturan CV...</p>
        </div>
      ) : tableMissing ? (
        <div className="bg-white rounded-2xl border border-amber-200 p-6 shadow-sm space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shrink-0">
              <AlertTriangle size={22} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base mb-1">Tabel Database Belum Dibuat</h3>
              <p className="text-sm text-slate-600">
                Tabel <code className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-mono text-xs border border-slate-200">cv_settings</code> belum ditemukan di Supabase. Silakan jalankan query di bawah pada Supabase SQL Editor.
              </p>
            </div>
          </div>

          <div className="relative rounded-xl border border-slate-200 bg-slate-900 p-4 text-slate-200">
            <button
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
        <form onSubmit={handleSave} className="space-y-6">
          {error && (
            <div className="form-error flex items-center gap-2">
              <AlertTriangle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* 2-Column CV Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* English CV Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:border-blue-300 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
                      <Globe size={22} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">CV (English / Default)</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Digunakan saat pengunjung memilih bahasa Inggris</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    Default
                  </span>
                </div>

                <div className="form-group mb-4">
                  <label className="form-label text-slate-800 font-semibold text-xs mb-1.5 flex items-center justify-between">
                    <span>Tautan URL CV *</span>
                    {links.cv_en && (
                      <a
                        href={links.cv_en}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-bold text-xs"
                      >
                        <ExternalLink size={12} /> Buka Link
                      </a>
                    )}
                  </label>
                  <input
                    type="url"
                    className="form-input"
                    value={links.cv_en}
                    onChange={(e) => setLinks((prev) => ({ ...prev, cv_en: e.target.value }))}
                    placeholder="https://drive.google.com/file/d/.../view atau URL PDF"
                    required
                  />
                </div>

                {/* Dropzone Upload */}
                <div>
                  <label className="form-label text-slate-800 font-semibold text-xs mb-1.5 block">
                    Unggah File PDF Baru (Otomatis Update Tautan)
                  </label>
                  <div
                    onClick={() => document.getElementById('file-en')?.click()}
                    className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                      uploadingEn
                        ? 'border-blue-400 bg-blue-50/50'
                        : 'border-slate-300 hover:border-blue-500 hover:bg-blue-50/30 bg-slate-50/50'
                    }`}
                  >
                    {uploadingEn ? (
                      <div className="flex flex-col items-center gap-1.5">
                        <Loader2 size={24} className="spin text-blue-600" />
                        <p className="text-xs font-bold text-blue-700">Sedang mengunggah file PDF English...</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5">
                        <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                          <Upload size={18} />
                        </div>
                        <p className="text-xs font-bold text-slate-700">Klik di sini untuk upload PDF baru</p>
                        <span className="text-[11px] text-slate-400">Format PDF • Maksimal 10MB</span>
                      </div>
                    )}
                  </div>
                  <input
                    id="file-en"
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, 'en')}
                    disabled={uploadingEn}
                  />
                </div>
              </div>

              {links.cv_en?.includes('/storage/v1/object/public/') && (
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
                  <CheckCircle2 size={15} />
                  <span>File tersimpan aman di Supabase Storage</span>
                </div>
              )}
            </div>

            {/* Indonesian CV Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:border-emerald-300 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                      <FileCheck size={22} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">CV (Bahasa Indonesia)</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Digunakan saat pengunjung memilih Bahasa Indonesia</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    ID Version
                  </span>
                </div>

                <div className="form-group mb-4">
                  <label className="form-label text-slate-800 font-semibold text-xs mb-1.5 flex items-center justify-between">
                    <span>Tautan URL CV *</span>
                    {links.cv_id && (
                      <a
                        href={links.cv_id}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-800 font-bold text-xs"
                      >
                        <ExternalLink size={12} /> Buka Link
                      </a>
                    )}
                  </label>
                  <input
                    type="url"
                    className="form-input"
                    value={links.cv_id}
                    onChange={(e) => setLinks((prev) => ({ ...prev, cv_id: e.target.value }))}
                    placeholder="https://drive.google.com/file/d/.../view atau URL PDF"
                    required
                  />
                </div>

                {/* Dropzone Upload */}
                <div>
                  <label className="form-label text-slate-800 font-semibold text-xs mb-1.5 block">
                    Unggah File PDF Baru (Otomatis Update Tautan)
                  </label>
                  <div
                    onClick={() => document.getElementById('file-id')?.click()}
                    className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                      uploadingId
                        ? 'border-emerald-400 bg-emerald-50/50'
                        : 'border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/30 bg-slate-50/50'
                    }`}
                  >
                    {uploadingId ? (
                      <div className="flex flex-col items-center gap-1.5">
                        <Loader2 size={24} className="spin text-emerald-600" />
                        <p className="text-xs font-bold text-emerald-700">Sedang mengunggah file PDF Indonesia...</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5">
                        <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                          <Upload size={18} />
                        </div>
                        <p className="text-xs font-bold text-slate-700">Klik di sini untuk upload PDF baru</p>
                        <span className="text-[11px] text-slate-400">Format PDF • Maksimal 10MB</span>
                      </div>
                    )}
                  </div>
                  <input
                    id="file-id"
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, 'id')}
                    disabled={uploadingId}
                  />
                </div>
              </div>

              {links.cv_id?.includes('/storage/v1/object/public/') && (
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
                  <CheckCircle2 size={15} />
                  <span>File tersimpan aman di Supabase Storage</span>
                </div>
              )}
            </div>

          </div>
        </form>
      )}
    </div>
  );
}
