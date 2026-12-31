import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  Calendar,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  Filter,
  Loader2,
  PiggyBank,
  Receipt,
  RefreshCw,
  Target,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import {
  computeFinanceWalletBalances,
  fetchFinanceBundle,
  formatCompactIDR,
  formatIDR,
  formatMonthLabel,
  getFinanceReceiptUrl,
  getMonthKey,
  shiftMonthKey,
  type FinanceBundleResult,
  type FinanceTransactionRecord,
  type FinanceTxType,
} from '@/lib/financeReport';
import {
  AdminFilterMeta,
  AdminFilterSelect,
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
import { Skeleton } from '@/components/ui/skeleton';

const FINANCE_APP_URL = 'https://finance.mrakha.my.id';

export default function AdminFinanceReport() {
  const [bundle, setBundle] = useState<FinanceBundleResult>({
    wallets: [],
    categories: [],
    transactions: [],
    goals: [],
    tableMissing: false,
  });
  const [loading, setLoading] = useState(true);
  const [monthFilter, setMonthFilter] = useState<string>(() => getMonthKey());
  const [walletFilter, setWalletFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | FinanceTxType>('ALL');
  const [search, setSearch] = useState('');

  const [receiptModalTx, setReceiptModalTx] = useState<FinanceTransactionRecord | null>(null);
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [loadingReceipt, setLoadingReceipt] = useState(false);

  const loadFinance = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchFinanceBundle();
      setBundle(res);
    } catch (err) {
      toast.error((err as Error).message || 'Gagal memuat report keuangan');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFinance();
  }, [loadFinance]);

  const walletsWithBalance = useMemo(
    () => computeFinanceWalletBalances(bundle.wallets, bundle.transactions),
    [bundle.wallets, bundle.transactions]
  );

  const activeWallets = useMemo(
    () => walletsWithBalance.filter((w) => !w.is_archived),
    [walletsWithBalance]
  );

  const totalNetBalance = useMemo(
    () => activeWallets.reduce((s, w) => s + w.current_balance, 0),
    [activeWallets]
  );

  const walletMap = useMemo(
    () => new Map(bundle.wallets.map((w) => [w.id, w.name])),
    [bundle.wallets]
  );

  const categoryMap = useMemo(
    () => new Map(bundle.categories.map((c) => [c.id, c])),
    [bundle.categories]
  );

  const monthOptions = useMemo(() => {
    const keys = new Set<string>([getMonthKey(), shiftMonthKey(getMonthKey(), -1)]);
    for (const tx of bundle.transactions) {
      keys.add(getMonthKey(tx.occurred_at));
    }
    return Array.from(keys).sort((a, b) => b.localeCompare(a));
  }, [bundle.transactions]);

  const periodTransactions = useMemo(() => {
    if (monthFilter === 'ALL') return bundle.transactions;
    return bundle.transactions.filter((t) => getMonthKey(t.occurred_at) === monthFilter);
  }, [bundle.transactions, monthFilter]);

  const periodSummary = useMemo(() => {
    let income = 0;
    let expense = 0;
    let transfer = 0;
    const catTotals = new Map<string, number>();

    for (const t of periodTransactions) {
      const amt = Number(t.amount) || 0;
      if (t.type === 'income') income += amt;
      else if (t.type === 'expense') {
        expense += amt;
        const cid = t.category_id || '__other__';
        catTotals.set(cid, (catTotals.get(cid) ?? 0) + amt);
      } else if (t.type === 'transfer') {
        transfer += amt;
      }
    }

    const netCashflow = income - expense;
    const savingsRatePct =
      income > 0 ? Math.round(((income - expense) / income) * 1000) / 10 : 0;

    const categoryBreakdown = Array.from(catTotals.entries())
      .map(([cid, amount]) => {
        const cat = categoryMap.get(cid);
        return {
          categoryId: cid,
          name: cat?.name || 'Lainnya',
          color: cat?.color || '#64748b',
          amount,
          pct: expense > 0 ? Math.round((amount / expense) * 1000) / 10 : 0,
        };
      })
      .sort((a, b) => b.amount - a.amount);

    return {
      income,
      expense,
      transfer,
      netCashflow,
      savingsRatePct,
      categoryBreakdown,
    };
  }, [periodTransactions, categoryMap]);

  const sixMonthTrend = useMemo(() => {
    const anchor = monthFilter === 'ALL' ? getMonthKey() : monthFilter;
    const keys: string[] = [];
    for (let i = 5; i >= 0; i -= 1) {
      keys.push(shiftMonthKey(anchor, -i));
    }
    return keys.map((k) => {
      let income = 0;
      let expense = 0;
      for (const t of bundle.transactions) {
        if (getMonthKey(t.occurred_at) !== k) continue;
        if (t.type === 'income') income += Number(t.amount) || 0;
        else if (t.type === 'expense') expense += Number(t.amount) || 0;
      }
      const [y, m] = k.split('-').map(Number);
      const label = new Date(y, (m || 1) - 1, 1).toLocaleDateString('id-ID', {
        month: 'short',
      });
      return { month: label, monthKey: k, income, expense };
    });
  }, [bundle.transactions, monthFilter]);

  const goalsSummary = useMemo(() => {
    let saved = 0;
    let target = 0;
    for (const g of bundle.goals) {
      saved += Number(g.current_amount) || 0;
      target += Number(g.target_amount) || 0;
    }
    return {
      saved,
      target,
      shortage: Math.max(0, target - saved),
      completedCount: bundle.goals.filter((g) => g.current_amount >= g.target_amount).length,
    };
  }, [bundle.goals]);

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return periodTransactions.filter((t) => {
      if (typeFilter !== 'ALL' && t.type !== typeFilter) return false;
      if (
        walletFilter !== 'ALL' &&
        t.wallet_id !== walletFilter &&
        t.destination_wallet_id !== walletFilter
      ) {
        return false;
      }
      if (!q) return true;
      const catName = t.category_id ? categoryMap.get(t.category_id)?.name || '' : '';
      const wName = walletMap.get(t.wallet_id) || '';
      return (
        (t.merchant || '').toLowerCase().includes(q) ||
        (t.notes || '').toLowerCase().includes(q) ||
        catName.toLowerCase().includes(q) ||
        wName.toLowerCase().includes(q)
      );
    });
  }, [periodTransactions, typeFilter, walletFilter, search, categoryMap, walletMap]);

  const pagination = useAdminPagination(
    filteredTransactions,
    25,
    `${monthFilter}|${walletFilter}|${typeFilter}|${search}`
  );

  const handleOpenReceipt = async (tx: FinanceTransactionRecord) => {
    setReceiptModalTx(tx);
    setReceiptUrl(null);
    if (tx.receipt_path) {
      setLoadingReceipt(true);
      const url = await getFinanceReceiptUrl(tx.receipt_path);
      setReceiptUrl(url);
      setLoadingReceipt(false);
    }
  };

  const handleExportCsv = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const headers = ['Tanggal', 'Tipe', 'Nominal (IDR)', 'Sumber Dana', 'Tujuan', 'Kategori', 'Merchant', 'Catatan'];
    const rows = filteredTransactions.map((t) => [
      esc(new Date(t.occurred_at).toLocaleString('id-ID')),
      esc(t.type),
      String(t.amount),
      esc(walletMap.get(t.wallet_id) || '-'),
      esc(t.destination_wallet_id ? walletMap.get(t.destination_wallet_id) || '-' : '-'),
      esc(t.category_id ? categoryMap.get(t.category_id)?.name || '-' : '-'),
      esc(t.merchant || '-'),
      esc(t.notes || ''),
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `report_keuangan_${monthFilter.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('CSV laporan keuangan berhasil diunduh!');
  };

  const hasActiveFilter = Boolean(
    search.trim() || walletFilter !== 'ALL' || typeFilter !== 'ALL'
  );

  return (
    <div className="admin-section">
      {/* 1. Top KPI Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card card-violet">
          <div className="stat-card-top">
            <p className="stat-label">Total Saldo Bersih</p>
            <div className="stat-icon-wrap">
              <Wallet size={18} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value text-xl sm:text-2xl">
              {loading ? (
                <Skeleton className="h-7 w-28 rounded-lg inline-block align-middle" />
              ) : (
                formatCompactIDR(totalNetBalance)
              )}
            </p>
          </div>
          <div className="stat-footer">
            <span className="stat-pill stat-pill-blue">
              {activeWallets.length} Sumber Dana
            </span>
          </div>
        </div>

        <div className="stat-card card-emerald">
          <div className="stat-card-top">
            <p className="stat-label">Pemasukan</p>
            <div className="stat-icon-wrap">
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value text-xl sm:text-2xl text-emerald-600">
              {loading ? (
                <Skeleton className="h-7 w-24 rounded-lg inline-block align-middle" />
              ) : (
                formatCompactIDR(periodSummary.income)
              )}
            </p>
          </div>
          <div className="stat-footer">
            <span className="stat-pill stat-pill-emerald">
              {formatMonthLabel(monthFilter)}
            </span>
          </div>
        </div>

        <div className="stat-card card-amber">
          <div className="stat-card-top">
            <p className="stat-label">Pengeluaran</p>
            <div className="stat-icon-wrap">
              <TrendingDown size={18} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value text-xl sm:text-2xl text-rose-600">
              {loading ? (
                <Skeleton className="h-7 w-24 rounded-lg inline-block align-middle" />
              ) : (
                formatCompactIDR(periodSummary.expense)
              )}
            </p>
          </div>
          <div className="stat-footer">
            <span className="stat-pill stat-pill-slate">
              Savings {periodSummary.savingsRatePct}%
            </span>
          </div>
        </div>

        <div className="stat-card card-cyan">
          <div className="stat-card-top">
            <p className="stat-label">Target Tabungan</p>
            <div className="stat-icon-wrap">
              <Target size={18} />
            </div>
          </div>
          <div className="stat-value-row">
            <p className="stat-value text-xl sm:text-2xl text-[#141417]">
              {loading ? (
                <Skeleton className="h-7 w-24 rounded-lg inline-block align-middle" />
              ) : (
                formatCompactIDR(goalsSummary.saved)
              )}
            </p>
          </div>
          <div className="stat-footer">
            <span className={`stat-pill ${goalsSummary.shortage > 0 ? 'stat-pill-amber' : 'stat-pill-emerald'}`}>
              {goalsSummary.shortage > 0
                ? `Kurang ${formatCompactIDR(goalsSummary.shortage)}`
                : `${goalsSummary.completedCount} Tercapai`}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Unified Command Card */}
      <div className="page-hero">
        <div className="page-hero-inner">
          <div className="page-hero-left">
            <div className="page-hero-meta">
              <span className="count-badge">
                {periodTransactions.length} Transaksi
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#f7f8fa] text-zinc-800 border border-[#ebecef]">
                Net: {periodSummary.netCashflow >= 0 ? '+' : ''}
                {formatCompactIDR(periodSummary.netCashflow)}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Sync: finance.mrakha.my.id
              </span>
            </div>
          </div>

          <div className="page-hero-actions">
            <a
              href={FINANCE_APP_URL}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
              style={{ textDecoration: 'none' }}
            >
              <ExternalLink size={15} />
              <span>Buka App Finance</span>
            </a>
            <button
              type="button"
              onClick={loadFinance}
              className="btn-secondary"
              disabled={loading}
            >
              <RefreshCw size={15} className={loading ? 'spin' : ''} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredTransactions.length === 0}
              className="btn-secondary text-emerald-700 hover:bg-emerald-50 border-emerald-200/80"
            >
              <FileSpreadsheet size={15} className="text-emerald-600" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Embedded Toolbar */}
        <div className="page-toolbar">
          <div className="admin-filter-row">
            <AdminSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Cari merchant, catatan, atau kategori..."
            />

            <div className="admin-filter-controls">
              <AdminFilterSelect
                icon={<Calendar size={14} />}
                value={monthFilter}
                onChange={setMonthFilter}
                isActive={monthFilter !== 'ALL'}
                ariaLabel="Filter bulan laporan"
                options={[
                  { value: 'ALL', label: 'Semua Bulan' },
                  ...monthOptions.map((m) => ({ value: m, label: formatMonthLabel(m) })),
                ]}
              />

              <AdminFilterSelect
                icon={<Filter size={14} />}
                value={walletFilter}
                onChange={setWalletFilter}
                isActive={walletFilter !== 'ALL'}
                ariaLabel="Filter sumber dana"
                options={[
                  { value: 'ALL', label: 'Semua Sumber Dana' },
                  ...bundle.wallets.map((w) => ({ value: w.id, label: w.name })),
                ]}
              />
            </div>

            <AdminFilterTabs
              activeId={typeFilter}
              onChange={(id) => setTypeFilter(id as 'ALL' | FinanceTxType)}
              items={[
                { id: 'ALL', label: 'Semua', count: periodTransactions.length, tone: 'blue' },
                { id: 'income', label: 'Masuk', tone: 'emerald' },
                { id: 'expense', label: 'Keluar', tone: 'amber' },
                { id: 'transfer', label: 'Transfer', tone: 'slate' },
              ]}
            />

            <AdminPageSizeControl
              pageSize={pagination.pageSize}
              onPageSizeChange={pagination.setPageSize}
              itemLabel="transaksi"
            />
          </div>

          <AdminFilterMeta
            shownCount={filteredTransactions.length}
            totalCount={periodTransactions.length}
            itemLabel="transaksi"
            hasActiveFilter={hasActiveFilter}
            onReset={() => {
              setSearch('');
              setWalletFilter('ALL');
              setTypeFilter('ALL');
            }}
          />
        </div>
      </div>

      {/* Table Missing Notice */}
      {bundle.tableMissing ? (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 sm:p-6 shadow-sm space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shrink-0">
              <AlertTriangle size={22} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base mb-1">
                Tabel Keuangan Belum Tersedia di Supabase
              </h3>
              <p className="text-sm text-slate-600">
                Jalankan file migrasi SQL{' '}
                <code className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-mono text-xs border border-slate-200">
                  Rakha-Finance/supabase/migrations/001_finance_schema.sql
                </code>{' '}
                di <strong>Supabase SQL Editor</strong> agar data dari app <strong>finance.mrakha.my.id</strong> langsung muncul di sini.
              </p>
            </div>
          </div>
        </div>
      ) : bundle.error ? (
        <div className="form-error flex items-center justify-between gap-3">
          <span>{bundle.error}</span>
          <button type="button" onClick={loadFinance} className="underline font-bold text-xs cursor-pointer">
            Coba Lagi
          </button>
        </div>
      ) : (
        <>
          {/* 3. Charts Row: 6-Month Cashflow & Category Breakdown */}
          <div className="analytics-grid-2">
            <div className="analytics-card">
              <div className="analytics-card-title !mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#f7f8fa] text-[#141417] flex items-center justify-center border border-[#ebecef]">
                    <BarChart3 size={15} />
                  </div>
                  <span className="font-bold text-sm sm:text-base">
                    Tren Cashflow 6 Bulan
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-semibold text-zinc-500">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: 'var(--a-accent)' }} />
                    Masuk
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#18181b] inline-block" />
                    Keluar
                  </span>
                </div>
              </div>
              <div className="h-56 w-full bg-[#f7f8fa] rounded-[20px] p-3 border border-[#efeff2]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sixMonthTrend} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#71717a' }} axisLine={false} tickLine={false} />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#71717a' }}
                      axisLine={false}
                      tickLine={false}
                      width={46}
                      tickFormatter={(v) =>
                        v >= 1_000_000 ? `${(v / 1_000_000).toFixed(0)}jt` : `${Math.round(v / 1000)}k`
                      }
                    />
                    <Tooltip
                      formatter={(val: number) => formatIDR(val)}
                      contentStyle={{
                        background: '#18181b',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '14px',
                        fontSize: '12px',
                        fontWeight: 600,
                      }}
                      itemStyle={{ color: '#ffffff' }}
                      labelStyle={{ color: '#a1a1aa' }}
                    />
                    <Bar dataKey="income" name="Pemasukan" fill="var(--a-accent)" radius={[7, 7, 7, 7]} />
                    <Bar dataKey="expense" name="Pengeluaran" fill="#18181b" radius={[7, 7, 7, 7]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="analytics-card">
              <div className="analytics-card-title !mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#f7f8fa] text-[#141417] flex items-center justify-center border border-[#ebecef]">
                    <PiggyBank size={15} />
                  </div>
                  <span className="font-bold text-sm sm:text-base">
                    Pengeluaran per Kategori ({formatMonthLabel(monthFilter)})
                  </span>
                </div>
              </div>

              {periodSummary.categoryBreakdown.length === 0 ? (
                <div className="h-56 flex items-center justify-center text-xs text-slate-400">
                  Belum ada data pengeluaran pada periode ini.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={periodSummary.categoryBreakdown}
                          dataKey="amount"
                          nameKey="name"
                          innerRadius={42}
                          outerRadius={68}
                          paddingAngle={3}
                        >
                          {periodSummary.categoryBreakdown.map((item) => (
                            <Cell key={item.categoryId} fill={item.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(val: number) => formatIDR(val)} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {periodSummary.categoryBreakdown.map((cat) => (
                      <div key={cat.categoryId} className="space-y-1 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 font-semibold text-slate-700 truncate">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: cat.color }}
                            />
                            <span className="truncate">{cat.name}</span>
                          </span>
                          <span className="font-mono font-bold text-slate-900 shrink-0">
                            {cat.pct}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${cat.pct}%`, backgroundColor: cat.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 4. Sumber Dana & Target Tabungan Summary */}
          <div className="analytics-grid-2">
            <div className="analytics-card">
              <div className="analytics-card-title !mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#f7f8fa] text-[#141417] flex items-center justify-center border border-[#ebecef]">
                    <Wallet size={15} />
                  </div>
                  <span className="font-bold text-sm sm:text-base">
                    Saldo Sumber Dana ({activeWallets.length})
                  </span>
                </div>
              </div>
              {activeWallets.length === 0 ? (
                <p className="text-xs text-zinc-400 py-4 text-center">Belum ada sumber dana.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeWallets.map((w) => (
                    <div
                      key={w.id}
                      className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] p-3.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#141417] truncate m-0">{w.name}</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          <p className="text-[10.5px] text-zinc-500 uppercase m-0">{w.wallet_type}</p>
                        </div>
                      </div>
                      <p className="text-xs font-extrabold font-mono text-[#141417] shrink-0 m-0">
                        {formatIDR(w.current_balance)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="analytics-card">
              <div className="analytics-card-title !mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#f7f8fa] text-[#141417] flex items-center justify-center border border-[#ebecef]">
                    <Target size={15} />
                  </div>
                  <span className="font-bold text-sm sm:text-base">
                    Progres Target Tabungan ({bundle.goals.length})
                  </span>
                </div>
              </div>
              {bundle.goals.length === 0 ? (
                <p className="text-xs text-zinc-400 py-4 text-center">Belum ada target tabungan.</p>
              ) : (
                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {bundle.goals.map((g) => {
                    const pct = Math.min(100, Math.round((g.current_amount / Math.max(1, g.target_amount)) * 100));
                    const shortage = Math.max(0, g.target_amount - g.current_amount);
                    return (
                      <div key={g.id} className="rounded-2xl bg-[#f7f8fa] border border-[#efeff2] p-3.5 space-y-2 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#141417] truncate">{g.title}</span>
                          <span className="font-extrabold text-[#141417] shrink-0">{pct}%</span>
                        </div>
                        <div className="w-full h-2.5 rounded-full adm-hatched-track overflow-hidden p-[1.5px]">
                          <div
                            className="h-full rounded-full adm-accent-fill"
                            style={{ width: `${Math.max(pct, g.current_amount > 0 ? 6 : 0)}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[11px] text-zinc-500">
                          <span>{formatCompactIDR(g.current_amount)} / {formatCompactIDR(g.target_amount)}</span>
                          <span className={shortage > 0 ? 'text-amber-600 font-semibold' : 'text-emerald-600 font-semibold'}>
                            {shortage > 0 ? `Kurang ${formatCompactIDR(shortage)}` : 'Tercapai'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* 5. Transactions Table & Mobile Cards */}
          {loading ? (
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
              <div className="md:hidden space-y-2.5">
                {filteredTransactions.length === 0 ? (
                  <div className="admin-mobile-card text-center py-10 text-slate-400 text-xs">
                    Tidak ada transaksi pada periode &amp; filter ini.
                  </div>
                ) : (
                  pagination.paginatedItems.map((tx) => {
                    const cat = tx.category_id ? categoryMap.get(tx.category_id) : undefined;
                    return (
                      <div key={tx.id} className="admin-mobile-card space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="table-primary truncate">
                              {tx.merchant || cat?.name || (tx.type === 'transfer' ? 'Transfer Saldo' : 'Transaksi')}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {walletMap.get(tx.wallet_id) || '-'}
                              {tx.type === 'transfer' && tx.destination_wallet_id
                                ? ` → ${walletMap.get(tx.destination_wallet_id) || '-'}`
                                : ` • ${cat?.name || 'Umum'}`}
                            </p>
                          </div>
                          <span
                            className={`text-xs font-extrabold font-mono shrink-0 ${
                              tx.type === 'income'
                                ? 'text-emerald-600'
                                : tx.type === 'transfer'
                                  ? 'text-sky-600'
                                  : 'text-rose-600'
                            }`}
                          >
                            {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                            {formatIDR(tx.amount)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-100">
                          <span>{new Date(tx.occurred_at).toLocaleString('id-ID')}</span>
                          {tx.receipt_path && (
                            <button
                              type="button"
                              onClick={() => void handleOpenReceipt(tx)}
                              className="inline-flex items-center gap-1 text-sky-600 font-bold"
                            >
                              <Receipt size={12} /> Lihat Struk
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Desktop Table */}
              <div className="table-wrap hidden md:block">
                <table className="data-table w-full table-fixed">
                  <thead>
                    <tr>
                      <th style={{ width: '16%' }}>Waktu</th>
                      <th style={{ width: '12%' }}>Tipe</th>
                      <th style={{ width: '24%' }}>Merchant / Keterangan</th>
                      <th style={{ width: '18%' }}>Sumber Dana</th>
                      <th style={{ width: '18%' }} className="text-right">Nominal</th>
                      <th style={{ width: '12%' }} className="text-right">Struk</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="table-empty">
                          Tidak ada transaksi pada periode &amp; filter ini
                        </td>
                      </tr>
                    ) : (
                      pagination.paginatedItems.map((tx) => {
                        const cat = tx.category_id ? categoryMap.get(tx.category_id) : undefined;
                        return (
                          <tr key={tx.id} className="table-row">
                            <td className="text-xs text-slate-600 truncate">
                              {new Date(tx.occurred_at).toLocaleDateString('id-ID', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </td>
                            <td>
                              <span
                                className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                                  tx.type === 'income'
                                    ? 'text-emerald-600'
                                    : tx.type === 'transfer'
                                      ? 'text-zinc-700'
                                      : 'text-rose-600'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    tx.type === 'income'
                                      ? 'bg-emerald-500'
                                      : tx.type === 'transfer'
                                        ? 'bg-zinc-500'
                                        : 'bg-rose-500'
                                  }`}
                                />
                                {tx.type === 'income'
                                  ? 'Masuk'
                                  : tx.type === 'transfer'
                                    ? 'Transfer'
                                    : 'Keluar'}
                              </span>
                            </td>
                            <td className="min-w-0">
                              <p className="table-primary truncate">
                                {tx.merchant || cat?.name || 'Transaksi'}
                              </p>
                              {tx.notes && (
                                <p className="text-[11px] text-slate-400 truncate">{tx.notes}</p>
                              )}
                            </td>
                            <td className="text-xs text-slate-600 truncate">
                              {walletMap.get(tx.wallet_id) || '-'}
                              {tx.type === 'transfer' && tx.destination_wallet_id
                                ? ` → ${walletMap.get(tx.destination_wallet_id) || '-'}`
                                : ''}
                            </td>
                            <td
                              className={`text-right font-mono font-bold text-xs ${
                                tx.type === 'income'
                                  ? 'text-emerald-600'
                                  : tx.type === 'transfer'
                                    ? 'text-sky-600'
                                    : 'text-rose-600'
                              }`}
                            >
                              {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                              {formatIDR(tx.amount)}
                            </td>
                            <td className="text-right">
                              {tx.receipt_path ? (
                                <button
                                  type="button"
                                  onClick={() => void handleOpenReceipt(tx)}
                                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#f4f5f7] hover:bg-[#18181b] text-[#141417] hover:text-white border border-[#ebecef] text-[11px] font-bold transition-colors cursor-pointer"
                                >
                                  <Eye size={12} /> Struk
                                </button>
                              ) : (
                                <span className="text-[11px] text-slate-300">-</span>
                              )}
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
                itemLabel="transaksi"
                onPageChange={pagination.setCurrentPage}
              />
            </>
          )}
        </>
      )}

      {/* Receipt Image Modal */}
      {receiptModalTx && (
        <div className="modal-overlay" onClick={() => setReceiptModalTx(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h3 className="modal-title flex items-center gap-2">
                <Receipt size={18} className="text-sky-600" />
                <span>Foto Struk — {receiptModalTx.merchant || formatIDR(receiptModalTx.amount)}</span>
              </h3>
              <button className="modal-close" onClick={() => setReceiptModalTx(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body bg-white">
              {loadingReceipt ? (
                <div className="h-48 flex items-center justify-center">
                  <Loader2 size={24} className="animate-spin text-sky-600" />
                </div>
              ) : receiptUrl ? (
                <img
                  src={receiptUrl}
                  alt="Foto Struk"
                  className="w-full max-h-[65vh] object-contain rounded-xl border border-slate-200"
                />
              ) : (
                <p className="text-xs text-slate-500 text-center py-8">
                  Tidak dapat memuat preview foto struk.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
