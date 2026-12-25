import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  Inbox,
  Mail,
  MessageCircle,
  Phone,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  deleteContactMessage,
  getContactMessages,
  normalizeWhatsAppNumber,
  updateContactMessageStatus,
  type ContactMessage,
} from '@/lib/supabase';
import {
  AdminFilterMeta,
  AdminFilterTabs,
  AdminSearchInput,
} from '@/components/admin/AdminFilterBar';
import {
  AdminPageSizeControl,
  AdminPaginationBar,
  useAdminPagination,
} from '@/components/admin/AdminPagination';
import {
  AdminCardsGridSkeleton,
  AdminTableSkeleton,
} from '@/components/skeletons/PageSkeletons';

type FilterTab = 'UNREAD' | 'REPLIED' | 'ALL';

const CONTACT_MESSAGES_SQL = `CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'replied')),
  replied_via TEXT CHECK (replied_via IN ('email', 'whatsapp')),
  replied_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Publik boleh mengirim pesan lewat form contact
CREATE POLICY "Public insert contact messages"
  ON public.contact_messages FOR INSERT
  WITH CHECK (true);

-- Hanya admin (authenticated) yang bisa membaca, update, dan menghapus pesan
CREATE POLICY "Auth read contact messages"
  ON public.contact_messages FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Auth update contact messages"
  ON public.contact_messages FOR UPDATE TO authenticated
  USING (true);

CREATE POLICY "Auth delete contact messages"
  ON public.contact_messages FOR DELETE TO authenticated
  USING (true);`;

function buildEmailReplyHref(msg: ContactMessage): string {
  const subject = encodeURIComponent(
    msg.subject ? `Re: ${msg.subject}` : `Balasan dari Muhammad Rakha Syamputra`
  );
  const body = encodeURIComponent(
    `Halo ${msg.name},\n\nTerima kasih sudah menghubungi saya melalui portofolio mrakha.my.id.\n\n\n---\nPesan Anda sebelumnya:\n"${msg.message}"`
  );
  return `mailto:${encodeURIComponent(msg.email)}?subject=${subject}&body=${body}`;
}

function buildWhatsAppReplyHref(msg: ContactMessage): string | null {
  const normalized = normalizeWhatsAppNumber(msg.phone);
  if (!normalized) return null;
  const text = encodeURIComponent(
    `Halo ${msg.name}, terima kasih sudah menghubungi saya melalui portofolio mrakha.my.id` +
      (msg.subject ? ` terkait "${msg.subject}".` : '.') +
      `\n\n`
  );
  return `https://wa.me/${normalized}?text=${text}`;
}

