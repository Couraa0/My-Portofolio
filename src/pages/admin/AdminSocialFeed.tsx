import { useState, useEffect } from 'react';
import {
  Plus, Pencil, Trash2, X, Loader2, Linkedin, Instagram,
  Eye, EyeOff, ExternalLink, Share2, Sparkles
} from 'lucide-react';
import {
  getAllSocialPosts,
  createSocialPost,
  updateSocialPost,
  deleteSocialPost,
  SocialPost,
} from '@/lib/supabase';
import { AdminCardsGridSkeleton } from '@/components/skeletons/PageSkeletons';
import {
  AdminSearchInput,
  AdminFilterTabs,
  AdminFilterMeta,
} from '@/components/admin/AdminFilterBar';
import {
  MobileReorderList,
  mergeFilteredReorder,
  persistSortOrder,
} from '@/components/admin/MobileAdminList';
import { toast } from 'sonner';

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
  const [savingOrder, setSavingOrder] = useState(false);
  const [error, setError] = useState('');
  const [filterPlatform, setFilterPlatform] = useState<'all' | 'linkedin' | 'instagram'>('all');
  const [search, setSearch] = useState('');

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

  const handleCommitOrder = async (ordered: SocialPost[]) => {
    setSavingOrder(true);
    try {
      const normalized = await persistSortOrder(ordered, updateSocialPost);
      setPosts(normalized);
      toast.success('Urutan social feed berhasil diperbarui!');
    } catch (e: unknown) {
      setError((e as Error).message);
      toast.error('Gagal menyimpan urutan social feed.');
    } finally {
      setSavingOrder(false);
    }
  };

  const filtered = posts.filter((p) => {
    const matchPlatform = filterPlatform === 'all' || p.platform === filterPlatform;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      (p.label || '').toLowerCase().includes(q) ||
      p.embed_url.toLowerCase().includes(q) ||
      p.platform.toLowerCase().includes(q);
    return matchPlatform && matchSearch;
  });
  const linkedInCount = posts.filter(p => p.platform === 'linkedin').length;
  const instagramCount = posts.filter(p => p.platform === 'instagram').length;

  return (
    <div className="admin-section">
      {/* Unified Command Card */}
      <div className="page-hero">
        <div className="page-hero-inner">
          <div className="page-hero-left">
            <div className="page-hero-meta">
              <span className="count-badge">{posts.length} Post</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#f7f8fa] text-zinc-700 border border-[#ebecef]">
                {linkedInCount} LinkedIn
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                {instagramCount} Instagram
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                {posts.filter((p) => p.active !== false).length} Aktif
              </span>
            </div>
          </div>
          <div className="page-hero-actions">
            <button onClick={openCreate} className="btn-primary">
              <Plus size={18} /> Tambah Post
            </button>
          </div>
        </div>

        {/* Embedded Toolbar / Filters */}
        <div className="page-toolbar">
          <div className="admin-filter-row">
            <AdminSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Cari label atau URL embed post..."
            />

            <AdminFilterTabs
              activeId={filterPlatform}
              onChange={(id) => setFilterPlatform(id as 'all' | 'linkedin' | 'instagram')}
              items={[
                {
                  id: 'linkedin',
                  label: 'LinkedIn',
                  count: linkedInCount,
                  icon: <Linkedin size={13} />,
                  tone: 'blue',
                },
                {
                  id: 'instagram',
                  label: 'Instagram',
                  count: instagramCount,
                  icon: <Instagram size={13} />,
                  tone: 'instagram',
                },
                {
                  id: 'all',
                  label: 'Semua',
                  count: posts.length,
                  tone: 'slate',
                  spanFull: true,
                },
              ]}
            />
          </div>

          <AdminFilterMeta
            shownCount={filtered.length}
            totalCount={posts.length}
            itemLabel="postingan"
            hasActiveFilter={Boolean(search.trim() || filterPlatform !== 'all')}
            onReset={() => {
              setSearch('');
              setFilterPlatform('all');
            }}
          />
        </div>
      </div>

      {error && !showModal && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">{error}</div>
      )}

      {/* Posts Grid */}
      {loading ? (
        <AdminCardsGridSkeleton count={4} columns="grid-cols-1 md:grid-cols-2" />
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
            <Share2 size={28} />
          </div>
          <h3 className="font-bold text-slate-800 text-base">Belum ada post di feed</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            Klik tombol "Tambah Post" untuk mulai menambahkan embed LinkedIn atau Instagram ke halaman utama.
          </p>
          <button onClick={openCreate} className="btn-primary mt-4">
            <Plus size={16} /> Tambah Post Pertama
          </button>
        </div>
      ) : (
        <>
          {/* Mobile Swipe/Drag Reorder Cards */}
          <div className="md:hidden">
            <MobileReorderList
              items={filtered}
              canReorder={true}
              savingOrder={savingOrder}
              emptyText="Belum ada post di feed"
              onReorderState={(nextFiltered) =>
                setPosts((prev) => mergeFilteredReorder(prev, nextFiltered))
              }
              onCommitOrder={(nextFiltered) =>
                handleCommitOrder(mergeFilteredReorder(posts, nextFiltered))
              }
              renderCard={(post) => (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5 pr-10">
                    {post.platform === 'linkedin' ? (
                      <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shrink-0">
                        <Linkedin size={16} />
                      </div>
                    ) : (
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0"
                        style={{ background: 'linear-gradient(135deg, #833ab4, #fd1d1d, #fcb045)' }}
                      >
                        <Instagram size={16} />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 leading-snug">{post.label}</p>
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span className="text-[10px] text-slate-400 capitalize font-medium">
                          {post.platform}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold ${
                            post.active
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border border-slate-200'
                          }`}
                        >
                          {post.active ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-600 font-mono break-all line-clamp-2 bg-slate-50 rounded-xl p-2 border border-slate-200/60">
                    {post.embed_url}
                  </p>
                </div>
              )}
              renderActions={(post) => (
                <>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(post)}
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-all ${
                      post.active
                        ? 'border-slate-200 text-slate-600 bg-white'
                        : 'border-emerald-200 text-emerald-600 bg-emerald-50'
                    }`}
                    aria-label={post.active ? 'Nonaktifkan post' : 'Aktifkan post'}
                  >
                    {post.active ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                  <a
                    href={post.embed_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 flex items-center justify-center"
                    aria-label="Buka link post"
                  >
                    <ExternalLink size={14} />
                  </a>
                  <button
                    type="button"
                    onClick={() => openEdit(post)}
                    className="btn-edit !w-8 !h-8"
                    aria-label="Edit post"
                  >
                    <Pencil size={14} />
                  </button>
                  {deleteId === post.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDelete(post.id!)}
                        disabled={saving}
                        className="px-2.5 h-8 bg-red-600 text-white rounded-lg text-[11px] font-bold"
                      >
                        {saving ? '...' : 'Hapus'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(null)}
                        className="px-2 h-8 bg-slate-100 text-slate-600 rounded-lg text-[11px] font-bold"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDeleteId(post.id!)}
                      className="btn-delete !w-8 !h-8"
                      aria-label="Hapus post"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </>
              )}
            />
          </div>

          {/* Desktop Cards Grid */}
          <div className="hidden md:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((post) => (
            <div
              key={post.id}
              className={`relative bg-white rounded-[24px] border shadow-xs p-5 flex flex-col gap-3.5 transition-all duration-200 hover:shadow-md ${
                post.active ? 'border-[#ebecef]' : 'border-[#ebecef] opacity-60 bg-[#f7f8fa]'
              }`}
            >
              {/* Platform Badge */}
              <div className="flex items-center gap-2.5">
                {post.platform === 'linkedin' ? (
                  <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shrink-0">
                    <Linkedin size={16} />
                  </div>
                ) : (
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0"
                    style={{ background: 'linear-gradient(135deg, #833ab4, #fd1d1d, #fcb045)' }}
                  >
                    <Instagram size={16} />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{post.label}</p>
                  <p className="text-[10px] text-slate-400 capitalize font-medium">
                    {post.platform} • Urutan #{post.sort_order ?? 0}
                  </p>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    post.active
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-500 border border-slate-200'
                  }`}
                >
                  {post.active ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>

              {/* Embed URL Preview */}
              <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/60">
                <p className="text-[10px] text-slate-400 mb-0.5 font-mono uppercase tracking-wider font-semibold">Embed Link</p>
                <p className="text-[11px] text-slate-600 font-mono break-all leading-relaxed line-clamp-2">
                  {post.embed_url}
                </p>
              </div>

              {/* Actions Toolbar */}
              <div className="flex items-center gap-2 mt-auto pt-2 border-t border-slate-100">
                <button
                  onClick={() => handleToggleActive(post)}
                  title={post.active ? 'Nonaktifkan tampilan di web' : 'Aktifkan tampilan di web'}
                  className={`p-2 rounded-lg border text-xs font-semibold flex items-center gap-1 transition-all ${
                    post.active
                      ? 'border-slate-200 text-slate-600 hover:bg-slate-100'
                      : 'border-emerald-200 text-emerald-600 bg-emerald-50 hover:bg-emerald-100'
                  }`}
                >
                  {post.active ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                <a
                  href={post.embed_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Buka link asli di tab baru"
                  className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 transition-all"
                >
                  <ExternalLink size={14} />
                </a>
                <button
                  onClick={() => openEdit(post)}
                  title="Edit post"
                  className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 transition-all"
                >
                  <Pencil size={14} />
                </button>
                {deleteId === post.id ? (
                  <div className="flex items-center gap-1.5 ml-auto">
                    <span className="text-[11px] text-red-600 font-bold">Yakin?</span>
                    <button
                      onClick={() => handleDelete(post.id!)}
                      disabled={saving}
                      className="px-2.5 py-1 bg-red-600 text-white rounded-md text-[11px] font-bold hover:bg-red-700 disabled:opacity-50"
                    >
                      {saving ? '...' : 'Ya'}
                    </button>
                    <button
                      onClick={() => setDeleteId(null)}
                      className="px-2 py-1 bg-slate-100 text-slate-600 rounded-md text-[11px] font-bold hover:bg-slate-200"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDeleteId(post.id!)}
                    title="Hapus post"
                    className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:border-red-300 hover:text-red-600 hover:bg-red-50 transition-all ml-auto"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
          </div>
        </>
      )}

      {/* Modern Add / Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">
                {editId ? 'Edit Postingan Social Feed' : 'Tambah Postingan Social Feed'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="modal-close"
                aria-label="Tutup"
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              {/* Platform Selector */}
              <div>
                <label className="form-label">
                  <span>Platform Sosial Media *</span>
                </label>
                <div className="flex gap-3">
                  {PLATFORM_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, platform: opt.value as 'linkedin' | 'instagram' }))}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-bold transition-all ${
                        form.platform === opt.value
                          ? opt.value === 'linkedin'
                            ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20'
                            : 'text-white border-transparent shadow-md shadow-pink-500/20'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                      style={
                        form.platform === opt.value && opt.value === 'instagram'
                          ? { background: 'linear-gradient(135deg, #833ab4, #fd1d1d, #fcb045)', borderColor: 'transparent' }
                          : {}
                      }
                    >
                      {opt.value === 'linkedin' ? <Linkedin size={16} /> : <Instagram size={16} />}
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Label */}
              <div className="form-group">
                <label className="form-label">
                  <span>Judul / Label Postingan *</span>
                </label>
                <input
                  type="text"
                  value={form.label}
                  onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                  placeholder={form.platform === 'linkedin' ? 'LinkedIn Update #1' : 'Instagram Post #1'}
                  className="form-input"
                />
              </div>

              {/* Embed URL */}
              <div className="form-group">
                <label className="form-label">
                  <span>{form.platform === 'linkedin' ? 'LinkedIn Embed URL *' : 'Instagram Permalink / Embed URL *'}</span>
                </label>
                <input
                  type="url"
                  value={form.embed_url}
                  onChange={(e) => setForm((f) => ({ ...f, embed_url: e.target.value }))}
                  placeholder={
                    form.platform === 'linkedin'
                      ? 'https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:...'
                      : 'https://www.instagram.com/p/...'
                  }
                  className="form-input font-mono text-xs"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  {form.platform === 'linkedin'
                    ? '💡 LinkedIn: klik Share di post → Embed → copy src URL iframe'
                    : '💡 Instagram: copy link post di browser, contoh: https://www.instagram.com/p/Dasn4-8z_Gr/'}
                </p>
              </div>

              {/* Sort Order & Active */}
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">
                    <span>Urutan Tampilan (Sort Order)</span>
                  </label>
                  <input
                    type="number"
                    value={form.sort_order ?? 0}
                    onChange={(e) => setForm((f) => ({ ...f, sort_order: parseInt(e.target.value) || 0 }))}
                    min={0}
                    className="form-input"
                  />
                  <p className="text-[11px] text-slate-400 mt-0.5">Angka lebih kecil tampil di urutan pertama</p>
                </div>
                <div className="form-group justify-center">
                  <label className="form-label">
                    <span>Status Publikasi</span>
                  </label>
                  <div className="flex items-center gap-2 mt-1">
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, active: !f.active }))}
                      className={`relative w-12 h-6 rounded-full transition-colors duration-200 cursor-pointer border-0 ${
                        form.active ? 'bg-[#18181b]' : 'bg-zinc-300'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                          form.active ? 'translate-x-6' : 'translate-x-0'
                        }`}
                      />
                    </button>
                    <span className="text-xs font-semibold text-slate-700">
                      {form.active ? 'Tampil di Website' : 'Disembunyikan'}
                    </span>
                  </div>
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                  {error}
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button
                onClick={() => setShowModal(false)}
                className="btn-secondary"
                disabled={saving}
              >
                Batal
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="btn-primary"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : null}
                <span>{saving ? 'Menyimpan...' : editId ? 'Simpan Perubahan' : 'Tambahkan ke Feed'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
