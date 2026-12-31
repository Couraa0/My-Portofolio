import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus, Pencil, Trash2, X, Check, Upload, Loader2,
  ExternalLink, Github, Star, FolderOpen, Tag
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
  getProjects, createProject, updateProject, deleteProject,
  uploadImage, Project, getProjectCategories, ProjectCategory, ADMIN_PATH
} from '@/lib/supabase';
import { AdminTableSkeleton } from '@/components/skeletons/PageSkeletons';
import { toast } from 'sonner';

const COLOR_OPTIONS = ['violet', 'rose', 'emerald', 'amber', 'cyan', 'indigo'] as const;

const COLOR_META: Record<
  (typeof COLOR_OPTIONS)[number],
  { label: string; hex: string; softBg: string; border: string }
> = {
  violet:  { label: 'Violet',  hex: '#8b5cf6', softBg: 'rgba(139, 92, 246, 0.14)', border: 'rgba(139, 92, 246, 0.5)' },
  rose:    { label: 'Rose',    hex: '#f43f5e', softBg: 'rgba(244, 63, 94, 0.14)',  border: 'rgba(244, 63, 94, 0.5)' },
  emerald: { label: 'Emerald', hex: '#10b981', softBg: 'rgba(16, 185, 129, 0.14)', border: 'rgba(16, 185, 129, 0.5)' },
  amber:   { label: 'Amber',   hex: '#f59e0b', softBg: 'rgba(245, 158, 11, 0.16)', border: 'rgba(245, 158, 11, 0.5)' },
  cyan:    { label: 'Cyan',    hex: '#0ea5e9', softBg: 'rgba(14, 165, 233, 0.14)', border: 'rgba(14, 165, 233, 0.5)' },
  indigo:  { label: 'Indigo',  hex: '#6366f1', softBg: 'rgba(99, 102, 241, 0.14)', border: 'rgba(99, 102, 241, 0.5)' },
};

const emptyForm: Omit<Project, 'id' | 'created_at'> = {
  title: '',
  category: [],
  description: '',
  role: '',
  tech: [],
  live_url: '',
  github_url: '',
  featured: false,
  color: 'violet',
  image_url: '',
  live_url_label: '',
  additional_desc: '',
  project_output: [],
};

