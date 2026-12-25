import { useState, useEffect, useRef } from 'react';
import {
  Plus, Pencil, Trash2, X, Check, Upload, Loader2, ExternalLink, FileText, Trophy, Tag
} from 'lucide-react';
import {
  AdminSearchInput,
  AdminFilterSelect,
  AdminFilterMeta,
} from '@/components/admin/AdminFilterBar';
import {
  AdminPageSizeControl,
  AdminPaginationBar,
  useAdminPagination,
} from '@/components/admin/AdminPagination';
import {
  getAchievements, createAchievement, updateAchievement, deleteAchievement,
  uploadImage, Achievement
} from '@/lib/supabase';
import { AdminTableSkeleton } from '@/components/skeletons/PageSkeletons';

const emptyForm: Omit<Achievement, 'id' | 'created_at'> = {
  title: '',
  issuer: '',
  issue_date: '',
  credential_id: '',
  credential_url: '',
  images: [],
  type: 'Course',
  category: '',
};

const TYPE_OPTIONS = ['Course', 'Award', 'Profesional', 'Certification', 'Competition'];

const isPdf = (url: string) => url.toLowerCase().includes('.pdf') || url.startsWith('data:application/pdf');

export default function AdminAchievements() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const fetchAchievements = async () => {
    setLoading(true);
    try {
      const data = await getAchievements();
      setAchievements(data);
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAchievements(); }, []);

  const openCreate = () => {
    setForm(emptyForm);
    setEditId(null);
    setImageFiles([]);
    setImagePreviews([]);
    setError('');
    setShowModal(true);
  };

  const openEdit = (achievement: Achievement) => {
    setForm({
      title: achievement.title,
      issuer: achievement.issuer,
      issue_date: achievement.issue_date,
      credential_id: achievement.credential_id || '',
      credential_url: achievement.credential_url || '',
      images: achievement.images || [],
      type: achievement.type,
      category: achievement.category,
    });
    setEditId(achievement.id!);
    setImageFiles([]);
    setImagePreviews([]);
    setError('');
    setShowModal(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setImageFiles((prev) => [...prev, ...files]);

    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImagePreviews((prev) => [...prev, ev.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeExistingImage = (index: number) => {
    setForm(f => ({ ...f, images: f.images?.filter((_, i) => i !== index) || [] }));
  };

  const removeNewImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!form.title || !form.issuer || !form.issue_date) {
      setError('Title, Issuer, dan Issue Date wajib diisi.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      setUploading(true);
      const newImageUrls = await Promise.all(
        imageFiles.map((file, i) =>
          uploadImage('achievements', file, `${form.title.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}-${i}`)
        )
      );
      setUploading(false);

      const payload = { ...form, images: [...(form.images || []), ...newImageUrls] };

      if (editId) {
        await updateAchievement(editId, payload);
      } else {
        await createAchievement(payload);
      }
      await fetchAchievements();
      setShowModal(false);
    } catch (e: unknown) {
      setError((e as Error).message);
      setUploading(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAchievement(id);
      await fetchAchievements();
      setDeleteId(null);
    } catch (e: unknown) {
      setError((e as Error).message);
    }
  };

  const filtered = achievements.filter((a) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.issuer.toLowerCase().includes(q);
    const matchType =
      typeFilter === 'ALL' || (a.type || '').toLowerCase() === typeFilter.toLowerCase();
    return matchSearch && matchType;
  });

  const pagination = useAdminPagination(filtered, 10, `${search}|${typeFilter}`);

  return (
    <div className="admin-section">
      {/* Unified Command Card */}
      <div className="page-hero">
        <div className="page-hero-inner">
          <div className="page-hero-left">
            <div className="page-hero-meta">
              <span className="count-badge">{achievements.length} Data</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                {new Set(achievements.map((a) => a.type).filter(Boolean)).size} Tipe
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-slate-50 text-slate-600 border border-slate-200">
                bucket: /achievements
              </span>
            </div>
          </div>
          <div className="page-hero-actions">
            <button id="add-achievement-btn" className="btn-primary" onClick={openCreate}>
              <Plus size={18} /> Tambah Achievement
            </button>
          </div>
        </div>

        {/* Embedded Toolbar */}
        <div className="page-toolbar">
          <div className="admin-filter-row">
            <AdminSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Cari judul atau issuer..."
            />

            <div className="admin-filter-controls" style={{ gridTemplateColumns: 'minmax(0, 1fr)' }}>
              <AdminFilterSelect
                icon={<Tag size={14} />}
                value={typeFilter}
                onChange={setTypeFilter}
                isActive={typeFilter !== 'ALL'}
                ariaLabel="Filter tipe achievement"
                options={[
                  { value: 'ALL', label: 'Semua Tipe' },
                  ...TYPE_OPTIONS.map((t) => ({ value: t, label: t })),
                ]}
              />
            </div>

            <AdminPageSizeControl
              pageSize={pagination.pageSize}
              onPageSizeChange={pagination.setPageSize}
              itemLabel="achievement"
            />
          </div>

          <AdminFilterMeta
            shownCount={filtered.length}
            totalCount={achievements.length}
            itemLabel="achievement"
            hasActiveFilter={Boolean(search.trim() || typeFilter !== 'ALL')}
            onReset={() => {
              setSearch('');
              setTypeFilter('ALL');
            }}
          />
        </div>
      </div>

      {loading ? (
        <AdminTableSkeleton rows={6} columns={8} />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {filtered.length === 0 ? (
              <div className="admin-mobile-card text-center py-10 text-slate-500 text-sm">
                Belum ada data achievement
              </div>
            ) : (
              pagination.paginatedItems.map((ach) => (
                <div key={ach.id} className="admin-mobile-card space-y-3">
                  <div className="flex items-start gap-3">
                    {ach.images && ach.images.length > 0 ? (
                      <div className="table-img relative shrink-0">
                        <img src={ach.images[0]} alt={ach.title} className="w-full h-full object-cover rounded" />
                        {ach.images.length > 1 && (
                          <span className="absolute bottom-0 right-0 bg-black/60 text-white text-[10px] px-1 rounded-tl">+{ach.images.length - 1}</span>
                        )}
                      </div>
                    ) : (
                      <div className="table-img-placeholder shrink-0">No Img</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="table-primary leading-snug">{ach.title}</p>
                      <p className="text-xs font-semibold text-blue-600 truncate mt-0.5">{ach.issuer}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                        {ach.issue_date}{ach.credential_id ? ` • ${ach.credential_id}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <span className="badge badge-professional">{ach.type}</span>
                    <span className="badge badge-personal">{ach.category}</span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <div className="link-btns">
                      {ach.credential_url && ach.credential_url !== '#' && (
                        <a href={ach.credential_url} target="_blank" rel="noreferrer" className="link-btn" aria-label="Lihat Credential">
                          <ExternalLink size={14} />
                        </a>
                      )}
                    </div>
                    <div className="action-btns">
                      <button className="btn-edit" onClick={() => openEdit(ach)} title="Edit">
                        <Pencil size={15} />
                      </button>
                      <button className="btn-delete" onClick={() => setDeleteId(ach.id!)} title="Hapus">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table */}
          <div className="table-wrap hidden md:block">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Title</th>
                  <th>Issuer</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Issue Date</th>
                  <th>Credential</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="table-empty">Belum ada data achievement</td>
                  </tr>
                ) : (
                  pagination.paginatedItems.map((ach) => (
                    <tr key={ach.id} className="table-row">
                      <td>
                        {ach.images && ach.images.length > 0 ? (
                          <div className="table-img relative">
                            <img src={ach.images[0]} alt={ach.title} className="w-full h-full object-cover rounded" />
                            {ach.images.length > 1 && (
                              <span className="absolute bottom-0 right-0 bg-black/60 text-white text-[10px] px-1 rounded-tl">+{ach.images.length - 1}</span>
                            )}
                          </div>
                        ) : (
                          <div className="table-img-placeholder">No Img</div>
                        )}
                      </td>
                      <td>
                        <p className="table-primary">{ach.title}</p>
                        <p className="table-secondary">{ach.credential_id || '—'}</p>
                      </td>
                      <td className="table-secondary">{ach.issuer}</td>
                      <td>
                        <span className="badge badge-professional">{ach.type}</span>
                      </td>
                      <td>
                        <span className="badge badge-personal">{ach.category}</span>
                      </td>
                      <td className="table-secondary">{ach.issue_date}</td>
                      <td>
                        {ach.credential_url && ach.credential_url !== '#' ? (
                          <a href={ach.credential_url} target="_blank" rel="noreferrer" className="link-btn">
                            <ExternalLink size={14} />
                          </a>
                        ) : (
                          <span className="table-secondary">—</span>
                        )}
                      </td>
                      <td>
                        <div className="action-btns">
                          <button className="btn-edit" onClick={() => openEdit(ach)} title="Edit">
                            <Pencil size={15} />
                          </button>
                          <button className="btn-delete" onClick={() => setDeleteId(ach.id!)} title="Hapus">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <AdminPaginationBar
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            totalItems={pagination.totalItems}
            startIndex={pagination.startIndex}
            endIndex={pagination.endIndex}
            itemLabel="achievement"
            onPageChange={pagination.setCurrentPage}
          />
        </>
      )}

      {/* DELETE CONFIRM */}
      {deleteId && (
        <div className="modal-overlay">
          <div className="confirm-modal">
            <h3 className="confirm-title">Hapus Achievement?</h3>
            <p className="confirm-desc">Data akan dihapus permanen dari database.</p>
            <div className="confirm-actions">
              <button className="btn-secondary" onClick={() => setDeleteId(null)}>Batal</button>
              <button className="btn-danger" onClick={() => handleDelete(deleteId)}>Ya, Hapus</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editId ? 'Edit Achievement' : 'Tambah Achievement'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <div className="modal-body">
              {error && <div className="form-error">{error}</div>}

              <div className="form-group">
                <label className="form-label">Title *</label>
                <input className="form-input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Nama sertifikat / award" />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Issuer *</label>
                  <input className="form-input" value={form.issuer} onChange={(e) => setForm((f) => ({ ...f, issuer: e.target.value }))} placeholder="e.g. Dicoding Indonesia" />
                </div>
                <div className="form-group">
                  <label className="form-label">Issue Date *</label>
                  <input className="form-input" value={form.issue_date} onChange={(e) => setForm((f) => ({ ...f, issue_date: e.target.value }))} placeholder="e.g. January 2025" />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <AdminFilterSelect
                    variant="form"
                    value={form.type}
                    onChange={(v) => setForm((f) => ({ ...f, type: v }))}
                    ariaLabel="Pilih tipe achievement"
                    options={TYPE_OPTIONS.map((t) => ({ value: t, label: t }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input className="form-input" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} placeholder="e.g. Mobile, Backend, Web" />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Credential ID</label>
                  <input className="form-input" value={form.credential_id} onChange={(e) => setForm((f) => ({ ...f, credential_id: e.target.value }))} placeholder="ID Sertifikat" />
                </div>
                <div className="form-group">
                  <label className="form-label">Credential URL</label>
                  <input className="form-input" value={form.credential_url} onChange={(e) => setForm((f) => ({ ...f, credential_url: e.target.value }))} placeholder="https://..." />
                </div>
              </div>

              {/* Multiple Images Upload */}
              <div className="form-group">
                <label className="form-label">Gambar Achievement (Bisa lebih dari satu)</label>

                {/* Existing Images */}
                {form.images && form.images.length > 0 && (
                  <div className="flex flex-wrap gap-3 mb-3">
                    {form.images.map((img, idx) => (
                      <div key={idx} className="relative w-20 h-20 border border-border/50 rounded overflow-hidden">
                        <img src={img} alt="existing" className="w-full h-full object-cover" />
                        <button type="button" onClick={() => removeExistingImage(idx)} className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 hover:bg-black">
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* New Images Previews */}
                {imagePreviews.length > 0 && (
                  <div className="flex flex-wrap gap-3 mb-3">
                    {imagePreviews.map((preview, idx) => (
                      <div key={idx} className="relative w-20 h-20 border border-border/50 rounded overflow-hidden opacity-70">
                        <img src={preview} alt="new-preview" className="w-full h-full object-cover" />
                        <button type="button" onClick={() => removeNewImage(idx)} className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 hover:bg-red-500">
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="upload-area py-4" onClick={() => fileRef.current?.click()}>
                  <div className="upload-placeholder flex flex-col items-center">
                    <Upload size={24} className="mb-2" />
                    <p>Klik untuk tambah gambar baru</p>
                    <span className="text-xs">PNG, JPG, WEBP (Multiple allowed)</span>
                  </div>
                </div>
                <input ref={fileRef} type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={handleImageChange} />
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Batal</button>
              <button id="save-achievement-btn" className="btn-primary" onClick={handleSave} disabled={saving}>
                {saving || uploading ? <Loader2 size={16} className="spin" /> : <Check size={16} />}
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