export default function AdminMessages() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [tableMissing, setTableMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('ALL');
  const [activeMsg, setActiveMsg] = useState<ContactMessage | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getContactMessages();
      setMessages(data);
      setTableMissing(false);
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message?: unknown }).message || '')
          : '';
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      if (
        code === '42P01' ||
        code === 'PGRST205' ||
        msg.toLowerCase().includes('contact_messages')
      ) {
        setTableMissing(true);
      } else {
        setError(msg || 'Gagal memuat pesan masuk.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchMessages();
  }, [fetchMessages]);

  const totalCount = messages.length;
  const unreadCount = messages.filter((m) => m.status !== 'replied').length;
  const repliedCount = messages.filter((m) => m.status === 'replied').length;
  const withPhoneCount = messages.filter((m) => Boolean(normalizeWhatsAppNumber(m.phone))).length;

  const filtered = messages.filter((m) => {
    if (activeTab === 'UNREAD' && m.status === 'replied') return false;
    if (activeTab === 'REPLIED' && m.status !== 'replied') return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      (m.phone && m.phone.toLowerCase().includes(q)) ||
      (m.subject && m.subject.toLowerCase().includes(q)) ||
      m.message.toLowerCase().includes(q)
    );
  });

  const pagination = useAdminPagination(filtered, 10, `${search}|${activeTab}`);

  const handleMarkStatus = async (
    msg: ContactMessage,
    nextStatus: 'unread' | 'replied',
    via?: 'email' | 'whatsapp' | null
  ) => {
    if (!msg.id) return;
    setUpdatingId(msg.id);
    try {
      const updated = await updateContactMessageStatus(msg.id, nextStatus, via);
      setMessages((prev) => prev.map((item) => (item.id === msg.id ? updated : item)));
      if (activeMsg?.id === msg.id) setActiveMsg(updated);
      toast.success(
        nextStatus === 'replied'
          ? `Ditandai sudah dibalas${via ? ` via ${via === 'whatsapp' ? 'WhatsApp' : 'Email'}` : ''}.`
          : 'Dikembalikan ke Belum Dibalas.'
      );
    } catch {
      toast.error('Gagal memperbarui status pesan.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleReplyClick = (msg: ContactMessage, via: 'email' | 'whatsapp') => {
    if (msg.id && msg.status !== 'replied') {
      void handleMarkStatus(msg, 'replied', via);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteContactMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (activeMsg?.id === id) setActiveMsg(null);
      setDeleteId(null);
      toast.success('Pesan berhasil dihapus.');
    } catch {
      toast.error('Gagal menghapus pesan.');
    }
  };

  const handleCopy = async (value: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast.success(`${label} disalin!`);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      toast.error(`Gagal menyalin ${label}.`);
    }
  };

  const copySQL = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_MESSAGES_SQL);
      toast.success('Query SQL contact_messages berhasil disalin!');
    } catch {
      toast.error('Gagal menyalin SQL.');
    }
  };

  return (
    <div className="admin-section">
      {/* KPI Stats Cards (Top Summary Row) */}
      <div className="stats-grid">
        <div className="stat-card card-violet">
          <div className="stat-card-top">
            <p className="stat-label">Total Pesan</p>
            <div className="stat-icon-wrap">
              <Inbox size={19} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value">{totalCount}</p>
          </div>
          <div className="stat-footer">
            <span className="stat-pill stat-pill-blue">Form Contact</span>
          </div>
        </div>

        <div className="stat-card card-amber">
          <div className="stat-card-top">
            <p className="stat-label">Belum Dibalas</p>
            <div className="stat-icon-wrap">
              <Clock size={19} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value text-amber-600">{unreadCount}</p>
          </div>
          <div className="stat-footer">
            <span className={`stat-pill ${unreadCount > 0 ? 'stat-pill-amber' : 'stat-pill-emerald'}`}>
              {unreadCount > 0 ? 'Perlu Respon' : 'Aman'}
            </span>
          </div>
        </div>

        <div className="stat-card card-emerald">
          <div className="stat-card-top">
            <p className="stat-label">Sudah Dibalas</p>
            <div className="stat-icon-wrap">
              <CheckCircle2 size={19} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value text-emerald-600">{repliedCount}</p>
          </div>
          <div className="stat-footer">
            <span className="stat-pill stat-pill-emerald">Selesai</span>
          </div>
        </div>

        <div className="stat-card card-cyan">
          <div className="stat-card-top">
            <p className="stat-label">Punya No. WA</p>
            <div className="stat-icon-wrap">
              <MessageCircle size={19} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value text-cyan-700">{withPhoneCount}</p>
          </div>
          <div className="stat-footer">
            <span className="stat-pill stat-pill-cyan">Bisa Balas WA</span>
          </div>
        </div>
      </div>

      {/* Unified Command Card */}
      <div className="page-hero">
        <div className="page-hero-inner">
          <div className="page-hero-left">
            <div className="page-hero-meta">
              <span className="count-badge">{totalCount} Pesan</span>
              {unreadCount > 0 ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                  {unreadCount} Belum Dibalas
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Semua Dibalas
                </span>
              )}
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                {withPhoneCount} Ada WA
              </span>
            </div>
          </div>
          <div className="page-hero-actions">
            <button
              type="button"
              onClick={fetchMessages}
              className="btn-secondary"
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              Refresh
            </button>
          </div>
        </div>

        {/* Embedded Toolbar */}
        <div className="page-toolbar">
          <div className="admin-filter-row">
            <AdminSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Cari nama, email, no. telp, subjek, atau pesan..."
            />
            <AdminFilterTabs
              activeId={activeTab}
              onChange={(id) => setActiveTab(id as FilterTab)}
              items={[
                { id: 'UNREAD', label: 'Belum Dibalas', count: unreadCount, tone: 'amber' },
                { id: 'REPLIED', label: 'Sudah Dibalas', count: repliedCount, tone: 'emerald' },
                { id: 'ALL', label: 'Semua', count: totalCount, tone: 'blue', spanFull: true },
              ]}
            />
            <AdminPageSizeControl
              pageSize={pagination.pageSize}
              onPageSizeChange={pagination.setPageSize}
              itemLabel="pesan"
            />
          </div>

          <AdminFilterMeta
            shownCount={filtered.length}
            totalCount={messages.length}
            itemLabel="pesan"
            hasActiveFilter={Boolean(search.trim() || activeTab !== 'ALL')}
            onReset={() => {
              setSearch('');
              setActiveTab('ALL');
            }}
          />
        </div>
      </div>

      {/* Table Missing SQL Setup Card */}
      {tableMissing ? (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 sm:p-6 shadow-sm space-y-4">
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
                  contact_messages
                </code>{' '}
                belum tersedia di Supabase. Salin lalu jalankan SQL berikut di Supabase SQL Editor, kemudian klik <strong>Refresh</strong>.
              </p>
            </div>
          </div>

          <div className="relative rounded-xl border border-slate-200 bg-slate-900 p-4 text-slate-200">
            <button
              type="button"
              onClick={copySQL}
              className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Copy size={14} /> Salin SQL
            </button>
            <pre className="text-xs font-mono text-slate-300 overflow-x-auto whitespace-pre-wrap leading-relaxed pr-24">
              {CONTACT_MESSAGES_SQL}
            </pre>
          </div>
        </div>
      ) : error ? (
        <div className="form-error flex items-center justify-between gap-3">
          <span>{error}</span>
          <button type="button" onClick={fetchMessages} className="underline font-bold text-xs cursor-pointer">
            Coba Lagi
          </button>
        </div>
      ) : loading ? (
        <>
          <div className="md:hidden">
            <AdminCardsGridSkeleton count={4} columns="grid-cols-1" />
          </div>
          <div className="hidden md:block">
            <AdminTableSkeleton rows={6} columns={6} />
          </div>
        </>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {filtered.length === 0 ? (
              <div className="admin-mobile-card text-center py-12 text-slate-400">
                <Inbox size={32} className="mx-auto mb-2 text-slate-300" />
                <p className="font-bold text-slate-700 text-sm">Belum ada pesan masuk</p>
              </div>
            ) : (
              pagination.paginatedItems.map((msg) => {
                const waHref = buildWhatsAppReplyHref(msg);
                const isReplied = msg.status === 'replied';
                return (
                  <div
                    key={msg.id}
                    onClick={() => setActiveMsg(msg)}
                    className="admin-mobile-card space-y-2.5 cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="table-primary truncate">{msg.name}</p>
                        <p className="text-xs text-sky-700 truncate font-medium">{msg.email}</p>
                        {msg.phone ? (
                          <p className="text-[11px] text-emerald-700 font-mono mt-0.5 inline-flex items-center gap-1">
                            <Phone size={10} /> {msg.phone}
                          </p>
                        ) : (
                          <p className="text-[11px] text-slate-400 mt-0.5">Tanpa no. telepon</p>
                        )}
                      </div>
                      <span
                        className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          isReplied
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {isReplied ? 'Dibalas' : 'Baru'}
                      </span>
                    </div>

                    <div>
                      <p className="text-xs font-bold text-slate-800 line-clamp-1">
                        {msg.subject || '(Tanpa Subjek)'}
                      </p>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{msg.message}</p>
                    </div>

                    <div
                      className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 flex-wrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <a
                          href={buildEmailReplyHref(msg)}
                          onClick={() => handleReplyClick(msg, 'email')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-[11px] font-bold no-underline"
                        >
                          <Mail size={12} /> Email
                        </a>
                        {waHref ? (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => handleReplyClick(msg, 'whatsapp')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-bold no-underline"
                          >
                            <MessageCircle size={12} /> WA
                          </a>
                        ) : (
                          <button
                            type="button"
                            disabled
                            title="Pengunjung tidak menyertakan nomor telepon"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-400 text-[11px] font-bold cursor-not-allowed"
                          >
                            <MessageCircle size={12} /> WA
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setActiveMsg(msg)}
                          className="btn-action-view !w-8 !h-8"
                          title="Lihat Detail"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => msg.id && setDeleteId(msg.id)}
                          className="btn-delete !w-8 !h-8"
                          title="Hapus"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop Table */}
          <div className="table-wrap hidden md:block">
            <table className="data-table table-fixed w-full">
              <thead>
                <tr>
                  <th className="w-[108px]">Waktu</th>
                  <th className="w-[190px]">Pengirim</th>
                  <th className="w-[138px]">Telepon / WA</th>
                  <th>Subjek &amp; Pesan</th>
                  <th className="w-[116px]">Status</th>
                  <th className="w-[216px] text-right">Balas &amp; Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-slate-400">
                      <Inbox size={32} className="mx-auto mb-2 text-slate-300" />
                      <p className="font-bold text-slate-700 text-sm">Belum ada pesan masuk</p>
                    </td>
                  </tr>
                ) : (
                  pagination.paginatedItems.map((msg) => {
                    const waHref = buildWhatsAppReplyHref(msg);
                    const isReplied = msg.status === 'replied';
                    return (
                      <tr
                        key={msg.id}
                        onClick={() => setActiveMsg(msg)}
                        className="table-row cursor-pointer"
                      >
                        <td className="text-[11px] text-slate-500 font-medium leading-tight">
                          <div>
                            {msg.created_at
                              ? new Date(msg.created_at).toLocaleDateString('id-ID', {
                                  dateStyle: 'short',
                                })
                              : '-'}
                          </div>
                          <div className="font-mono text-[10.5px] text-slate-400">
                            {msg.created_at
                              ? new Date(msg.created_at).toLocaleTimeString('id-ID', {
                                  timeStyle: 'short',
                                })
                              : ''}
                          </div>
                        </td>
                        <td className="overflow-hidden">
                          <p className="table-primary truncate" title={msg.name}>
                            {msg.name}
                          </p>
                          <p className="text-[11px] text-sky-700 truncate m-0" title={msg.email}>
                            {msg.email}
                          </p>
                        </td>
                        <td className="overflow-hidden">
                          {msg.phone ? (
                            <code
                              className="text-[11px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded font-mono font-semibold block truncate"
                              title={msg.phone}
                            >
                              {msg.phone}
                            </code>
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">Tidak ada</span>
                          )}
                        </td>
                        <td className="overflow-hidden">
                          <div
                            className="text-[13px] font-semibold text-slate-900 truncate"
                            title={msg.subject || '(Tanpa Subjek)'}
                          >
                            {msg.subject || '(Tanpa Subjek)'}
                          </div>
                          <div
                            className="text-[11px] text-slate-500 truncate mt-0.5"
                            title={msg.message}
                          >
                            {msg.message}
                          </div>
                        </td>
                        <td>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border whitespace-nowrap ${
                              isReplied
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            {isReplied ? (
                              <>
                                <CheckCircle2 size={11} />
                                {msg.replied_via === 'whatsapp'
                                  ? 'Dibalas WA'
                                  : msg.replied_via === 'email'
                                    ? 'Dibalas Email'
                                    : 'Dibalas'}
                              </>
                            ) : (
                              <>
                                <Clock size={11} /> Baru
                              </>
                            )}
                          </span>
                        </td>
                        <td className="text-right">
                          <div
                            className="flex items-center justify-end gap-1.5"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <a
                              href={buildEmailReplyHref(msg)}
                              onClick={() => handleReplyClick(msg, 'email')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-500 text-sky-700 hover:text-white border border-sky-200 hover:border-sky-500 text-[11px] font-bold transition-colors no-underline"
                              title="Balas via Email"
                            >
                              <Mail size={13} />
                              <span>Email</span>
                            </a>
                            {waHref ? (
                              <a
                                href={waHref}
                                target="_blank"
                                rel="noreferrer"
                                onClick={() => handleReplyClick(msg, 'whatsapp')}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-500 text-emerald-700 hover:text-white border border-emerald-200 hover:border-emerald-500 text-[11px] font-bold transition-colors no-underline"
                                title="Balas via WhatsApp"
                              >
                                <MessageCircle size={13} />
                                <span>WA</span>
                              </a>
                            ) : (
                              <button
                                type="button"
                                disabled
                                title="Pengunjung tidak menyertakan nomor telepon"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-400 text-[11px] font-bold cursor-not-allowed"
                              >
                                <MessageCircle size={13} />
                                <span>WA</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => msg.id && setDeleteId(msg.id)}
                              className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                              title="Hapus Pesan"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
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
            itemLabel="pesan"
            onPageChange={pagination.setCurrentPage}
          />
        </>
      )}

      {/* Detail Modal */}
      {activeMsg && (
        <div className="modal-overlay" onClick={() => setActiveMsg(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '620px' }}>
            <div className="modal-header">
              <h3 className="modal-title flex items-center gap-2 text-slate-800">
                <Inbox size={20} className="text-sky-600" />
                <span>Detail Pesan Masuk</span>
              </h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setActiveMsg(null)}
                aria-label="Tutup"
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body bg-white space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap pb-3 border-b border-slate-100">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                    activeMsg.status === 'replied'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {activeMsg.status === 'replied' ? (
                    <>
                      <CheckCircle2 size={12} /> Sudah Dibalas
                      {activeMsg.replied_via ? ` via ${activeMsg.replied_via}` : ''}
                    </>
                  ) : (
                    <>
                      <Clock size={12} /> Belum Dibalas
                    </>
                  )}
                </span>
                <span className="text-xs text-slate-500">
                  {activeMsg.created_at
                    ? new Date(activeMsg.created_at).toLocaleString('id-ID', {
                        dateStyle: 'full',
                        timeStyle: 'short',
                      })
                    : '-'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-400 font-semibold block mb-1">Pengirim</span>
                  <p className="text-sm font-bold text-slate-900 m-0">{activeMsg.name}</p>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <span className="text-sky-700 font-medium truncate">{activeMsg.email}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(activeMsg.email, 'email', 'Email')}
                      className="text-slate-400 hover:text-sky-600 cursor-pointer shrink-0"
                    >
                      {copiedKey === 'email' ? (
                        <Check size={14} className="text-emerald-500" />
                      ) : (
                        <Copy size={14} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-400 font-semibold block mb-1">No. Telepon / WhatsApp</span>
                  {activeMsg.phone ? (
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <code className="text-emerald-700 font-mono font-bold text-xs bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {activeMsg.phone}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopy(activeMsg.phone!, 'phone', 'No. Telepon')}
                        className="text-slate-400 hover:text-emerald-600 cursor-pointer shrink-0"
                      >
                        {copiedKey === 'phone' ? (
                          <Check size={14} className="text-emerald-500" />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic m-0 mt-1">
                      Pengunjung tidak menyertakan nomor telepon.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Subjek
                </span>
                <p className="text-sm font-bold text-slate-900 bg-slate-50 p-3 rounded-xl border border-slate-200 m-0">
                  {activeMsg.subject || '(Tanpa Subjek)'}
                </p>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Isi Pesan
                </span>
                <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {activeMsg.message}
                </div>
              </div>

              {/* Action Footer */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                <a
                  href={buildEmailReplyHref(activeMsg)}
                  onClick={() => handleReplyClick(activeMsg, 'email')}
                  className="btn-primary justify-center no-underline"
                >
                  <Mail size={16} /> Balas via Email
                </a>
                {buildWhatsAppReplyHref(activeMsg) ? (
                  <a
                    href={buildWhatsAppReplyHref(activeMsg)!}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => handleReplyClick(activeMsg, 'whatsapp')}
                    className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white bg-emerald-500 hover:bg-emerald-600 transition-colors no-underline shadow-sm"
                  >
                    <MessageCircle size={16} /> Balas via WhatsApp
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    title="Pengunjung tidak menyertakan nomor telepon"
                    className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed"
                  >
                    <MessageCircle size={16} /> Balas via WhatsApp
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 flex-wrap">
                <button
                  type="button"
                  disabled={updatingId === activeMsg.id}
                  onClick={() =>
                    handleMarkStatus(
                      activeMsg,
                      activeMsg.status === 'replied' ? 'unread' : 'replied'
                    )
                  }
                  className="btn-secondary !py-1.5 !px-3 text-xs"
                >
                  {activeMsg.status === 'replied'
                    ? 'Tandai Belum Dibalas'
                    : 'Tandai Sudah Dibalas'}
                </button>
                <button
                  type="button"
                  onClick={() => activeMsg.id && setDeleteId(activeMsg.id)}
                  className="btn-danger !py-1.5 !px-3 text-xs"
                >
                  <Trash2 size={14} /> Hapus Pesan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="confirm-title">Hapus Pesan?</h3>
            <p className="confirm-desc">Pesan ini akan dihapus permanen dari database.</p>
            <div className="confirm-actions">
              <button type="button" className="btn-secondary" onClick={() => setDeleteId(null)}>
                Batal
              </button>
              <button type="button" className="btn-danger" onClick={() => handleDelete(deleteId)}>
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