export default function AdminProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<ProjectCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [featuredFilter, setFeaturedFilter] = useState<'ALL' | 'FEATURED' | 'STANDARD'>('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [techInput, setTechInput] = useState('');
  const [outputInput, setOutputInput] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [togglingFeaturedId, setTogglingFeaturedId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const data = await getProjects();

      // Custom Sort: 
      // 1. Category: Website > Mobile > Business > IOT
      // 2. Featured: Featured comes first within each category
      const categoryPriority: Record<string, number> = {
        'Website': 1,
        'Mobile': 2,
        'Business': 3,
        'IOT': 4
      };

      data.sort((a, b) => {
        // use the first category to determine priority, or 99
        const aCat = a.category && a.category.length > 0 ? a.category[0] : '';
        const bCat = b.category && b.category.length > 0 ? b.category[0] : '';

        const aPriority = categoryPriority[aCat] || 99;
        const bPriority = categoryPriority[bCat] || 99;
        if (aPriority !== bPriority) return aPriority - bPriority;

        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;

        // Finally, sort alphabetically by title
        return a.title.localeCompare(b.title);
      });

      setProjects(data);
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const cats = await getProjectCategories();
      setCategories(cats);
    } catch (e: unknown) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchProjects();
    fetchCategories();
  }, []);

  const openCreate = () => {
    setForm(emptyForm);
    setEditId(null);
    setImageFile(null);
    setImagePreview('');
    setTechInput('');
    setOutputInput('');
    setError('');
    setShowModal(true);
  };

  const openEdit = (project: Project) => {
    setForm({
      title: project.title,
      category: Array.isArray(project.category) ? project.category : (typeof project.category === 'string' ? [project.category] : []),
      description: project.description,
      role: project.role || '',
      tech: project.tech || [],
      live_url: project.live_url || '',
      github_url: project.github_url || '',
      featured: project.featured || false,
      color: project.color || 'violet',
      image_url: project.image_url || '',
      live_url_label: project.live_url_label || '',
      additional_desc: project.additional_desc || '',
      project_output: project.project_output || [],
    });
    setEditId(project.id!);
    setImageFile(null);
    setImagePreview(project.image_url || '');
    setTechInput('');
    setOutputInput('');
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

  const addTech = () => {
    if (techInput.trim() && !form.tech.includes(techInput.trim())) {
      setForm((f) => ({ ...f, tech: [...f.tech, techInput.trim()] }));
    }
    setTechInput('');
  };

  const removeTech = (t: string) => setForm((f) => ({ ...f, tech: f.tech.filter((x) => x !== t) }));

  const addOutput = () => {
    if (outputInput.trim() && !(form.project_output || []).includes(outputInput.trim())) {
      setForm((f) => ({ ...f, project_output: [...(f.project_output || []), outputInput.trim()] }));
    }
    setOutputInput('');
  };

  const removeOutput = (t: string) => setForm((f) => ({ ...f, project_output: (f.project_output || []).filter((x) => x !== t) }));

  const handleSave = async () => {
    if (!form.title || !form.description) {
      setError('Title dan Description wajib diisi.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      let imageUrl = form.image_url;
      if (imageFile) {
        setUploading(true);
        imageUrl = await uploadImage('projects', imageFile, form.title.replace(/\s+/g, '-').toLowerCase());
        setUploading(false);
      }

      const payload = { ...form, image_url: imageUrl };

      if (editId) {
        await updateProject(editId, payload);
      } else {
        await createProject(payload);
      }
      await fetchProjects();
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
      await deleteProject(id);
      await fetchProjects();
      setDeleteId(null);
    } catch (e: unknown) {
      setError((e as Error).message);
    }
  };

  const handleToggleFeatured = async (project: Project) => {
    if (!project.id) return;
    const nextFeatured = !project.featured;
    setTogglingFeaturedId(project.id);
    setProjects((prev) =>
      prev.map((p) => (p.id === project.id ? { ...p, featured: nextFeatured } : p))
    );
    try {
      await updateProject(project.id, { featured: nextFeatured });
      toast.success(
        nextFeatured
          ? `"${project.title}" ditandai sebagai Featured Project!`
          : `"${project.title}" dihapus dari Featured Project.`
      );
    } catch (e: unknown) {
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, featured: !nextFeatured } : p))
      );
      toast.error((e as Error).message || 'Gagal memperbarui status featured.');
    } finally {
      setTogglingFeaturedId(null);
    }
  };

  const filtered = projects.filter((p) => {
    const cats = Array.isArray(p.category)
      ? p.category
      : typeof p.category === 'string'
        ? [p.category]
        : [];
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      cats.some((cat) => cat.toLowerCase().includes(q));
    const matchCategory =
      categoryFilter === 'ALL' ||
      cats.some((cat) => cat.toLowerCase() === categoryFilter.toLowerCase());
    const matchFeatured =
      featuredFilter === 'ALL' ||
      (featuredFilter === 'FEATURED' ? Boolean(p.featured) : !p.featured);
    return matchSearch && matchCategory && matchFeatured;
  });

  const pagination = useAdminPagination(
    filtered,
    10,
    `${search}|${categoryFilter}|${featuredFilter}`
  );

  return (
    <div className="admin-section">
      {/* Unified Command Card (Meta, Actions & Filters) */}
      <div className="page-hero">
        <div className="page-hero-inner">
          <div className="page-hero-left">
            <div className="page-hero-meta">
              <span className="count-badge">{projects.length} Project</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                {projects.filter((p) => p.featured).length} Featured
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#f7f8fa] text-zinc-700 border border-[#ebecef]">
                {categories.length} Kategori
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#f7f8fa] text-zinc-500 border border-[#ebecef]">
                bucket: /projects
              </span>
            </div>
          </div>
          <div className="page-hero-actions">
            <Link to={`/${ADMIN_PATH}/categories`} className="btn-secondary" style={{ textDecoration: 'none' }}>
              <FolderOpen size={16} /> Kategori
            </Link>
            <button id="add-project-btn" className="btn-primary" onClick={openCreate}>
              <Plus size={18} /> Tambah Project
            </button>
          </div>
        </div>

        {/* Embedded Toolbar */}
        <div className="page-toolbar">
        <div className="admin-filter-row">
          <AdminSearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari nama atau kategori project..."
          />

          <div className="admin-filter-controls">
            <AdminFilterSelect
              icon={<Tag size={14} />}
              value={categoryFilter}
              onChange={setCategoryFilter}
              isActive={categoryFilter !== 'ALL'}
              ariaLabel="Filter kategori project"
              options={[
                { value: 'ALL', label: 'Semua Kategori' },
                ...categories.map((c) => ({ value: c.name, label: c.name })),
              ]}
            />

            <AdminFilterSelect
              icon={<Star size={14} />}
              value={featuredFilter}
              onChange={(v) => setFeaturedFilter(v as 'ALL' | 'FEATURED' | 'STANDARD')}
              isActive={featuredFilter !== 'ALL'}
              ariaLabel="Filter status featured project"
              options={[
                { value: 'ALL', label: 'Semua Status' },
                { value: 'FEATURED', label: 'Featured Only' },
                { value: 'STANDARD', label: 'Standard Only' },
              ]}
            />
          </div>

          <AdminPageSizeControl
            pageSize={pagination.pageSize}
            onPageSizeChange={pagination.setPageSize}
            itemLabel="project"
          />
        </div>

        <AdminFilterMeta
          shownCount={filtered.length}
          totalCount={projects.length}
          itemLabel="project"
          hasActiveFilter={Boolean(
            search.trim() || categoryFilter !== 'ALL' || featuredFilter !== 'ALL'
          )}
          onReset={() => {
            setSearch('');
            setCategoryFilter('ALL');
            setFeaturedFilter('ALL');
          }}
        />
        </div>
      </div>

      {/* Table & Mobile Cards */}
      {loading ? (
        <AdminTableSkeleton rows={6} columns={8} />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {filtered.length === 0 ? (
              <div className="admin-mobile-card text-center py-10 text-slate-500 text-sm">
                Belum ada data project
              </div>
            ) : (
              pagination.paginatedItems.map((project) => (
                <div key={project.id} className="admin-mobile-card space-y-3">
                  <div className="flex items-start gap-3">
                    {project.image_url ? (
                      <img src={project.image_url} alt={project.title} className="table-img shrink-0" />
                    ) : (
                      <div className="table-img-placeholder shrink-0">No Img</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="table-primary truncate">{project.title}</p>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={Boolean(project.featured)}
                          disabled={togglingFeaturedId === project.id}
                          onClick={() => void handleToggleFeatured(project)}
                          title={project.featured ? 'Nonaktifkan Featured' : 'Jadikan Featured'}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 transition-all cursor-pointer disabled:opacity-60"
                          style={
                            project.featured
                              ? {
                                  backgroundColor: '#fef3c7',
                                  border: '1px solid #f59e0b',
                                  color: '#92400e',
                                }
                              : {
                                  backgroundColor: '#f1f5f9',
                                  border: '1px solid #cbd5e1',
                                  color: '#64748b',
                                }
                          }
                        >
                          <Star size={11} className={project.featured ? 'text-amber-500 fill-amber-400' : 'text-slate-400'} />
                          <span>{project.featured ? 'Featured' : 'Normal'}</span>
                        </button>
                      </div>
                      <p className="text-xs font-semibold text-zinc-700 truncate mt-0.5">{project.role}</p>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1">{project.description}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(Array.isArray(project.category) ? project.category : (typeof project.category === 'string' ? [project.category] : [])).map((cat) => (
                      <span key={cat} className={`badge badge-${cat.toLowerCase()}`}>
                        {cat}
                      </span>
                    ))}
                    {(project.tech || []).slice(0, 3).map((t) => (
                      <span key={t} className="tech-tag">{t}</span>
                    ))}
                    {(project.tech || []).length > 3 && (
                      <span className="tech-tag">+{project.tech.length - 3}</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <div className="link-btns">
                      {project.live_url && (
                        <a href={project.live_url} target="_blank" rel="noreferrer" className="link-btn" aria-label="Buka Live URL">
                          <ExternalLink size={14} />
                        </a>
                      )}
                      {project.github_url && (
                        <a href={project.github_url} target="_blank" rel="noreferrer" className="link-btn" aria-label="Buka GitHub">
                          <Github size={14} />
                        </a>
                      )}
                    </div>
                    <div className="action-btns">
                      <button className="btn-edit" onClick={() => openEdit(project)} title="Edit">
                        <Pencil size={15} />
                      </button>
                      <button className="btn-delete" onClick={() => setDeleteId(project.id!)} title="Hapus">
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
                  <th>Category</th>
                  <th>Role</th>
                  <th>Tech</th>
                  <th>Featured</th>
                  <th>Links</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="table-empty">Belum ada data project</td>
                  </tr>
                ) : (
                  pagination.paginatedItems.map((project) => (
                    <tr key={project.id} className="table-row">
                      <td>
                        {project.image_url ? (
                          <img src={project.image_url} alt={project.title} className="table-img" />
                        ) : (
                          <div className="table-img-placeholder">No Img</div>
                        )}
                      </td>
                      <td>
                        <p className="table-primary">{project.title}</p>
                        <p className="table-secondary">{project.description.slice(0, 50)}...</p>
                      </td>
                      <td>
                        <div className="tech-tags">
                          {(Array.isArray(project.category) ? project.category : (typeof project.category === 'string' ? [project.category] : [])).map(cat => (
                            <span key={cat} className={`badge badge-${cat.toLowerCase()}`}>
                              {cat}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="table-secondary">{project.role}</td>
                      <td>
                        <div className="tech-tags">
                          {(project.tech || []).slice(0, 3).map((t) => (
                            <span key={t} className="tech-tag">{t}</span>
                          ))}
                          {(project.tech || []).length > 3 && (
                            <span className="tech-tag">+{project.tech.length - 3}</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={Boolean(project.featured)}
                          disabled={togglingFeaturedId === project.id}
                          onClick={() => void handleToggleFeatured(project)}
                          title={project.featured ? 'Klik untuk nonaktifkan Featured' : 'Klik untuk jadikan Featured'}
                          className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer disabled:opacity-60"
                          style={{
                            backgroundColor: project.featured ? '#18181b' : '#d4d4d8',
                            border: `1px solid ${project.featured ? '#18181b' : '#d4d4d8'}`,
                          }}
                        >
                          <span
                            className="inline-flex h-4 w-4 items-center justify-center rounded-full shadow transition-transform"
                            style={{
                              backgroundColor: '#ffffff',
                              transform: project.featured ? 'translateX(22px)' : 'translateX(3px)',
                            }}
                          >
                            {project.featured && <Star size={9} className="text-amber-500 fill-amber-500" />}
                          </span>
                        </button>
                      </td>
                      <td>
                        <div className="link-btns">
                          {project.live_url && (
                            <a href={project.live_url} target="_blank" rel="noreferrer" className="link-btn">
                              <ExternalLink size={14} />
                            </a>
                          )}
                          {project.github_url && (
                            <a href={project.github_url} target="_blank" rel="noreferrer" className="link-btn">
                              <Github size={14} />
                            </a>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="action-btns">
                          <button className="btn-edit" onClick={() => openEdit(project)} title="Edit">
                            <Pencil size={15} />
                          </button>
                          <button className="btn-delete" onClick={() => setDeleteId(project.id!)} title="Hapus">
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
            itemLabel="project"
            onPageChange={pagination.setCurrentPage}
          />
        </>
      )}

      {/* DELETE CONFIRM */}
      {deleteId && (
        <div className="modal-overlay">
          <div className="confirm-modal">
            <h3 className="confirm-title">Hapus Project?</h3>
            <p className="confirm-desc">Data akan dihapus permanen dari database dan tidak bisa dikembalikan.</p>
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
              <h3 className="modal-title">{editId ? 'Edit Project' : 'Tambah Project'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <div className="modal-body">
              {error && <div className="form-error">{error}</div>}

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Title *</label>
                  <input className="form-input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Nama Project" />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <input className="form-input" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} placeholder="e.g. Fullstack Developer" />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea className="form-textarea" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Deskripsi project utama..." rows={3} />
              </div>

              <div className="form-group">
                <label className="form-label">Approach & Solution</label>
                <textarea className="form-textarea" value={form.additional_desc} onChange={(e) => setForm((f) => ({ ...f, additional_desc: e.target.value }))} placeholder="Latar belakang, tantangan, atau solusi yang Anda pecahkan..." rows={3} />
              </div>

              <div className="form-group">
                <label className="form-label">Key Features</label>
                <div className="tech-input-wrap">
                  <input className="form-input" value={outputInput} onChange={(e) => setOutputInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addOutput())} placeholder="Ketik fitur utama lalu Enter..." />
                  <button type="button" className="btn-secondary btn-sm" onClick={addOutput}>Add</button>
                </div>
                <div className="tech-tags mt-2">
                  {(form.project_output || []).map((t) => (
                    <span key={t} className="tech-tag tech-tag-removable">
                      {t}
                      <button type="button" onClick={() => removeOutput(t)}><X size={12} /></button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">
                    <span>Category</span>
                    <span className="text-[11px] font-semibold text-zinc-600">
                      {form.category.length} dipilih
                    </span>
                  </label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {/* Unique list of DB categories + any legacy selected category */}
                    {Array.from(new Set([...categories.map(c => c.name), ...form.category])).map((catName) => {
                      const isSelected = form.category.includes(catName);
                      const isNotInDB = !categories.find(c => c.name === catName);
                      return (
                        <button
                          key={catName}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => {
                            setForm(f => ({
                              ...f,
                              category: isSelected
                                ? f.category.filter(cat => cat !== catName)
                                : [...f.category, catName]
                            }));
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer active:scale-95"
                          style={
                            isSelected
                              ? {
                                  backgroundColor: '#18181b',
                                  border: isNotInDB ? '1.5px dashed #fda4af' : '1.5px solid #18181b',
                                  color: '#ffffff',
                                  boxShadow: '0 4px 10px -2px rgba(24, 24, 27, 0.3)',
                                }
                              : {
                                  backgroundColor: '#f7f8fa',
                                  border: isNotInDB ? '1.5px dashed #f43f5e' : '1.5px solid #ebecef',
                                  color: '#3f3f46',
                                }
                          }
                          title={isNotInDB ? 'Kategori ini tidak ada di database. Klik untuk menghapusnya.' : undefined}
                        >
                          {isSelected && <Check size={12} strokeWidth={2.75} className="shrink-0" />}
                          <span>{catName}</span>
                          {isNotInDB && <span className="text-[10px] opacity-80">(Legacy)</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">
                    <span>Color</span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 capitalize">
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-slate-900/15"
                        style={{ backgroundColor: COLOR_META[form.color]?.hex || '#8b5cf6' }}
                      />
                      {COLOR_META[form.color]?.label || form.color}
                    </span>
                  </label>
                  <div className="grid grid-cols-3 gap-2 mt-1">
                    {COLOR_OPTIONS.map((c) => {
                      const meta = COLOR_META[c];
                      const active = form.color === c;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, color: c }))}
                          aria-pressed={active}
                          className="flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95"
                          style={{
                            backgroundColor: active ? meta.softBg : '#f8fafc',
                            border: `1.5px solid ${active ? meta.hex : '#cbd5e1'}`,
                            color: active ? '#0f172a' : '#475569',
                            boxShadow: active ? `0 0 0 2px ${meta.softBg}` : undefined,
                          }}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/80 shadow-sm"
                            style={{ backgroundColor: meta.hex }}
                          />
                          <span className="truncate">{meta.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Technologies</label>
                <div className="tech-input-wrap">
                  <input className="form-input" value={techInput} onChange={(e) => setTechInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTech())} placeholder="Ketik tech lalu Enter..." />
                  <button type="button" className="btn-secondary btn-sm" onClick={addTech}>Add</button>
                </div>
                <div className="tech-tags mt-2">
                  {form.tech.map((t) => (
                    <span key={t} className="tech-tag tech-tag-removable">
                      {t}
                      <button type="button" onClick={() => removeTech(t)}><X size={12} /></button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Live URL</label>
                  <input className="form-input" value={form.live_url} onChange={(e) => setForm((f) => ({ ...f, live_url: e.target.value }))} placeholder="https://..." />
                </div>
                <div className="form-group">
                  <label className="form-label">Live URL Label</label>
                  <input className="form-input" value={form.live_url_label} onChange={(e) => setForm((f) => ({ ...f, live_url_label: e.target.value }))} placeholder="e.g. Live Demo" />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">GitHub URL</label>
                <input className="form-input" value={form.github_url} onChange={(e) => setForm((f) => ({ ...f, github_url: e.target.value }))} placeholder="https://github.com/..." />
              </div>

              <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/90 px-4 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Star size={15} className={form.featured ? 'text-amber-500 fill-amber-400 shrink-0' : 'text-slate-400 shrink-0'} />
                    <span className="text-sm font-bold text-slate-900">Featured Project</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        form.featured
                          ? 'bg-amber-100 text-amber-800 border-amber-200'
                          : 'bg-slate-200/80 text-slate-600 border-slate-300'
                      }`}
                    >
                      {form.featured ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tampilkan project ini pada slider unggulan di halaman utama.
                  </p>
                </div>

                <button
                  id="featured"
                  type="button"
                  role="switch"
                  aria-checked={form.featured}
                  aria-label="Toggle Featured Project"
                  onClick={() => setForm((f) => ({ ...f, featured: !f.featured }))}
                  className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer"
                  style={{
                    backgroundColor: form.featured ? '#18181b' : '#d4d4d8',
                    border: `1.5px solid ${form.featured ? '#18181b' : '#d4d4d8'}`,
                  }}
                >
                  <span
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full shadow-sm transition-transform"
                    style={{
                      backgroundColor: '#ffffff',
                      transform: form.featured ? 'translateX(22px)' : 'translateX(2px)',
                    }}
                  >
                    {form.featured && <Star size={10} className="text-amber-500 fill-amber-500" />}
                  </span>
                </button>
              </div>

              {/* Image Upload */}
              <div className="form-group">
                <label className="form-label">Gambar Project</label>
                <div className="upload-area" onClick={() => fileRef.current?.click()}>
                  {imagePreview ? (
                    <img src={imagePreview} alt="preview" className="upload-preview" />
                  ) : (
                    <div className="upload-placeholder">
                      <Upload size={24} />
                      <p>Klik untuk upload gambar</p>
                      <span>PNG, JPG, WEBP — Max 5MB</span>
                    </div>
                  )}
                </div>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageChange} />
                {imagePreview && (
                  <button type="button" className="btn-secondary btn-sm mt-2" onClick={() => { setImageFile(null); setImagePreview(''); setForm((f) => ({ ...f, image_url: '' })); }}>
                    Hapus Gambar
                  </button>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Batal</button>
              <button id="save-project-btn" className="btn-primary" onClick={handleSave} disabled={saving}>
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

