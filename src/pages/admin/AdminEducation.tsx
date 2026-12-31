import { useState, useEffect, useRef } from 'react';
import {
  Plus, Pencil, Trash2, X, Check, Upload, Loader2, GraduationCap
} from 'lucide-react';
import { AdminSearchInput, AdminFilterMeta } from '@/components/admin/AdminFilterBar';
import {
  AdminPageSizeControl,
  AdminPaginationBar,
  useAdminPagination,
} from '@/components/admin/AdminPagination';
import {
  getEducation, createEducation, updateEducation, deleteEducation,
  uploadImage, Education
} from '@/lib/supabase';
import { AdminTableSkeleton } from '@/components/skeletons/PageSkeletons';
import {
  MobileReorderList,
  DesktopOrderCell,
  mergeFilteredReorder,
  persistSortOrder,
} from '@/components/admin/MobileAdminList';
import { toast } from 'sonner';

const emptyForm: Omit<Education, 'id' | 'created_at'> = {
  school: '',
  degree: '',
  period: '',
  location: '',
  gpa: '',
  logo_url: '',
  description: '',
  sort_order: 0,
};

export default function AdminEducation() {
  const [educations, setEducations] = useState<Education[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const fetchEducations = async () => {
    setLoading(true);
    try {
      const data = await getEducation();
      setEducations(data);
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEducations(); }, []);

  const openCreate = () => {
    setForm(emptyForm);
    setEditId(null);
    setImageFile(null);
    setImagePreview('');
    setError('');
    setShowModal(true);
  };

  const openEdit = (edu: Education) => {
    setForm({
      school: edu.school,
      degree: edu.degree,
      period: edu.period,
      location: edu.location,
      gpa: edu.gpa || '',
      logo_url: edu.logo_url || '',
      description: edu.description || '',
      sort_order: edu.sort_order || 0,
    });
    setEditId(edu.id!);
    setImageFile(null);
    setImagePreview(edu.logo_url || '');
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
    if (!form.school || !form.degree || !form.period) {
      setError('School, Degree, dan Period wajib diisi.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      let logoUrl = form.logo_url;
      if (imageFile) {
        setUploading(true);
        logoUrl = await uploadImage('education', imageFile, form.school.replace(/\s+/g, '-').toLowerCase());
        setUploading(false);
      }

      const payload = { ...form, logo_url: logoUrl };

      if (editId) {
        await updateEducation(editId, payload);
      } else {
        await createEducation(payload);
      }
      await fetchEducations();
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
      await deleteEducation(id);
      await fetchEducations();
      setDeleteId(null);
    } catch (e: unknown) {
      setError((e as Error).message);
    }
  };

  const handleCommitOrder = async (ordered: Education[]) => {
    setSavingOrder(true);
    try {
      const normalized = await persistSortOrder(ordered, updateEducation);
      setEducations(normalized);
      toast.success('Urutan pendidikan berhasil diperbarui!');
    } catch (e: unknown) {
      setError((e as Error).message);
      toast.error('Gagal menyimpan urutan pendidikan.');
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
    const merged = mergeFilteredReorder(educations, copy);
    setEducations(merged);
    void handleCommitOrder(merged);
  };

  const filtered = educations.filter(
    (e) =>
      e.school.toLowerCase().includes(search.toLowerCase()) ||
      e.degree.toLowerCase().includes(search.toLowerCase())
  );

  const pagination = useAdminPagination(filtered, 10, search);

  return (
    <div className="admin-section">
      {/* Unified Command Card */}
      <div className="page-hero">
        <div className="page-hero-inner">
          <div className="page-hero-left">
            <div className="page-hero-meta">
              <span className="count-badge">{educations.length} Institusi</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#f7f8fa] text-zinc-700 border border-[#ebecef]">
                Urutan: Drag / Swipe
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#f7f8fa] text-zinc-500 border border-[#ebecef]">
                bucket: /education
              </span>
            </div>
          </div>
          <div className="page-hero-actions">
            <button id="add-education-btn" className="btn-primary" onClick={openCreate}>
              <Plus size={18} /> Tambah Pendidikan
            </button>
          </div>
        </div>

        {/* Embedded Toolbar */}
        <div className="page-toolbar">
          <div className="admin-filter-row">
            <AdminSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Cari sekolah atau jurusan..."
            />
            <AdminPageSizeControl
              pageSize={pagination.pageSize}
              onPageSizeChange={pagination.setPageSize}
              itemLabel="riwayat pendidikan"
            />
          </div>
          <AdminFilterMeta
            shownCount={filtered.length}
            totalCount={educations.length}
            itemLabel="riwayat pendidikan"
            hasActiveFilter={Boolean(search.trim())}
            onReset={() => setSearch('')}
          />
        </div>
      </div>

      {loading ? (
        <AdminTableSkeleton rows={4} columns={7} />
      ) : (
        <>
          {/* Mobile Swipe/Drag Reorder Cards */}
          <div className="md:hidden">
            <MobileReorderList
              items={pagination.paginatedItems}
              canReorder={true}
              savingOrder={savingOrder}
              emptyText="Belum ada data pendidikan"
              onReorderState={(nextFiltered) =>
                setEducations((prev) => mergeFilteredReorder(prev, nextFiltered))
              }
              onCommitOrder={(nextFiltered) =>
                handleCommitOrder(mergeFilteredReorder(educations, nextFiltered))
              }
              renderCard={(edu) => (
                <div className="flex items-start gap-3 pr-10">
                  {edu.logo_url ? (
                    <img src={edu.logo_url} alt={edu.school} className="table-img table-img-round shrink-0" />
                  ) : (
                    <div className="table-img-placeholder table-img-round shrink-0">
                      {edu.school.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="table-primary leading-snug">{edu.school}</p>
                    <p className="text-xs font-semibold text-emerald-700 leading-snug mt-0.5">{edu.degree}</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {edu.period}
                      {edu.gpa ? ` • GPA ${edu.gpa}` : ''}
                    </p>
                  </div>
                </div>
              )}
              renderActions={(edu) => (
                <>
                  <button
                    type="button"
                    className="btn-edit !w-8 !h-8"
                    onClick={() => openEdit(edu)}
                    title="Edit"
                    aria-label={`Edit ${edu.school}`}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn-delete !w-8 !h-8"
                    onClick={() => setDeleteId(edu.id!)}
                    title="Hapus"
                    aria-label={`Hapus ${edu.school}`}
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
                  <th>School</th>
                  <th>Degree</th>
                  <th>Period</th>
                  <th>GPA</th>
                  <th>Order</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="table-empty">Belum ada data pendidikan</td>
                  </tr>
                ) : (
                  pagination.paginatedItems.map((edu, idx) => (
                    <tr key={edu.id} className="table-row">
                      <td>
                        {edu.logo_url ? (
                          <img src={edu.logo_url} alt={edu.school} className="table-img table-img-round" />
                        ) : (
                          <div className="table-img-placeholder table-img-round">
                            {edu.school.charAt(0)}
                          </div>
                        )}
                      </td>
                      <td>
                        <p className="table-primary">{edu.school}</p>
                        <p className="text-xs text-muted-foreground">{edu.location}</p>
                      </td>
                      <td className="table-secondary max-w-xs truncate" title={edu.degree}>{edu.degree}</td>
                      <td className="table-secondary">{edu.period}</td>
                      <td className="table-secondary">{edu.gpa || '-'}</td>
                      <td className="table-secondary">
                        <DesktopOrderCell
                          index={pagination.startIndex + idx}
                          total={filtered.length}
                          sortOrder={edu.sort_order}
                          disabled={savingOrder}
                          onMove={(delta) => handleDesktopMove(pagination.startIndex + idx, delta)}
                        />
                      </td>
                      <td>
                        <div className="action-btns">
                          <button className="btn-edit" onClick={() => openEdit(edu)} title="Edit">
                            <Pencil size={15} />
                          </button>
                          <button className="btn-delete" onClick={() => setDeleteId(edu.id!)} title="Hapus">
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
            itemLabel="riwayat pendidikan"
            onPageChange={pagination.setCurrentPage}
          />
        </>
      )}

      {/* DELETE CONFIRM */}
      {deleteId && (
        <div className="modal-overlay">
          <div className="confirm-modal">
            <h3 className="confirm-title">Hapus Pendidikan?</h3>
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
              <h3 className="modal-title">{editId ? 'Edit Pendidikan' : 'Tambah Pendidikan'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <div className="modal-body">
              {error && <div className="form-error">{error}</div>}

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">School / University *</label>
                  <input className="form-input" value={form.school} onChange={(e) => setForm((f) => ({ ...f, school: e.target.value }))} placeholder="Nama institusi pendidikan" />
                </div>
                <div className="form-group">
                  <label className="form-label">Degree / Jurusan *</label>
                  <input className="form-input" value={form.degree} onChange={(e) => setForm((f) => ({ ...f, degree: e.target.value }))} placeholder="e.g. Teknik Informatika" />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Period *</label>
                  <input className="form-input" value={form.period} onChange={(e) => setForm((f) => ({ ...f, period: e.target.value }))} placeholder="e.g. 2021 - 2025" />
                </div>
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input className="form-input" value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} placeholder="e.g. Karawang, Indonesia" />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">GPA / Nilai</label>
                  <input className="form-input" value={form.gpa} onChange={(e) => setForm((f) => ({ ...f, gpa: e.target.value }))} placeholder="e.g. 3.97" />
                </div>
                <div className="form-group">
                  <label className="form-label">Sort Order</label>
                  <input className="form-input" type="number" value={form.sort_order} onChange={(e) => setForm((f) => ({ ...f, sort_order: parseInt(e.target.value) || 0 }))} placeholder="0" />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Deskripsi Tambahan</label>
                <textarea className="form-input h-24 resize-none" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Informasi tambahan mengenai pendidikan ini..." />
              </div>

              {/* Logo Upload */}
              <div className="form-group">
                <label className="form-label">Logo Institusi</label>
                <div className="upload-area upload-area-sm" onClick={() => fileRef.current?.click()}>
                  {imagePreview ? (
                    <img src={imagePreview} alt="preview" className="upload-preview-sm" />
                  ) : (
                    <div className="upload-placeholder">
                      <Upload size={20} />
                      <p>Klik untuk upload logo institusi</p>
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
              <button id="save-education-btn" className="btn-primary" onClick={handleSave} disabled={saving}>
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

