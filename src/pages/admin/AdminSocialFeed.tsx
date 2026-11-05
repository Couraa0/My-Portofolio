import { useState, useEffect } from 'react';
import {
  Plus, Pencil, Trash2, X, Loader2, Linkedin, Instagram,
  Eye, EyeOff, ExternalLink, Info
} from 'lucide-react';
import {
  getAllSocialPosts,
  createSocialPost,
  updateSocialPost,
  deleteSocialPost,
  SocialPost,
} from '@/lib/supabase';

const PLATFORM_OPTIONS = [
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'instagram', label: 'Instagram' },
];

const emptyForm: Omit<SocialPost, 'id' | 'created_at'> = {
  platform: 'linkedin',
  label: '',
  embed_url: '',
  sort_order: 0,
  active: true,
};

export default function AdminSocialFeed() {
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<SocialPost, 'id' | 'created_at'>>(emptyForm);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [filterPlatform, setFilterPlatform] = useState<'all' | 'linkedin' | 'instagram'>('all');

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const data = await getAllSocialPosts();
      setPosts(data);
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPosts(); }, []);

  const openCreate = () => {
    setForm(emptyForm);
    setEditId(null);
    setError('');
    setShowModal(true);
  };

  const openEdit = (post: SocialPost) => {
    setForm({
      platform: post.platform,
      label: post.label,
      embed_url: post.embed_url,
      sort_order: post.sort_order ?? 0,
      active: post.active ?? true,
    });
    setEditId(post.id!);
    setError('');
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.label.trim() || !form.embed_url.trim()) {
      setError('Label dan Embed URL wajib diisi.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (editId) {
        await updateSocialPost(editId, form);
      } else {
        await createSocialPost(form);
      }
      setShowModal(false);
      await fetchPosts();
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setSaving(true);
    try {
      await deleteSocialPost(id);
      setDeleteId(null);
      await fetchPosts();
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (post: SocialPost) => {
    try {
      await updateSocialPost(post.id!, { active: !post.active });
      await fetchPosts();
    } catch (e: unknown) {
      setError((e as Error).message);
    }
  };

  const filtered = filterPlatform === 'all' ? posts : posts.filter(p => p.platform === filterPlatform);
  const linkedInCount = posts.filter(p => p.platform === 'linkedin').length;
  const instagramCount = posts.filter(p => p.platform === 'instagram').length;

  return (
    <div className="dashboard-page">
      {/* Header */}
      <div className="dashboard-banner">
        <div className="banner-content">
          <div className="banner-text">
            <h2 className="banner-title">Social Feed Manager 📱</h2>
            <p className="banner-subtitle">
              Kelola embed link Instagram dan LinkedIn yang tampil di halaman utama portfolio.
              Data disimpan di Supabase dan langsung terupdate di website.
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700 flex items-center gap-1">
                <Linkedin size={12} /> {linkedInCount} LinkedIn
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-pink-100 text-pink-700 flex items-center gap-1">
                <Instagram size={12} /> {instagramCount} Instagram
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-5">
        <div className="flex items-center gap-2">
          {(['all', 'linkedin', 'instagram'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setFilterPlatform(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${filterPlatform === p
                  ? p === 'linkedin'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : p === 'instagram'
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white border-transparent'
                      : 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                }`}
            >
              {p === 'all' ? 'Semua' : p === 'linkedin' ? 'LinkedIn' : 'Instagram'}
            </button>
          ))}
        </div>
        <button onClick={openCreate} className="btn-admin btn-admin-primary ml-auto flex items-center gap-2">
          <Plus size={16} /> Tambah Post
        </button>
      </div>

      {error && !showModal && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}

      {/* Posts Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-blue-500" size={32} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <div className="text-5xl mb-4">📭</div>
          <p className="font-medium">Belum ada social post.</p>
          <p className="text-sm mt-1">Klik "Tambah Post" untuk menambahkan embed LinkedIn atau Instagram.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((post) => (
            <div
              key={post.id}
              className={`relative bg-white rounded-2xl border shadow-sm p-4 flex flex-col gap-3 transition-all duration-200 ${post.active ? 'border-slate-200 opacity-100' : 'border-slate-100 opacity-60'
                }`}
            >
              {/* Platform Badge */}
              <div className="flex items-center gap-2">
                {post.platform === 'linkedin' ? (
                  <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center">
                    <Linkedin size={14} className="text-white" />
                  </div>
                ) : (
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg, #833ab4, #fd1d1d, #fcb045)' }}
                  >
                    <Instagram size={14} className="text-white" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">{post.label}</p>
                  <p className="text-[10px] text-slate-400 capitalize">{post.platform} · Order #{post.sort_order ?? 0}</p>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${post.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  {post.active ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>

              {/* Embed URL Preview */}
              <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                <p className="text-[10px] text-slate-400 mb-0.5 font-mono uppercase tracking-wider">Embed URL</p>
                <p className="text-[11px] text-slate-600 font-mono break-all leading-relaxed line-clamp-2">
                  {post.embed_url}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 mt-auto">
                <button
                  onClick={() => handleToggleActive(post)}
                  title={post.active ? 'Nonaktifkan' : 'Aktifkan'}
                  className="p-2 rounded-lg border border-slate-200 hover:border-slate-400 text-slate-500 hover:text-slate-800 transition-colors"
                >
                  {post.active ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
                <a
                  href={post.embed_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Buka URL"
                  className="p-2 rounded-lg border border-slate-200 hover:border-blue-400 text-slate-500 hover:text-blue-600 transition-colors"
                >
                  <ExternalLink size={14} />
                </a>
                <button
                  onClick={() => openEdit(post)}
                  className="p-2 rounded-lg border border-slate-200 hover:border-blue-400 text-slate-500 hover:text-blue-600 transition-colors"
                >
                  <Pencil size={14} />
                </button>
                {deleteId === post.id ? (
                  <div className="flex items-center gap-1 ml-auto">
                    <span className="text-[11px] text-red-500 font-medium">Hapus?</span>
                    <button
                      onClick={() => handleDelete(post.id!)}
                      disabled={saving}
                      className="px-2 py-1 bg-red-500 text-white rounded text-[11px] font-bold hover:bg-red-600 disabled:opacity-50"
                    >
                      {saving ? '...' : 'Ya'}
                    </button>
                    <button
                      onClick={() => setDeleteId(null)}
                      className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-[11px] font-bold hover:bg-slate-200"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDeleteId(post.id!)}
                    className="p-2 rounded-lg border border-slate-200 hover:border-red-400 text-slate-500 hover:text-red-600 transition-colors ml-auto"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-slate-800">
                {editId ? 'Edit Social Post' : 'Tambah Social Post'}
              </h3>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Platform */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Platform *</label>
                <div className="flex gap-3">
                  {PLATFORM_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, platform: opt.value as 'linkedin' | 'instagram' }))}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-semibold transition-all ${form.platform === opt.value
                          ? opt.value === 'linkedin'
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'text-white border-transparent'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                        }`}
                      style={
                        form.platform === opt.value && opt.value === 'instagram'
                          ? { background: 'linear-gradient(135deg, #833ab4, #fd1d1d, #fcb045)', borderColor: 'transparent' }
                          : {}
                      }
                    >
                      {opt.value === 'linkedin' ? <Linkedin size={15} /> : <Instagram size={15} />}
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Label */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Label *</label>
                <input
                  type="text"
                  value={form.label}
                  onChange={e => setForm(f => ({ ...f, label: e.target.value }))}
                  placeholder={form.platform === 'linkedin' ? 'LinkedIn Update #1' : 'Instagram Post #1'}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
                />
              </div>

              {/* Embed URL */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {form.platform === 'linkedin' ? 'LinkedIn Embed URL *' : 'Instagram Permalink *'}
                </label>
                <input
                  type="url"
                  value={form.embed_url}
                  onChange={e => setForm(f => ({ ...f, embed_url: e.target.value }))}
                  placeholder={
                    form.platform === 'linkedin'
                      ? 'https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:XXXXX?collapsed=1'
                      : 'https://www.instagram.com/p/SHORTCODE/'
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  {form.platform === 'linkedin'
                    ? '💡 Di LinkedIn: klik Share → Embed → copy URL dari iframe src'
                    : '💡 Di Instagram: copy URL dari browser saat buka post, contoh: https://www.instagram.com/p/ABC123/'}
                </p>
              </div>

              {/* Sort Order & Active */}
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Sort Order</label>
                  <input
                    type="number"
                    value={form.sort_order ?? 0}
                    onChange={e => setForm(f => ({ ...f, sort_order: parseInt(e.target.value) || 0 }))}
                    min={0}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Angka kecil = tampil lebih dulu</p>
                </div>
                <div className="flex flex-col justify-center">
                  <label className="block text-xs font-semibold text-slate-700 mb-2">Aktif</label>
                  <button
                    type="button"
                    onClick={() => setForm(f => ({ ...f, active: !f.active }))}
                    className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${form.active ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${form.active ? 'translate-x-5' : 'translate-x-0'}`}
                    />
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">{error}</div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="btn-admin btn-admin-secondary flex-1">
                Batal
              </button>
              <button onClick={handleSave} disabled={saving} className="btn-admin btn-admin-primary flex-1 flex items-center justify-center gap-2">
                {saving ? <Loader2 size={15} className="animate-spin" /> : null}
                {saving ? 'Menyimpan...' : editId ? 'Simpan Perubahan' : 'Tambah Post'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
