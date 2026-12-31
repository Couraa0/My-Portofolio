import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
  MessageSquare,
  Trash2,
  Reply,
  RefreshCw,
  AlertCircle,
  X,
  BadgeCheck,
  Heart,
  LayoutGrid,
  Table as TableIcon,
  Sparkles,
  MessageCircleQuestion,
  CheckCircle2,
  Clock,
  CornerDownRight,
  Save,
  Check,
} from 'lucide-react';
import {
  AdminSearchInput,
  AdminFilterTabs,
  AdminFilterMeta,
} from '@/components/admin/AdminFilterBar';
import { toast } from 'sonner';
import {
  GenzAvatar,
  KingRakha,
  parseNameAndAvatar,
  needsGuestbookAvatarMigration,
  migrateRawGuestbookName,
} from '@/components/sections/GenzAvatars';
import { AdminCardsGridSkeleton, AdminTableSkeleton } from '@/components/skeletons/PageSkeletons';

interface GuestbookMessage {
  id: string;
  name: string;
  text: string;
  created_at: string;
  reactions: number;
  reply?: string;
}

type FilterTab = 'ALL' | 'UNREPLIED' | 'REPLIED';

export default function AdminGuestbook() {
  const [messages, setMessages] = useState<GuestbookMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('ALL');
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');

  // Reply Modal State
  const [replyInput, setReplyInput] = useState('');
  const [activeMessage, setActiveMessage] = useState<GuestbookMessage | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete Modal State
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase
        .from('guestbook')
        .select('*')
        .order('created_at', { ascending: false });

      if (err) throw err;
      const rows = (data || []) as GuestbookMessage[];

      // Automatically normalize any legacy SVG/untagged avatar rows in DB to canonical Finance 3D mascot IDs
      const legacyRows = rows.filter((row) => needsGuestbookAvatarMigration(row.name));
      if (legacyRows.length > 0) {
        const updatedMap = new Map<string, string>();
        await Promise.all(
          legacyRows.map(async (row) => {
            const migratedName = migrateRawGuestbookName(row.name, row.id);
            const { data: updated, error: updateErr } = await supabase
              .from('guestbook')
              .update({ name: migratedName })
              .eq('id', row.id)
              .select('id, name');
            if (!updateErr && updated && updated.length > 0) {
              updatedMap.set(row.id, migratedName);
            }
          })
        );
        if (updatedMap.size > 0) {
          toast.success(
            `${updatedMap.size} avatar lama di Guestbook otomatis direvisi ke avatar Finance!`
          );
          setMessages(
            rows.map((r) => (updatedMap.has(r.id) ? { ...r, name: updatedMap.get(r.id)! } : r))
          );
          return;
        }
      }

      setMessages(rows);
    } catch (err: unknown) {
      console.error('Error fetching guestbook:', err);
      const msg = err instanceof Error ? err.message : 'Gagal memuat data guestbook';
      setError(msg || 'Gagal memuat data guestbook');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleDeleteConfirm = async () => {
    if (!deleteTargetId) return;

    try {
      setIsDeleting(true);
      const { data, error: err } = await supabase
        .from('guestbook')
        .delete()
        .eq('id', deleteTargetId)
        .select();

      if (err) throw err;

      if (!data || data.length === 0) {
        throw new Error(
          'Penghapusan diblokir oleh Row Level Security (RLS) di Supabase. Silakan jalankan script SQL Policy DELETE di Supabase SQL Editor.'
        );
      }

      toast.success('Pesan guestbook berhasil dihapus!');
      setMessages((prev) => prev.filter((m) => m.id !== deleteTargetId));
      setDeleteTargetId(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Kesalahan tidak diketahui';
      toast.error('Gagal menghapus pesan: ' + msg);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMessage) return;

    try {
      setIsSubmitting(true);
      const cleanReply = replyInput.trim() || null;
      const { error: err } = await supabase
        .from('guestbook')
        .update({ reply: cleanReply })
        .eq('id', activeMessage.id);

      if (err) throw err;

      toast.success(cleanReply ? 'Balasan berhasil disimpan!' : 'Balasan berhasil dihapus');

      // Update local state
      setMessages((prev) =>
        prev.map((m) =>
          m.id === activeMessage.id ? { ...m, reply: cleanReply || undefined } : m
        )
      );
      setActiveMessage(null);
      setReplyInput('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Kesalahan tidak diketahui';
      toast.error('Gagal menyimpan balasan: ' + msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const openReplyModal = (msg: GuestbookMessage) => {
    setActiveMessage(msg);
    setReplyInput(msg.reply || '');
  };

  const applyTemplate = (templateText: string) => {
    setReplyInput(templateText);
  };

  // Compute Statistics
  const totalCount = messages.length;
  const unrepliedCount = messages.filter((m) => !m.reply).length;
  const repliedCount = messages.filter((m) => !!m.reply).length;
  const totalReactions = messages.reduce((acc, m) => acc + (m.reactions || 0), 0);

  // Filter messages
  const filteredMessages = messages.filter((m) => {
    const { name: cleanName } = parseNameAndAvatar(m.name);
    const matchesSearch =
      cleanName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.reply && m.reply.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchesSearch) return false;

    if (activeTab === 'UNREPLIED') return !m.reply;
    if (activeTab === 'REPLIED') return !!m.reply;
    return true;
  });

  return (
    <div className="admin-section">
      {/* KPI Stats Cards (Top Summary Row) */}
      <div className="stats-grid">
        <div className="stat-card card-violet">
          <div className="stat-card-top">
            <p className="stat-label">Total Pesan</p>
            <div className="stat-icon-wrap">
              <MessageSquare size={18} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value">{totalCount}</p>
          </div>
          <div className="stat-footer">
            <span className="stat-pill stat-pill-blue">Semua Masuk</span>
          </div>
        </div>

        <div className="stat-card card-amber">
          <div className="stat-card-top">
            <p className="stat-label">Belum Dibalas</p>
            <div className="stat-icon-wrap">
              <Clock size={18} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value text-amber-600">{unrepliedCount}</p>
          </div>
          <div className="stat-footer">
            <span className={`stat-pill ${unrepliedCount > 0 ? 'stat-pill-amber' : 'stat-pill-emerald'}`}>
              {unrepliedCount > 0 ? 'Perlu Respon' : 'Terbalas Semua'}
            </span>
          </div>
        </div>

        <div className="stat-card card-emerald">
          <div className="stat-card-top">
            <p className="stat-label">Sudah Dibalas</p>
            <div className="stat-icon-wrap">
              <CheckCircle2 size={18} />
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
            <p className="stat-label">Total Reaksi</p>
            <div className="stat-icon-wrap">
              <Heart size={18} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value text-rose-600">{totalReactions}</p>
          </div>
          <div className="stat-footer">
            <span className="stat-pill stat-pill-rose">Apresiasi</span>
          </div>
        </div>
      </div>

      {/* Unified Command Card (below KPI Summary) */}
      <div className="page-hero">
        <div className="page-hero-inner">
          <div className="page-hero-left">
            <div className="page-hero-meta">
              <span className="count-badge">{totalCount} Pesan</span>
              {unrepliedCount > 0 ? (
                <span
                  className="count-badge"
                  style={{
                    backgroundColor: '#fef3c7',
                    color: '#b45309',
                    borderColor: '#fcd34d',
                  }}
                >
                  {unrepliedCount} Belum Dibalas
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Semua Terbalas
                </span>
              )}
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                {totalReactions} Reaksi
              </span>
            </div>
          </div>
          <div className="page-hero-actions">
            <button
              onClick={fetchMessages}
              className="btn-secondary"
              title="Refresh / Muat Ulang Pesan"
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              Refresh
            </button>
          </div>
        </div>

        {/* Embedded Toolbar & Filters */}
        <div className="page-toolbar">
          <div className="admin-filter-row">
            <AdminSearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Cari pengirim, isi pesan, atau balasan..."
            />

            <AdminFilterTabs
              activeId={activeTab}
              onChange={(id) => setActiveTab(id as FilterTab)}
              items={[
                { id: 'UNREPLIED', label: 'Belum Dibalas', count: unrepliedCount, tone: 'amber' },
                { id: 'REPLIED', label: 'Sudah Dibalas', count: repliedCount, tone: 'emerald' },
                { id: 'ALL', label: 'Semua', count: totalCount, tone: 'blue', spanFull: true },
              ]}
            />

            {/* View Switcher (Desktop only; mobile uses Card Feed automatically) */}
            <div className="hidden md:inline-flex items-center bg-[#f4f5f7] p-1 rounded-full border border-[#ebecef] shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('card')}
                className={`p-1.5 rounded-full transition-all cursor-pointer border-0 ${
                  viewMode === 'card'
                    ? 'bg-[#18181b] text-white shadow-2xs'
                    : 'bg-transparent text-zinc-500 hover:text-zinc-900'
                }`}
                title="Tampilan Kartu / Feed Card"
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-full transition-all cursor-pointer border-0 ${
                  viewMode === 'table'
                    ? 'bg-[#18181b] text-white shadow-2xs'
                    : 'bg-transparent text-zinc-500 hover:text-zinc-900'
                }`}
                title="Tampilan Tabel"
              >
                <TableIcon size={15} />
              </button>
            </div>
          </div>

          <AdminFilterMeta
            shownCount={filteredMessages.length}
            totalCount={messages.length}
            itemLabel="pesan"
            hasActiveFilter={Boolean(searchTerm.trim() || activeTab !== 'ALL')}
            onReset={() => {
              setSearchTerm('');
              setActiveTab('ALL');
            }}
          />
        </div>
      </div>

      {error ? (
        <div className="form-error flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle size={20} />
            <p>{error}</p>
          </div>
          <button className="underline text-sm font-bold" onClick={fetchMessages}>
            Coba Lagi
          </button>
        </div>
      ) : loading ? (
        viewMode === 'table' ? (
          <AdminTableSkeleton rows={5} columns={5} />
        ) : (
          <AdminCardsGridSkeleton count={4} columns="grid-cols-1 md:grid-cols-2" />
        )
      ) : filteredMessages.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
          <MessageCircleQuestion size={36} className="mx-auto mb-3 text-slate-300" />
          <p className="font-bold text-slate-700 text-base mb-1">Pesan Tidak Ditemukan</p>
          <p className="text-xs text-slate-500">
            Tidak ada pesan yang sesuai dengan kata kunci pencarian atau filter yang dipilih.
          </p>
        </div>
      ) : (
        <>
          {/* CARD FEED VIEW (Always used on mobile, and on desktop when viewMode === 'card') */}
          <div className={viewMode === 'card' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'grid grid-cols-1 gap-4 md:hidden'}>
          {filteredMessages.map((msg) => {
            const { name: cleanName, avatarId } = parseNameAndAvatar(msg.name, msg.id);
            const isReplied = !!msg.reply;

            return (
              <div
                key={msg.id}
                className={`bg-white rounded-[22px] sm:rounded-[24px] border p-4 sm:p-5 transition-all shadow-xs hover:shadow-md relative flex flex-col justify-between min-w-0 ${
                  isReplied
                    ? 'border-[#ebecef]'
                    : 'border-amber-300/80 bg-gradient-to-b from-amber-50/20 to-white'
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2.5 mb-3">
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                      <GenzAvatar
                        avatarId={avatarId}
                        size={40}
                        className="rounded-full border border-zinc-200 shadow-2xs shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-[#141417] text-sm flex items-center gap-1.5 flex-wrap">
                          <span className="truncate max-w-full">{cleanName}</span>
                          <span className="text-[11px] font-mono text-zinc-600 bg-[#f7f8fa] px-2 py-0.5 rounded-full border border-[#ebecef] font-normal truncate max-w-[160px]">
                            @{cleanName.toLowerCase().replace(/\s+/g, '')}
                          </span>
                        </h4>
                        <p className="text-xs text-slate-400 font-medium mt-0.5">
                          {new Date(msg.created_at).toLocaleString('id-ID', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-600 px-2.5 py-1 rounded-full text-xs font-semibold border border-rose-200/60">
                        <Heart size={13} className="fill-rose-500 text-rose-500" />
                        {msg.reactions || 0}
                      </span>
                    </div>
                  </div>

                  {/* Message Bubble Text */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-sm text-slate-800 leading-relaxed font-sans mb-3 whitespace-pre-wrap">
                    "{msg.text}"
                  </div>

                  {/* Admin Reply Section */}
                  {msg.reply ? (
                    <div className="p-3.5 rounded-2xl bg-[#f7f8fa] border border-[#ebecef] text-xs mb-3 relative">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-1.5 font-bold text-[#141417]">
                          <CornerDownRight size={14} style={{ color: 'var(--a-accent)' }} />
                          <KingRakha size={20} className="border border-amber-300 shadow-2xs" />
                          <span>Balasan Anda (Rakha)</span>
                          <BadgeCheck size={14} className="text-emerald-600" />
                        </div>
                        <button
                          onClick={() => openReplyModal(msg)}
                          className="text-[11px] text-zinc-700 hover:text-zinc-950 underline font-semibold cursor-pointer bg-transparent border-0"
                        >
                          Edit Balasan
                        </button>
                      </div>
                      <p className="text-zinc-700 italic leading-relaxed pl-3 border-l-2 border-[#18181b]">
                        "{msg.reply}"
                      </p>
                    </div>
                  ) : (
                    <div className="mb-3 flex items-center justify-between gap-2 text-xs text-amber-700 bg-amber-50 px-3 py-2 rounded-xl border border-amber-200">
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="shrink-0 text-amber-600" />
                        <span>Menunggu balasan dari Admin.</span>
                      </div>
                      <button
                        onClick={() => openReplyModal(msg)}
                        className="text-xs font-bold text-amber-800 underline hover:text-amber-950"
                      >
                        Balas Sekarang
                      </button>
                    </div>
                  )}
                </div>

                {/* Card Action Footer */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[11px] text-slate-400 font-mono truncate max-w-[130px] sm:max-w-[160px]" title={msg.id}>
                    ID: {msg.id}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openReplyModal(msg)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                        isReplied
                          ? 'bg-[#f4f5f7] hover:bg-zinc-200/80 text-[#141417] border border-[#ebecef]'
                          : 'bg-[#18181b] hover:bg-[#27272a] text-white border border-[#18181b] shadow-2xs'
                      }`}
                    >
                      <Reply size={14} />
                      <span>{isReplied ? 'Edit Balasan' : 'Balas Pesan'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTargetId(msg.id)}
                      className="btn-delete !w-8 !h-8"
                      title="Hapus Pesan"
                      aria-label="Hapus Pesan"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {viewMode === 'table' && (
          /* TABLE VIEW (Desktop) */
          <div className="table-wrap hidden md:block">
          <table className="data-table">
            <thead>
              <tr>
                <th className="w-[150px] whitespace-nowrap">Waktu Tanggal</th>
                <th className="w-[180px] whitespace-nowrap">Pengirim</th>
                <th className="min-w-[240px]">Pesan & Balasan</th>
                <th className="w-[100px] text-center whitespace-nowrap">Reaksi</th>
                <th className="w-[100px] text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredMessages.map((msg) => {
                const { name: cleanName, avatarId } = parseNameAndAvatar(msg.name, msg.id);
                const isMsgReplied = !!msg.reply;
                return (
                  <tr key={msg.id} className="log-row">
                    <td className="whitespace-nowrap text-xs text-slate-500 font-medium">
                      {new Date(msg.created_at).toLocaleString('id-ID', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="font-semibold text-slate-800">
                      <div className="flex items-center gap-2.5">
                        <GenzAvatar avatarId={avatarId} size={28} className="rounded-full border border-slate-200 shrink-0" />
                        <div className="truncate max-w-[140px]" title={cleanName}>
                          <div className="text-sm font-bold text-slate-900">{cleanName}</div>
                          <div className="text-[11px] text-slate-400 font-mono">@{cleanName.toLowerCase().replace(/\s+/g, '')}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="text-xs text-slate-800 space-y-1">
                        <p className="line-clamp-2 font-medium" title={msg.text}>
                          "{msg.text}"
                        </p>
                        {msg.reply && (
                          <div className="text-[11px] bg-blue-50 text-blue-900 p-2 rounded-lg border border-blue-200 flex items-start gap-1.5">
                            <KingRakha size={18} className="border border-amber-300 shrink-0 mt-0.5" />
                            <span className="italic font-normal">"{msg.reply}"</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="text-center">
                      <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-600 px-2 py-0.5 rounded-full text-xs font-semibold border border-rose-100">
                        ♥ {msg.reactions || 0}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          className={`p-1.5 rounded-lg border transition-all flex items-center justify-center cursor-pointer ${
                            isMsgReplied
                              ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                              : 'bg-blue-600 hover:bg-blue-700 text-white border-blue-600'
                          }`}
                          title={isMsgReplied ? 'Edit Balasan' : 'Balas Pesan'}
                          onClick={() => openReplyModal(msg)}
                        >
                          <Reply size={15} />
                        </button>
                        <button
                          type="button"
                          className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 transition-all flex items-center justify-center cursor-pointer"
                          title="Hapus Pesan"
                          onClick={() => setDeleteTargetId(msg.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
          )}
        </>
      )}

      {/* Reply Modal */}
      {activeMessage && (
        <div className="modal-overlay" onClick={() => setActiveMessage(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '580px' }}>
            <div className="modal-header">
              <h3 className="modal-title flex items-center gap-2 text-slate-800">
                <Reply size={20} className="text-blue-600" />
                <span>Balas Pesan dari {parseNameAndAvatar(activeMessage.name).name}</span>
              </h3>
              <button onClick={() => setActiveMessage(null)} className="modal-close" title="Tutup Modal">
                <X size={18} />
              </button>
            </div>

            <div className="modal-body bg-white space-y-4">
              {/* Original Message Preview */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-1">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block">
                  Pesan Asli Pengunjung:
                </span>
                <p className="italic font-sans text-sm text-slate-800 leading-relaxed">
                  "{activeMessage.text}"
                </p>
              </div>

              {/* Quick Template Suggestion Chips */}
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                  <Sparkles size={13} className="text-amber-500" /> Cepat Pakai Template Balasan:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => applyTemplate('Terima kasih banyak atas dukungannya! 🙏✨')}
                    className="text-xs bg-slate-100 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 border border-slate-200 px-2.5 py-1 rounded-lg transition-all"
                  >
                    🙏 Terima kasih dukungannya!
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTemplate('Halo! Senang sekali Anda berkunjung ke portofolio saya 🎉')}
                    className="text-xs bg-slate-100 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 border border-slate-200 px-2.5 py-1 rounded-lg transition-all"
                  >
                    🎉 Senang Anda berkunjung!
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTemplate('Terima kasih atas apresiasi dan pesan hangatnya! 🚀')}
                    className="text-xs bg-slate-100 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 border border-slate-200 px-2.5 py-1 rounded-lg transition-all"
                  >
                    🚀 Pesan hangat
                  </button>
                </div>
              </div>

              {/* Reply Textarea */}
              <div className="form-group">
                <label className="form-label">Teks Balasan Admin (Rakha)</label>
                <textarea
                  value={replyInput}
                  onChange={(e) => setReplyInput(e.target.value)}
                  placeholder="Ketik pesan balasan Anda di sini..."
                  className="form-textarea min-h-[110px]"
                />
                <p className="text-xs text-slate-400 mt-1.5 italic">
                  *Kosongkan isi teks lalu klik simpan jika ingin menghapus balasan yang sudah ada.
                </p>
              </div>
            </div>

            <div className="modal-footer justify-between flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveMessage(null)}
                className="btn-secondary"
              >
                <X size={16} />
                <span>Batal</span>
              </button>
              <button
                onClick={handleReplySubmit}
                disabled={isSubmitting}
                className="btn-primary"
              >
                {isSubmitting ? <RefreshCw size={16} className="spin" /> : <Save size={16} />}
                <span>{replyInput.trim() ? 'Simpan Balasan' : 'Hapus Balasan'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTargetId && (
        <div className="modal-overlay" onClick={() => setDeleteTargetId(null)}>
          <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-icon-wrap">
              <Trash2 size={26} />
            </div>
            <h3 className="confirm-title">Hapus Pesan Guestbook?</h3>
            <p className="confirm-desc">
              Tindakan ini akan menghapus pesan pengunjung secara permanen dari database. Data yang dihapus tidak dapat dikembalikan.
            </p>
            <div className="confirm-actions">
              <button
                className="btn-secondary"
                onClick={() => setDeleteTargetId(null)}
                disabled={isDeleting}
              >
                Batal
              </button>
              <button
                className="btn-danger"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
              >
                {isDeleting ? <RefreshCw size={16} className="spin" /> : <Trash2 size={16} />}
                <span>Ya, Hapus</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
