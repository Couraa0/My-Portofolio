import { useState, useEffect, useCallback } from 'react';
import {
  ScrollText,
  Trash2,
  FileSpreadsheet,
  Filter,
  RefreshCw,
  Terminal,
  Globe,
  Mail,
  Shield,
  Info,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
  X,
  Eye,
  Copy,
  Check,
  Calendar,
  Database,
  HardDrive,
  Loader2,
  ExternalLink,
  Layers,
} from 'lucide-react';
import {
  AdminSearchInput,
  AdminFilterSelect,
  AdminFilterMeta,
} from '@/components/admin/AdminFilterBar';
import {
  getLogs,
  deleteLogsByScope,
  deleteLogEntry,
  getLogStats,
  getCutoffDate,
  type LogEntry,
  type LogCategory,
  type LogLevel,
  type LogTimeRange,
  type LogDeleteScope,
  type LogDeleteMode,
} from '@/lib/logger';
import { toast } from 'sonner';
import { AdminTableSkeleton, AdminCardsGridSkeleton } from '@/components/skeletons/PageSkeletons';

const INITIAL_VISIBLE_LOGS = 100;

export default function AdminLogs() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isClearingAll, setIsClearingAll] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<LogCategory | 'ALL'>('ALL');
  const [selectedLevel, setSelectedLevel] = useState<LogLevel | 'ALL'>('ALL');
  const [timeRange, setTimeRange] = useState<LogTimeRange>('ALL');
  const [dataSource, setDataSource] = useState<'database' | 'local'>('database');
  const [activeLog, setActiveLog] = useState<LogEntry | null>(null);
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const [deleteScope, setDeleteScope] = useState<LogDeleteScope>('30D');
  const [deleteMode, setDeleteMode] = useState<LogDeleteMode>('LAST_DAYS');
  const [allLogsForPurge, setAllLogsForPurge] = useState<LogEntry[] | null>(null);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_LOGS);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedIp, setCopiedIp] = useState(false);
  // Default to hiding the Halaman column in the main view for a clean, responsive layout
  const [showPageColumn, setShowPageColumn] = useState(false);

  const hasActiveFilter = Boolean(
    search.trim() || selectedCategory !== 'ALL' || selectedLevel !== 'ALL' || timeRange !== 'ALL'
  );

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const { logs: data, source } = await getLogs({
        category: selectedCategory,
        level: selectedLevel,
        timeRange,
        search,
      });
      setLogs(data);
      setDataSource(source);
      setVisibleCount(INITIAL_VISIBLE_LOGS);
    } catch (e) {
      console.error('Error fetching logs:', e);
      toast.error('Gagal mengambil data log website');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, selectedLevel, timeRange, search]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const stats = getLogStats(logs);
  const displayedLogs = logs.slice(0, visibleCount);
  const hasMoreLogs = logs.length > displayedLogs.length;

  const handleOpenClearModal = async () => {
    setShowConfirmClear(true);
    if (hasActiveFilter) {
      try {
        const { logs: all } = await getLogs();
        setAllLogsForPurge(all);
      } catch {
        setAllLogsForPurge(null);
      }
    } else {
      setAllLogsForPurge(null);
    }
  };

  const purgeSourceLogs = allLogsForPurge ?? logs;
  const previewDeleteCount = (() => {
    if (deleteScope === 'ALL') return purgeSourceLogs.length;
    const cutoff = getCutoffDate(deleteScope);
    if (!cutoff) return purgeSourceLogs.length;
    const cutoffMs = cutoff.getTime();
    return purgeSourceLogs.filter((entry) => {
      const ts = new Date(entry.created_at).getTime();
      return deleteMode === 'LAST_DAYS' ? ts >= cutoffMs : ts < cutoffMs;
    }).length;
  })();

  // Delete a single log entry
  const handleDeleteSingleLog = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setDeletingId(id);
    try {
      await deleteLogEntry(id);
      setLogs((prev) => prev.filter((l) => l.id !== id));
      if (activeLog?.id === id) setActiveLog(null);
      toast.success('Catatan log berhasil dihapus!');
    } catch (err) {
      console.error('Error deleting single log:', err);
      toast.error('Gagal menghapus catatan log');
    } finally {
      setDeletingId(null);
    }
  };

  // Delete logs according to chosen scope (7D, 14D, 30D, 90D, ALL) & mode
  const handleClearByScope = async () => {
    setIsClearingAll(true);
    try {
      await deleteLogsByScope(deleteScope, deleteMode);
      setShowConfirmClear(false);
      setAllLogsForPurge(null);
      if (activeLog) setActiveLog(null);
      await fetchLogs();

      const scopeLabel =
        deleteScope === 'ALL'
          ? 'Semua log website'
          : deleteScope === '7D'
            ? '7 hari'
            : deleteScope === '14D'
              ? '14 hari'
              : deleteScope === '30D'
                ? '30 hari'
                : '90 hari';

      toast.success(
        deleteScope === 'ALL'
          ? 'Seluruh catatan log website berhasil dibersihkan!'
          : deleteMode === 'LAST_DAYS'
            ? `Log ${scopeLabel} terakhir berhasil dihapus!`
            : `Arsip log lebih lama dari ${scopeLabel} berhasil dihapus!`
      );
    } catch (e) {
      console.error('Error clearing logs:', e);
      toast.error('Gagal membersihkan log website');
    } finally {
      setIsClearingAll(false);
    }
  };

  // Export logs directly to Spreadsheet CSV format
  const handleExportSpreadsheet = () => {
    if (logs.length === 0) {
      toast.warning('Tidak ada data log untuk diunduh');
      return;
    }

    const headers = ['Log ID', 'Waktu', 'IP Address', 'Kategori', 'Status Level', 'Tindakan / Action', 'Halaman Target', 'Detail Catatan', 'User Agent'];
    const rows = logs.map((log) => [
      `"${(log.id || '').replace(/"/g, '""')}"`,
      `"${new Date(log.created_at).toLocaleString('id-ID').replace(/"/g, '""')}"`,
      `"${(log.ip_address || '127.0.0.1').replace(/"/g, '""')}"`,
      `"${(log.category || '').replace(/"/g, '""')}"`,
      `"${(log.level || '').replace(/"/g, '""')}"`,
      `"${(log.action || '').replace(/"/g, '""')}"`,
      `"${(log.page_url || '/').replace(/"/g, '""')}"`,
      `"${(log.details || '').replace(/"/g, '""')}"`,
      `"${(log.user_agent || '').replace(/"/g, '""')}"`,
    ]);

    const csvString = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `website_logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Spreadsheet (.csv) log website berhasil diunduh!');
  };

  const copyToClipboard = (text: string, setStatus: (val: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setStatus(true);
    toast.success('Teks berhasil disalin ke clipboard!');
    setTimeout(() => setStatus(false), 2000);
  };

  const getCategoryBadge = (cat: LogCategory) => {
    switch (cat) {
      case 'SYSTEM':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            <Terminal size={13} className="text-purple-600" /> SYSTEM
          </span>
        );
      case 'VISITOR':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-cyan-50 text-cyan-700 border border-cyan-200">
            <Globe size={13} className="text-cyan-600" /> VISITOR
          </span>
        );
      case 'FORM':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <Mail size={13} className="text-emerald-600" /> FORM
          </span>
        );
      case 'SECURITY':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Shield size={13} className="text-amber-600" /> SECURITY
          </span>
        );
    }
  };

  const getLevelBadge = (lvl: LogLevel) => {
    switch (lvl) {
      case 'INFO':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <Info size={11} className="text-blue-600" /> INFO
          </span>
        );
      case 'SUCCESS':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 size={11} className="text-emerald-600" /> SUCCESS
          </span>
        );
      case 'WARNING':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <AlertTriangle size={11} className="text-amber-600" /> WARNING
          </span>
        );
      case 'ERROR':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <AlertOctagon size={11} className="text-rose-600" /> ERROR
          </span>
        );
    }
  };

  return (
    <div className="admin-section">
      {/* Top Page Hero Banner */}
      <div className="page-hero">
        <div className="page-hero-inner">
          <div className="page-hero-left">
            <div className="page-hero-icon page-hero-icon-cyan">
              <ScrollText size={24} />
            </div>
            <div>
              <h2 className="page-hero-title">
                <span>Website Activity Logs</span>
                <span className="count-badge">
                  {stats.total.toLocaleString('id-ID')} Catatan
                </span>
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border"
                  style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe', color: '#1d4ed8' }}
                >
                  Unlimited Logs
                </span>
                {dataSource === 'database' ? (
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border"
                    style={{ backgroundColor: '#ecfdf5', borderColor: '#a7f3d0', color: '#047857' }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full animate-pulse"
                      style={{ backgroundColor: '#10b981' }}
                    />
                    <Database size={11} />
                    Supabase Live
                  </span>
                ) : (
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border"
                    style={{ backgroundColor: '#fef3c7', borderColor: '#fcd34d', color: '#b45309' }}
                  >
                    <HardDrive size={11} />
                    Local Cache
                  </span>
                )}
              </h2>
              <p className="page-hero-desc">
                Audit trail lengkap aktivitas pengunjung, kiriman formulir, peringatan keamanan, dan log sistem portofolio Anda.
              </p>
            </div>
          </div>
          <div className="page-hero-actions">
            <button
              onClick={fetchLogs}
              className="btn-secondary"
              title="Refresh / Muat Ulang Data Log"
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              Refresh
            </button>
            <button
              onClick={handleExportSpreadsheet}
              className="btn-secondary text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 border-emerald-200/80"
              title="Download Log sebagai File Spreadsheet (.csv)"
            >
              <FileSpreadsheet size={16} className="text-emerald-600" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={handleOpenClearModal}
              className="btn-danger"
              title="Bersihkan Catatan Log (7/14/30/90 Hari atau Semua)"
            >
              <Trash2 size={16} />
              <span>Bersihkan Log</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card card-violet">
          <div className="stat-card-top">
            <p className="stat-label">Total Catatan Log</p>
            <div className="stat-icon-wrap" style={{ background: 'rgba(37, 99, 235, 0.1)', color: '#2563eb' }}>
              <ScrollText size={19} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value">{stats.total.toLocaleString('id-ID')}</p>
          </div>
          <div className="stat-footer">
            <span className="stat-pill stat-pill-blue">Unlimited · Terekam</span>
          </div>
        </div>

        <div className="stat-card card-cyan">
          <div className="stat-card-top">
            <p className="stat-label">Aktivitas Visitor</p>
            <div className="stat-icon-wrap" style={{ background: 'rgba(14, 165, 233, 0.1)', color: '#0ea5e9' }}>
              <Globe size={19} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value">{stats.visitorCount.toLocaleString('id-ID')}</p>
          </div>
          <div className="stat-footer">
            <span className="stat-pill stat-pill-cyan">Trafik Publik</span>
          </div>
        </div>

        <div className="stat-card card-emerald">
          <div className="stat-card-top">
            <p className="stat-label">Kiriman Form</p>
            <div className="stat-icon-wrap" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#059669' }}>
              <Mail size={19} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value">{stats.formCount.toLocaleString('id-ID')}</p>
          </div>
          <div className="stat-footer">
            <span className="stat-pill stat-pill-emerald">Kontak &amp; GB</span>
          </div>
        </div>

        <div className="stat-card card-amber">
          <div className="stat-card-top">
            <p className="stat-label">Security &amp; Warn</p>
            <div className="stat-icon-wrap" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#d97706' }}>
              <Shield size={19} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value">{(stats.securityCount + stats.errorCount).toLocaleString('id-ID')}</p>
          </div>
          <div className="stat-footer">
            <span className={`stat-pill ${stats.securityCount + stats.errorCount > 0 ? 'stat-pill-amber' : 'stat-pill-slate'}`}>
              Audit Sistem
            </span>
          </div>
        </div>
      </div>

      {/* Toolbar & Filters */}
      <div className="page-toolbar">
        <div className="admin-filter-row">
          <AdminSearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari aksi, URL, IP, atau detail..."
          />

          <div className="admin-filter-controls">
            <AdminFilterSelect
              icon={<Calendar size={14} />}
              value={timeRange}
              onChange={(v) => setTimeRange(v as LogTimeRange)}
              isActive={timeRange !== 'ALL'}
              ariaLabel="Filter rentang waktu log"
              options={[
                { value: 'ALL', label: 'Semua Waktu' },
                { value: '7D', label: '7 Hari Terakhir' },
                { value: '14D', label: '14 Hari Terakhir' },
                { value: '30D', label: '30 Hari Terakhir' },
                { value: '90D', label: '90 Hari Terakhir' },
                { value: '1Y', label: '1 Tahun Terakhir' },
              ]}
            />

            <AdminFilterSelect
              icon={<Filter size={14} />}
              value={selectedCategory}
              onChange={(v) => setSelectedCategory(v as LogCategory | 'ALL')}
              isActive={selectedCategory !== 'ALL'}
              ariaLabel="Filter kategori log"
              options={[
                { value: 'ALL', label: 'Semua Kategori' },
                { value: 'VISITOR', label: 'Visitor' },
                { value: 'SYSTEM', label: 'System' },
                { value: 'FORM', label: 'Form' },
                { value: 'SECURITY', label: 'Security' },
              ]}
            />

            <AdminFilterSelect
              icon={<Layers size={14} />}
              value={selectedLevel}
              onChange={(v) => setSelectedLevel(v as LogLevel | 'ALL')}
              isActive={selectedLevel !== 'ALL'}
              ariaLabel="Filter level log"
              className="col-span-2 md:col-span-1"
              options={[
                { value: 'ALL', label: 'Semua Level' },
                { value: 'INFO', label: 'INFO' },
                { value: 'SUCCESS', label: 'SUCCESS' },
                { value: 'WARNING', label: 'WARNING' },
                { value: 'ERROR', label: 'ERROR' },
              ]}
            />

            <button
              type="button"
              onClick={() => setShowPageColumn(!showPageColumn)}
              className={`hidden md:inline-flex h-10 px-3 rounded-[11px] border text-xs font-semibold items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                showPageColumn
                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
              }`}
              title={showPageColumn ? 'Sembunyikan Kolom Halaman di Tabel Utama' : 'Tampilkan Kolom Halaman di Tabel Utama'}
            >
              <Eye size={13} className={showPageColumn ? 'text-blue-600' : 'text-slate-400'} />
              <span>{showPageColumn ? 'Kolom Halaman' : 'Tampilkan Halaman'}</span>
            </button>
          </div>
        </div>

        <AdminFilterMeta
          shownCount={displayedLogs.length}
          totalCount={logs.length}
          itemLabel="log aktivitas"
          hasActiveFilter={hasActiveFilter}
          onReset={() => {
            setSearch('');
            setTimeRange('ALL');
            setSelectedCategory('ALL');
            setSelectedLevel('ALL');
          }}
        />
      </div>

      {/* Logs Mobile Cards */}
      <div className="md:hidden space-y-3">
        {loading ? (
          <AdminCardsGridSkeleton count={4} columns="grid-cols-1" />
        ) : logs.length === 0 ? (
          <div className="admin-mobile-card text-center py-10 text-slate-400">
            <ScrollText size={32} className="mx-auto mb-2 text-slate-300" />
            <p className="font-bold text-slate-700 text-sm mb-0.5">Tidak Ada Log Ditemukan</p>
            <p className="text-xs text-slate-400">Tidak ada catatan aktivitas yang cocok dengan filter aktif.</p>
          </div>
        ) : (
          displayedLogs.map((log) => (
            <div
              key={log.id}
              onClick={() => setActiveLog(log)}
              className="admin-mobile-card space-y-2.5 cursor-pointer active:scale-[0.99] transition-transform"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {getLevelBadge(log.level)}
                  {getCategoryBadge(log.category)}
                </div>
                <span className="text-[11px] text-slate-500 font-medium">
                  {new Date(log.created_at).toLocaleString('id-ID', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                  })}
                </span>
              </div>

              <div>
                <p className="text-sm font-bold text-slate-900 leading-snug">{log.action}</p>
                {log.details && (
                  <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{log.details}</p>
                )}
              </div>

              <div
                className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                  <code className="text-[11px] bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-slate-700 font-mono">
                    {log.ip_address || '127.0.0.1'}
                  </code>
                  {log.page_url && (
                    <code className="text-[11px] bg-blue-50 px-2 py-0.5 rounded text-blue-600 border border-blue-100 truncate max-w-[140px]">
                      {log.page_url}
                    </code>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => setActiveLog(log)}
                    className="btn-action-view"
                    title="Lihat Detail Log"
                  >
                    <Eye size={15} />
                  </button>
                  <button
                    onClick={(e) => log.id && handleDeleteSingleLog(log.id, e)}
                    disabled={deletingId === log.id}
                    className="btn-delete"
                    title="Hapus Catatan Log Ini"
                  >
                    {deletingId === log.id ? <Loader2 size={15} className="spin" /> : <Trash2 size={15} />}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Logs Desktop Table */}
      <div className="table-wrap hidden md:block">
        <table className="data-table">
          <thead>
            <tr>
              <th className="w-[140px] whitespace-nowrap">Waktu</th>
              <th className="w-[130px] whitespace-nowrap">IP Pengunjung</th>
              <th className="w-[125px] whitespace-nowrap">Kategori</th>
              <th className="w-[110px] whitespace-nowrap">Status Level</th>
              <th className="min-w-[220px]">Aktivitas & Catatan</th>
              {showPageColumn && <th className="w-[140px] whitespace-nowrap">Halaman Target</th>}
              <th className="w-[80px] text-right whitespace-nowrap">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <AdminTableSkeleton rows={6} columns={showPageColumn ? 7 : 6} insideTbody />
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={showPageColumn ? 7 : 6} className="text-center py-12 text-slate-400">
                  <ScrollText size={32} className="mx-auto mb-2 text-slate-300" />
                  <p className="font-bold text-slate-700 text-sm mb-0.5">Tidak Ada Log Ditemukan</p>
                  <p className="text-xs text-slate-400">Tidak ada catatan aktivitas yang cocok dengan filter aktif.</p>
                </td>
              </tr>
            ) : (
              displayedLogs.map((log) => (
                <tr key={log.id} onClick={() => setActiveLog(log)} className="log-row cursor-pointer">
                  <td className="whitespace-nowrap text-xs text-slate-500 font-medium">
                    {new Date(log.created_at).toLocaleString('id-ID', {
                      dateStyle: 'short',
                      timeStyle: 'medium',
                    })}
                  </td>
                  <td className="whitespace-nowrap">
                    <code className="text-xs bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-slate-700 font-mono font-semibold">
                      {log.ip_address || '127.0.0.1'}
                    </code>
                  </td>
                  <td>{getCategoryBadge(log.category)}</td>
                  <td>{getLevelBadge(log.level)}</td>
                  <td className="font-medium text-slate-800">
                    <div className="text-sm font-semibold text-slate-900">{log.action}</div>
                    {log.details && (
                      <div className="text-xs text-slate-500 font-normal truncate max-w-[340px] mt-0.5" title={log.details}>
                        {log.details}
                      </div>
                    )}
                  </td>
                  {showPageColumn && (
                    <td>
                      <code className="text-xs bg-blue-50 px-2 py-0.5 rounded text-blue-600 font-semibold border border-blue-100">
                        {log.page_url || '/'}
                      </code>
                    </td>
                  )}
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setActiveLog(log)}
                        className="p-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all flex items-center justify-center cursor-pointer"
                        title="Lihat Detail Log"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        onClick={(e) => log.id && handleDeleteSingleLog(log.id, e)}
                        disabled={deletingId === log.id}
                        className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 transition-all flex items-center justify-center cursor-pointer"
                        title="Hapus Catatan Log Ini"
                      >
                        {deletingId === log.id ? <Loader2 size={15} className="spin" /> : <Trash2 size={15} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Unlimited Logs Load More / Display All Bar */}
      {!loading && logs.length > 0 && (
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-2.5 px-4 py-3 rounded-2xl bg-white border border-slate-200/80 shadow-sm text-xs text-slate-600">
          <span>
            Menampilkan <strong>{displayedLogs.length.toLocaleString('id-ID')}</strong> dari{' '}
            <strong>{logs.length.toLocaleString('id-ID')}</strong> catatan log (tanpa batas)
          </span>
          {hasMoreLogs && (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 100)}
                className="btn-secondary flex-1 sm:flex-initial justify-center !py-1.5 !px-3 text-xs"
              >
                Muat +100 Lagi
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(logs.length)}
                className="btn-primary flex-1 sm:flex-initial justify-center !py-1.5 !px-3 text-xs"
              >
                Tampilkan Semua ({logs.length.toLocaleString('id-ID')})
              </button>
            </div>
          )}
        </div>
      )}

      {/* Log Detail Modal */}
      {activeLog && (
        <div className="modal-overlay" onClick={() => setActiveLog(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px' }}>
            <div className="modal-header">
              <h3 className="modal-title flex items-center gap-2 text-slate-800">
                <ScrollText size={20} className="text-blue-600" />
                <span>Detail Catatan Aktivitas</span>
              </h3>
              <button className="modal-close" onClick={() => setActiveLog(null)} title="Tutup Modal">
                <X size={18} />
              </button>
            </div>

            <div className="modal-body bg-white space-y-4">
              {/* Badges Bar */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  {getCategoryBadge(activeLog.category)}
                  {getLevelBadge(activeLog.level)}
                </div>
                <span className="text-xs text-slate-500 font-medium">
                  {new Date(activeLog.created_at).toLocaleString('id-ID', {
                    dateStyle: 'full',
                    timeStyle: 'medium',
                  })}
                </span>
              </div>

              {/* Action Title */}
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Aktivitas / Tindakan:
                </span>
                <p className="text-base font-bold text-slate-900 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  {activeLog.action}
                </p>
              </div>

              {/* Key Value Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-400 font-semibold block mb-1">IP Address Pengunjung:</span>
                  <div className="flex items-center justify-between">
                    <code className="text-cyan-800 font-mono font-bold bg-cyan-50 px-2 py-0.5 rounded border border-cyan-200">
                      {activeLog.ip_address || '127.0.0.1'}
                    </code>
                    <button
                      onClick={() => copyToClipboard(activeLog.ip_address || '127.0.0.1', setCopiedIp)}
                      className="text-slate-400 hover:text-blue-600 p-1"
                      title="Salin IP"
                    >
                      {copiedIp ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-slate-400 font-semibold block mb-1">Halaman Target URL:</span>
                  <code className="text-blue-600 font-semibold bg-blue-50 px-2 py-0.5 rounded border border-blue-100 inline-block truncate max-w-full">
                    {activeLog.page_url || '/'}
                  </code>
                </div>
              </div>

              {/* Rincian Catatan / Details */}
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Rincian Catatan / Details:
                </span>
                <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-xs text-slate-700 leading-relaxed whitespace-pre-wrap font-sans">
                  {activeLog.details || 'Tidak ada catatan rincian tambahan.'}
                </div>
              </div>

              {/* Log ID & User Agent */}
              <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                <div className="flex items-center justify-between text-slate-500 font-mono text-[11px]">
                  <span>Log ID: {activeLog.id}</span>
                  <button
                    onClick={() => copyToClipboard(activeLog.id || '', setCopiedId)}
                    className="text-slate-400 hover:text-blue-600 flex items-center gap-1"
                  >
                    {copiedId ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                    <span>{copiedId ? 'Disalin' : 'Salin ID'}</span>
                  </button>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold mb-0.5">User Agent:</span>
                  <p className="text-[11px] text-slate-500 font-mono break-all bg-slate-50 p-2 rounded-lg border border-slate-100">
                    {activeLog.user_agent || 'Unknown User Agent'}
                  </p>
                </div>
              </div>
            </div>

            <div className="modal-footer justify-between">
              <button
                onClick={() => activeLog.id && handleDeleteSingleLog(activeLog.id)}
                className="btn-danger"
              >
                <Trash2 size={15} />
                <span>Hapus Log Ini</span>
              </button>
              <button className="btn-secondary" onClick={() => setActiveLog(null)}>
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Clear / Scoped Purge Modal */}
      {showConfirmClear && (
        <div className="modal-overlay" onClick={() => !isClearingAll && setShowConfirmClear(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h3 className="modal-title flex items-center gap-2 text-slate-800">
                <Trash2 size={19} style={{ color: '#dc2626' }} />
                <span>Bersihkan Log Website</span>
              </h3>
              <button
                className="modal-close"
                onClick={() => !isClearingAll && setShowConfirmClear(false)}
                title="Tutup Modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body bg-white space-y-4">
              {/* Mode selector */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Mode Penghapusan
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={isClearingAll}
                    onClick={() => setDeleteMode('LAST_DAYS')}
                    className="px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer text-left"
                    style={
                      deleteMode === 'LAST_DAYS'
                        ? {
                            backgroundColor: '#fef2f2',
                            borderColor: '#f87171',
                            color: '#b91c1c',
                            boxShadow: '0 1px 4px rgba(220, 38, 38, 0.12)',
                          }
                        : {
                            backgroundColor: '#f8fafc',
                            borderColor: '#e2e8f0',
                            color: '#475569',
                          }
                    }
                  >
                    <div>Rentang Terakhir</div>
                    <div className="text-[10px] font-normal opacity-80 mt-0.5">
                      Hapus log X hari terakhir
                    </div>
                  </button>
                  <button
                    type="button"
                    disabled={isClearingAll}
                    onClick={() => setDeleteMode('OLDER_THAN')}
                    className="px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer text-left"
                    style={
                      deleteMode === 'OLDER_THAN'
                        ? {
                            backgroundColor: '#fef2f2',
                            borderColor: '#f87171',
                            color: '#b91c1c',
                            boxShadow: '0 1px 4px rgba(220, 38, 38, 0.12)',
                          }
                        : {
                            backgroundColor: '#f8fafc',
                            borderColor: '#e2e8f0',
                            color: '#475569',
                          }
                    }
                  >
                    <div>Arsip Lama</div>
                    <div className="text-[10px] font-normal opacity-80 mt-0.5">
                      Hapus &gt; X hari lalu
                    </div>
                  </button>
                </div>
              </div>

              {/* Retention / Scope selector */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Pilih Rentang Hari
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { value: '7D', label: '7 Hari' },
                      { value: '14D', label: '14 Hari' },
                      { value: '30D', label: '30 Hari' },
                      { value: '90D', label: '90 Hari' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={isClearingAll}
                      onClick={() => setDeleteScope(opt.value)}
                      className="py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer"
                      style={
                        deleteScope === opt.value
                          ? {
                              backgroundColor: '#2563eb',
                              borderColor: '#2563eb',
                              color: '#ffffff',
                              boxShadow: '0 2px 8px rgba(37, 99, 235, 0.25)',
                            }
                          : {
                              backgroundColor: '#f8fafc',
                              borderColor: '#e2e8f0',
                              color: '#334155',
                            }
                      }
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={isClearingAll}
                  onClick={() => setDeleteScope('ALL')}
                  className="w-full py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  style={
                    deleteScope === 'ALL'
                      ? {
                          backgroundColor: '#dc2626',
                          borderColor: '#dc2626',
                          color: '#ffffff',
                          boxShadow: '0 2px 10px rgba(220, 38, 38, 0.28)',
                        }
                      : {
                          backgroundColor: '#fef2f2',
                          borderColor: '#fecaca',
                          color: '#b91c1c',
                        }
                  }
                >
                  <AlertOctagon size={14} />
                  <span>Hapus Semua Log ({purgeSourceLogs.length.toLocaleString('id-ID')} catatan)</span>
                </button>
              </div>

              {/* Preview Box */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-800">Ringkasan Penghapusan:</span>
                  <span
                    className="px-2 py-0.5 rounded-full font-bold text-[11px]"
                    style={{ backgroundColor: '#fee2e2', color: '#b91c1c' }}
                  >
                    {previewDeleteCount.toLocaleString('id-ID')} log akan dihapus
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-500">
                  {deleteScope === 'ALL'
                    ? 'Seluruh catatan log aktivitas akan dihapus permanen dari database Supabase dan local cache.'
                    : deleteMode === 'LAST_DAYS'
                      ? `Semua catatan log yang masuk dalam ${deleteScope.replace('D', '')} hari terakhir akan dihapus permanen.`
                      : `Semua catatan log yang lebih lama dari ${deleteScope.replace('D', '')} hari lalu akan dihapus, sedangkan log terbaru tetap disimpan.`}
                </p>
              </div>
            </div>

            <div className="modal-footer justify-end gap-2">
              <button
                className="btn-secondary"
                onClick={() => setShowConfirmClear(false)}
                disabled={isClearingAll}
              >
                Batal
              </button>
              <button
                className="btn-danger"
                onClick={handleClearByScope}
                disabled={isClearingAll || previewDeleteCount === 0}
              >
                {isClearingAll ? <Loader2 size={16} className="spin" /> : <Trash2 size={16} />}
                <span>
                  {isClearingAll
                    ? 'Menghapus...'
                    : `Hapus (${previewDeleteCount.toLocaleString('id-ID')})`}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
