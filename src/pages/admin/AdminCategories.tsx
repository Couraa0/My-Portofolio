import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, X, Check, Loader2, FolderOpen, ArrowLeft } from 'lucide-react';
import { AdminSearchInput, AdminFilterMeta } from '@/components/admin/AdminFilterBar';
import {
  AdminPageSizeControl,
  AdminPaginationBar,
  useAdminPagination,
} from '@/components/admin/AdminPagination';
import {
  getProjectCategories,
  createProjectCategory,
  updateProjectCategory,
  deleteProjectCategory,
  ProjectCategory,
  ADMIN_PATH
} from '@/lib/supabase';
import { AdminTableSkeleton } from '@/components/skeletons/PageSkeletons';

export default function AdminCategories() {
  const [categories, setCategories] = useState<ProjectCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const data = await getProjectCategories();
      setCategories(data);
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreate = () => {
    setName('');
    setEditId(null);
    setError('');
    setShowModal(true);
  };

  const openEdit = (category: ProjectCategory) => {
    setName(category.name);
    setEditId(category.id!);
    setError('');
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setError('Nama kategori wajib diisi.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (editId) {
        await updateProjectCategory(editId, { name: name.trim() });
      } else {
        await createProjectCategory({ name: name.trim() });
      }
      await fetchCategories();
      setShowModal(false);
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProjectCategory(id);
      await fetchCategories();
      setDeleteId(null);
    } catch (e: unknown) {
      setError((e as Error).message);
    }
  };

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const pagination = useAdminPagination(filtered, 10, search);

  return (
    <div className="admin-section">
      {/* Unified Command Card */}
      <div className="page-hero">
        <div className="page-hero-inner">
          <div className="page-hero-left">
            <div className="page-hero-meta">
              <span className="count-badge">{categories.length} Kategori</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#f7f8fa] text-zinc-700 border border-[#ebecef]">
                Relasi: Projects
              </span>
            </div>
          </div>
          <div className="page-hero-actions">
            <Link
              to={`/${ADMIN_PATH}/projects`}
              className="btn-secondary whitespace-nowrap"
              style={{ textDecoration: 'none' }}
            >
              <ArrowLeft size={16} /> Kembali ke Projects
            </Link>
            <button className="btn-primary whitespace-nowrap" onClick={openCreate}>
              <Plus size={18} /> Tambah Kategori
            </button>
          </div>
        </div>

        {/* Embedded Toolbar */}
        <div className="page-toolbar">
          <div className="admin-filter-row">
            <AdminSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Cari nama kategori..."
            />
            <AdminPageSizeControl
              pageSize={pagination.pageSize}
              onPageSizeChange={pagination.setPageSize}
              itemLabel="kategori"
            />
          </div>
          <AdminFilterMeta
            shownCount={filtered.length}
            totalCount={categories.length}
            itemLabel="kategori"
            hasActiveFilter={Boolean(search.trim())}
            onReset={() => setSearch('')}
          />
        </div>
      </div>

      {loading ? (
        <AdminTableSkeleton rows={5} columns={3} />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {filtered.length === 0 ? (
              <div className="admin-mobile-card text-center py-10 text-slate-500 text-sm">
                Belum ada data kategori
              </div>
            ) : (
              pagination.paginatedItems.map((cat) => (
                <div key={cat.id} className="admin-mobile-card flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="table-primary truncate">{cat.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Dibuat: {cat.created_at ? new Date(cat.created_at).toLocaleDateString('id-ID') : '-'}
                    </p>
                  </div>
                  <div className="action-btns shrink-0">
                    <button className="btn-edit" onClick={() => openEdit(cat)} title="Edit">
                      <Pencil size={15} />
                    </button>
                    <button className="btn-delete" onClick={() => setDeleteId(cat.id!)} title="Hapus">
                      <Trash2 size={15} />
                    </button>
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
                  <th>Nama Kategori</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="table-empty">Belum ada data kategori</td>
                  </tr>
                ) : (
                  pagination.paginatedItems.map((cat) => (
                    <tr key={cat.id} className="table-row">
                      <td>
                        <p className="table-primary">{cat.name}</p>
                      </td>
                      <td className="table-secondary">
                        {cat.created_at ? new Date(cat.created_at).toLocaleDateString('id-ID') : '-'}
                      </td>
                      <td>
                        <div className="action-btns">
                          <button className="btn-edit" onClick={() => openEdit(cat)} title="Edit">
                            <Pencil size={15} />
                          </button>
                          <button className="btn-delete" onClick={() => setDeleteId(cat.id!)} title="Hapus">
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
            itemLabel="kategori"
            onPageChange={pagination.setCurrentPage}
          />
        </>
      )}

      {/* DELETE CONFIRM */}
      {deleteId && (
        <div className="modal-overlay">
          <div className="confirm-modal">
            <h3 className="confirm-title">Hapus Kategori?</h3>
            <p className="confirm-desc">Data akan dihapus permanen dari database. Pastikan tidak ada project yang masih menggunakan kategori ini.</p>
            <div className="confirm-actions">
              <button className="btn-secondary" onClick={() => setDeleteId(null)}>Batal</button>
              <button className="btn-danger" onClick={() => handleDelete(deleteId)}>Ya, Hapus</button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editId ? 'Edit Kategori' : 'Tambah Kategori'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <div className="modal-body">
              {error && <div className="form-error">{error}</div>}

              <div className="form-group">
                <label className="form-label">Nama Kategori *</label>
                <input
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Professional, Personal"
                />
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Batal</button>
              <button className="btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 size={16} className="spin" /> : <Check size={16} />}
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

