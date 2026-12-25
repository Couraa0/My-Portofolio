import { supabase } from '@/lib/supabase';

export type FinanceWalletType = 'salary' | 'savings' | 'bank' | 'ewallet' | 'cash';
export type FinanceTxType = 'income' | 'expense' | 'transfer';

export interface FinanceWalletRecord {
  id: string;
  user_id?: string;
  name: string;
  wallet_type: FinanceWalletType;
  initial_balance: number;
  color: string;
  is_archived: boolean;
}

export interface FinanceCategoryRecord {
  id: string;
  name: string;
  type: 'income' | 'expense';
  color: string;
  monthly_budget: number;
}

export interface FinanceTransactionRecord {
  id: string;
  type: FinanceTxType;
  amount: number;
  wallet_id: string;
  destination_wallet_id?: string | null;
  category_id?: string | null;
  merchant?: string | null;
  notes?: string | null;
  occurred_at: string;
  receipt_path?: string | null;
}

export interface FinanceSavingsGoalRecord {
  id: string;
  title: string;
  target_amount: number;
  current_amount: number;
  target_date?: string | null;
  wallet_id?: string | null;
  color: string;
  status: 'active' | 'completed' | 'paused';
}

export interface FinanceWalletWithBalance extends FinanceWalletRecord {
  current_balance: number;
}

export interface FinanceBundleResult {
  wallets: FinanceWalletRecord[];
  categories: FinanceCategoryRecord[];
  transactions: FinanceTransactionRecord[];
  goals: FinanceSavingsGoalRecord[];
  tableMissing: boolean;
  error?: string;
}

export function isFinanceTableMissing(err: unknown): boolean {
  const e = err as { code?: string; message?: string } | null;
  if (!e) return false;
  return (
    e.code === '42P01' ||
    e.code === 'PGRST205' ||
    (typeof e.message === 'string' &&
      (e.message.includes('does not exist') || e.message.includes('Could not find the table')))
  );
}

export function formatIDR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatCompactIDR(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}Rp ${(abs / 1_000_000_000).toFixed(1)}M`;
  if (abs >= 1_000_000) return `${sign}Rp ${(abs / 1_000_000).toFixed(1)}jt`;
  if (abs >= 1_000) return `${sign}Rp ${Math.round(abs / 1_000)}rb`;
  return formatIDR(amount);
}

export function getMonthKey(input: Date | string = new Date()): string {
  const d = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1 + deltaMonths, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function formatMonthLabel(monthKey: string): string {
  if (monthKey === 'ALL') return 'Semua Bulan';
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1, 1);
  return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}

export function computeFinanceWalletBalances(
  wallets: FinanceWalletRecord[],
  transactions: FinanceTransactionRecord[]
): FinanceWalletWithBalance[] {
  const map = new Map<string, number>();
  for (const w of wallets) {
    map.set(w.id, Number(w.initial_balance) || 0);
  }
  for (const tx of transactions) {
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      map.set(tx.wallet_id, (map.get(tx.wallet_id) ?? 0) + amt);
    } else if (tx.type === 'expense') {
      map.set(tx.wallet_id, (map.get(tx.wallet_id) ?? 0) - amt);
    } else if (tx.type === 'transfer') {
      map.set(tx.wallet_id, (map.get(tx.wallet_id) ?? 0) - amt);
      if (tx.destination_wallet_id) {
        map.set(
          tx.destination_wallet_id,
          (map.get(tx.destination_wallet_id) ?? 0) + amt
        );
      }
    }
  }
  return wallets.map((w) => ({
    ...w,
    current_balance: map.get(w.id) ?? 0,
  }));
}

export async function fetchFinanceBundle(): Promise<FinanceBundleResult> {
  const { data: userRes } = await supabase.auth.getUser();
  const userId = userRes?.user?.id;

  const wQuery = supabase
    .from('finance_wallets')
    .select('id, user_id, name, wallet_type, initial_balance, color, is_archived')
    .order('sort_order', { ascending: true });
  const cQuery = supabase
    .from('finance_categories')
    .select('id, name, type, color, monthly_budget')
    .order('sort_order', { ascending: true });
  const tQuery = supabase
    .from('finance_transactions')
    .select('id, type, amount, wallet_id, destination_wallet_id, category_id, merchant, notes, occurred_at, receipt_path')
    .order('occurred_at', { ascending: false });
  const gQuery = supabase
    .from('finance_savings_goals')
    .select('id, title, target_amount, current_amount, target_date, wallet_id, color, status')
    .order('created_at', { ascending: false });

  if (userId) {
    wQuery.eq('user_id', userId);
    cQuery.eq('user_id', userId);
    tQuery.eq('user_id', userId);
    gQuery.eq('user_id', userId);
  }

  const [wRes, cRes, tRes, gRes] = await Promise.all([wQuery, cQuery, tQuery, gQuery]);

  const firstErr = wRes.error || cRes.error || tRes.error || gRes.error;
  if (firstErr) {
    if (isFinanceTableMissing(firstErr)) {
      return {
        wallets: [],
        categories: [],
        transactions: [],
        goals: [],
        tableMissing: true,
      };
    }
    return {
      wallets: [],
      categories: [],
      transactions: [],
      goals: [],
      tableMissing: false,
      error: firstErr.message || 'Gagal memuat report keuangan',
    };
  }

  return {
    wallets: (wRes.data || []) as FinanceWalletRecord[],
    categories: (cRes.data || []) as FinanceCategoryRecord[],
    transactions: (tRes.data || []) as FinanceTransactionRecord[],
    goals: (gRes.data || []) as FinanceSavingsGoalRecord[],
    tableMissing: false,
  };
}

export async function getFinanceReceiptUrl(path: string): Promise<string | null> {
  if (!path) return null;
  const { data, error } = await supabase.storage
    .from('finance-receipts')
    .createSignedUrl(path, 3600);
  if (error) return null;
  return data?.signedUrl || null;
}
