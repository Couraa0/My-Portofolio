import { useState, useEffect, useRef } from 'react';
import {
  Plus, Pencil, Trash2, X, Check, Loader2, Trophy, Upload
} from 'lucide-react';
import { AdminSearchInput, AdminFilterMeta } from '@/components/admin/AdminFilterBar';
import {
  AdminPageSizeControl,
  AdminPaginationBar,
  useAdminPagination,
} from '@/components/admin/AdminPagination';
import {
  getCompetitions, createCompetition, updateCompetition, deleteCompetition,
  uploadImage, Competition
} from '@/lib/supabase';
import { AdminTableSkeleton } from '@/components/skeletons/PageSkeletons';
import {
  MobileReorderList,
  DesktopOrderCell,
  mergeFilteredReorder,
  persistSortOrder,
} from '@/components/admin/MobileAdminList';
import { toast } from 'sonner';

const emptyForm: Omit<Competition, 'id' | 'created_at'> = {
  title: '',
  role: '',
  award: '',
  project: '',
  skills: [],
  what_was_built: '',
  impact_achievements: [],
  period: '',
  sort_order: 0,
  logo_url: '',
};

export default function AdminCompetitions() {
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const [error, setError] = useState('');

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const fetchCompetitions = async () => {
    setLoading(true);
    try {
      const data = await getCompetitions();
      setCompetitions(data);
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompetitions();
  }, []);

  const openCreate = () => {
    setForm(emptyForm);
    setEditId(null);
    setImageFile(null);
    setImagePreview('');
    setError('');
    setShowModal(true);
  };

  const openEdit = (comp: Competition) => {
    setForm({
      title: comp.title,
      role: comp.role,
      award: comp.award,
      project: comp.project || '',
      skills: comp.skills || [],
      what_was_built: comp.what_was_built || '',
      impact_achievements: comp.impact_achievements || [],
      period: comp.period || '',
      sort_order: comp.sort_order || 0,
      logo_url: comp.logo_url || '',
    });
    setEditId(comp.id!);
    setImageFile(null);
    setImagePreview(comp.logo_url || '');
    setError('');
    setShowModal(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!form.title || !form.role || !form.award || !form.period) {
      setError('Nama Lomba, Role, Award, dan Period wajib diisi.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      let logoUrl = form.logo_url;
      if (imageFile) {
        setUploading(true);
        logoUrl = await uploadImage('competitions', imageFile, form.title.replace(/\s+/g, '-').toLowerCase());
        setUploading(false);
      }

      const payload = { ...form, logo_url: logoUrl };

      if (editId) {
        await updateCompetition(editId, payload);
      } else {
        await createCompetition(payload);
      }
      await fetchCompetitions();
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
      await deleteCompetition(id);
      await fetchCompetitions();
      setDeleteId(null);
    } catch (e: unknown) {
      setError((e as Error).message);
    }
  };

  const handleCommitOrder = async (ordered: Competition[]) => {
    setSavingOrder(true);
    try {
      const normalized = await persistSortOrder(ordered, updateCompetition);
      setCompetitions(normalized);
      toast.success('Urutan kompetisi berhasil diperbarui!');
    } catch (e: unknown) {
      setError((e as Error).message);
      toast.error('Gagal menyimpan urutan kompetisi.');
    } finally {
      setSavingOrder(false);
    }
  };

  const handleDesktopMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= filtered.length) return;
    const copy = [...filtered];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    const merged = mergeFilteredReorder(competitions, copy);
    setCompetitions(merged);
    void handleCommitOrder(merged);
  };

  const filtered = competitions.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.role.toLowerCase().includes(search.toLowerCase()) ||
      c.award.toLowerCase().includes(search.toLowerCase())
  );

  const pagination = useAdminPagination(filtered, 10, search);

  return (
    <div className="admin-section">
      {/* Unified Command Card */}
      <div className="page-hero">
        <div className="page-hero-inner">
          <div className="page-hero-left">
            <div className="page-hero-meta">
              <span className="count-badge">{competitions.length} Kompetisi</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                Urutan: Drag / Swipe
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-slate-50 text-slate-600 border border-slate-200">
                bucket: /competitions
              </span>
            </div>
          </div>
          <div className="page-hero-actions">
            <button id="add-competition-btn" className="btn-primary" onClick={openCreate}>
              <Plus size={18} /> Tambah Kompetisi
            </button>
          </div>
        </div>

        {/* Embedded Toolbar */}
        <div className="page-toolbar">
          <div className="admin-filter-row">
            <AdminSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Cari nama lomba, role, atau award..."
            />
            <AdminPageSizeControl
              pageSize={pagination.pageSize}
              onPageSizeChange={pagination.setPageSize}
              itemLabel="kompetisi"
            />
          </div>
          <AdminFilterMeta
            shownCount={filtered.length}
            totalCount={competitions.length}
            itemLabel="kompetisi"
            hasActiveFilter={Boolean(search.trim())}
            onReset={() => setSearch('')}
          />
        </div>
      </div>

      {loading ? (
        <AdminTableSkeleton rows={6} columns={8} />
      ) : (
        <>
          {/* Mobile Swipe/Drag Reorder Cards */}
          <div className="md:hidden">
            <MobileReorderList
              items={pagination.paginatedItems}
              canReorder={true}
              savingOrder={savingOrder}
              emptyText="Belum ada data kompetisi"
              onReorderState={(nextFiltered) =>
                setCompetitions((prev) => mergeFilteredReorder(prev, nextFiltered))
              }
              onCommitOrder={(nextFiltered) =>
                handleCommitOrder(mergeFilteredReorder(competitions, nextFiltered))
              }
              renderCard={(comp) => (
                <div className="space-y-2.5">
                  <div className="flex items-start gap-3 pr-10">
                    {comp.logo_url ? (
                      <img src={comp.logo_url} alt={comp.title} className="table-img table-img-round shrink-0" />
                    ) : (
                      <div className="table-img-placeholder table-img-round bg-blue-50 text-blue-500 shrink-0">
                        <Trophy size={18} />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="table-primary leading-snug">{comp.title}</p>
                      <p className="text-xs font-semibold text-blue-600 leading-snug mt-0.5">{comp.role}</p>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          🏆 {comp.award}
                        </span>
                        <span className="text-[11px] text-slate-500">{comp.period}</span>
                      </div>
                    </div>
                  </div>

                  {(comp.skills || []).length > 0 && (
                    <div className="tech-tags">
                      {(comp.skills || []).slice(0, 3).map((s) => (
                        <span key={s} className="tech-tag">{s}</span>
                      ))}
                      {(comp.skills || []).length > 3 && (
                        <span className="tech-tag">+{comp.skills.length - 3}</span>
                      )}
                    </div>
                  )}
                </div>
              )}
              renderActions={(comp) => (
                <>
                  <button
                    type="button"
                    className="btn-edit !w-8 !h-8"
                    onClick={() => openEdit(comp)}
                    title="Edit"
                    aria-label={`Edit ${comp.title}`}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn-delete !w-8 !h-8"
                    onClick={() => setDeleteId(comp.id!)}
                    title="Hapus"
                    aria-label={`Hapus ${comp.title}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </>
              )}
            />
          </div>

          {/* Desktop Table */}
          <div className="table-wrap hidden md:block">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Logo</th>
                  <th>Nama Lomba</th>
                  <th>Role</th>
                  <th>Award</th>
                  <th>Period</th>
                  <th>Skills</th>
                  <th>Order</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="table-empty">Belum ada data kompetisi</td>
                  </tr>
                ) : (
                  pagination.paginatedItems.map((comp, idx) => (
                    <tr key={comp.id} className="table-row">
                      <td>
                        {comp.logo_url ? (
                          <img src={comp.logo_url} alt={comp.title} className="table-img table-img-round" />
                        ) : (
                          <div className="table-img-placeholder table-img-round bg-blue-50 dark:bg-slate-800 text-blue-500">
                            <Trophy size={18} />
                          </div>
                        )}
                      </td>
                      <td>
                        <p className="table-primary">{comp.title}</p>
                      </td>
                      <td className="table-secondary">{comp.role}</td>
                      <td className="table-secondary">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border border-amber-500/10">
                          🏆 {comp.award}
                        </span>
                      </td>
                      <td className="table-secondary">{comp.period}</td>
                      <td>
                        <div className="tech-tags">
                          {(comp.skills || []).slice(0, 2).map((s) => (
                            <span key={s} className="tech-tag">{s}</span>
                          ))}
                          {(comp.skills || []).length > 2 && (
                            <span className="tech-tag">+{comp.skills.length - 2}</span>
                          )}
                        </div>
                      </td>
                      <td className="table-secondary">
                        <DesktopOrderCell
                          index={pagination.startIndex + idx}
                          total={filtered.length}
                          sortOrder={comp.sort_order}
                          disabled={savingOrder}
                          onMove={(delta) => handleDesktopMove(pagination.startIndex + idx, delta)}
                        />
                      </td>
                      <td>
                        <div className="action-btns">
                          <button className="btn-edit" onClick={() => openEdit(comp)} title="Edit">
                            <Pencil size={15} />
                          </button>
                          <button className="btn-delete" onClick={() => setDeleteId(comp.id!)} title="Hapus">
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
            itemLabel="kompetisi"
            onPageChange={pagination.setCurrentPage}
          />
        </>
      )}

      {/* DELETE CONFIRM */}
      {deleteId && (
        <div className="modal-overlay">
          <div className="confirm-modal">
            <h3 className="confirm-title">Hapus Kompetisi?</h3>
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
          <div className="modal modal-wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editId ? 'Edit Kompetisi' : 'Tambah Kompetisi'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <div className="modal-body text-left">
              {error && <div className="form-error">{error}</div>}

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Nama Lomba *</label>
                  <input
                    className="form-input"
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="e.g. Hackathon X Digdaya — Bank Indonesia"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Role / Peran *</label>
                  <input
                    className="form-input"
                    value={form.role}
                    onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                    placeholder="e.g. Generative AI Engineer"
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Award / Penghargaan *</label>
                  <input
                    className="form-input"
                    value={form.award}
                    onChange={(e) => setForm((f) => ({ ...f, award: e.target.value }))}
                    placeholder="e.g. Top 20% Nasional"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Project Name</label>
                  <input
                    className="form-input"
                    value={form.project}
                    onChange={(e) => setForm((f) => ({ ...f, project: e.target.value }))}
                    placeholder="e.g. Solusi Generative AI QRIS Ecosystem"
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Period / Waktu *</label>
                  <input
                    className="form-input"
                    value={form.period}
                    onChange={(e) => setForm((f) => ({ ...f, period: e.target.value }))}
                    placeholder="e.g. Jan 2024"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Sort Order</label>
                  <input
                    className="form-input"
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => setForm((f) => ({ ...f, sort_order: parseInt(e.target.value) || 0 }))}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">What Was Built (Deskripsi Ringkas)</label>
                <textarea
                  className="form-input min-h-[80px] py-2 resize-y"
                  value={form.what_was_built}
                  onChange={(e) => setForm((f) => ({ ...f, what_was_built: e.target.value }))}
                  placeholder="Jelaskan kontribusi / apa yang dibangun dalam kompetisi ini..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">Skills (Pisahkan dengan koma)</label>
                <input
                  className="form-input"
                  value={(form.skills || []).join(', ')}
                  onChange={(e) => {
                    const list = e.target.value.split(',').map((s) => s.trim()).filter((s) => s !== '');
                    setForm((f) => ({ ...f, skills: list }));
                  }}
                  placeholder="e.g. Generative AI, Fintech, QRIS"
                />
                <div className="tech-tags mt-2">
                  {(form.skills || []).map((s) => (
                    <span key={s} className="tech-tag">{s}</span>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Impact & Achievements (Satu per baris)</label>
                <textarea
                  className="form-input min-h-[100px] py-2 resize-y font-mono"
                  value={(form.impact_achievements || []).join('\n')}
                  onChange={(e) => {
                    const list = e.target.value.split('\n').map((s) => s.trim()).filter((s) => s !== '');
                    setForm((f) => ({ ...f, impact_achievements: list }));
                  }}
                  placeholder="Masukkan poin pencapaian, pisahkan dengan baris baru..."
                />
              </div>

              {/* Logo Upload */}
              <div className="form-group mt-4">
                <label className="form-label">Logo Kompetisi</label>
                <div className="upload-area upload-area-sm" onClick={() => fileRef.current?.click()}>
                  {imagePreview ? (
                    <img src={imagePreview} alt="preview" className="upload-preview-sm" />
                  ) : (
                    <div className="upload-placeholder">
                      <Upload size={20} />
                      <p>Klik untuk upload logo</p>
                    </div>
                  )}
                </div>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageChange} />
                {imagePreview && (
                  <button type="button" className="btn-secondary btn-sm mt-2" onClick={() => { setImageFile(null); setImagePreview(''); setForm((f) => ({ ...f, logo_url: '' })); }}>
                    Hapus Logo
                  </button>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Batal</button>
              <button id="save-competition-btn" className="btn-primary" onClick={handleSave} disabled={saving}>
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

