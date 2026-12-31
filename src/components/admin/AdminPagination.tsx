import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { AdminFilterSelect } from '@/components/admin/AdminFilterBar';

export const ADMIN_PAGE_SIZE_ALL = 0;
export const ADMIN_PAGE_SIZE_OPTIONS = [10, 25, 50, 100, 250, ADMIN_PAGE_SIZE_ALL] as const;

export function useAdminPagination<T>(
  items: T[],
  defaultPageSize = 10,
  resetKey = ''
) {
  const [pageSize, setPageSize] = useState<number>(defaultPageSize);
  const [currentPage, setCurrentPage] = useState<number>(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [resetKey, pageSize]);

  const totalItems = items.length;
  const showAll = pageSize === ADMIN_PAGE_SIZE_ALL;
  const totalPages = showAll ? 1 : Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = showAll ? 1 : Math.min(currentPage, totalPages);
  const startIndex = showAll ? 0 : (safePage - 1) * pageSize;
  const endIndex = showAll ? totalItems : Math.min(startIndex + pageSize, totalItems);
  const paginatedItems = showAll ? items : items.slice(startIndex, endIndex);

  return {
    pageSize,
    setPageSize: (size: number) => {
      setPageSize(size);
      setCurrentPage(1);
    },
    currentPage: safePage,
    setCurrentPage,
    totalItems,
    totalPages,
    startIndex,
    endIndex,
    paginatedItems,
  };
}

interface AdminPageSizeControlProps {
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  itemLabel?: string;
  sizeOptions?: readonly number[];
  className?: string;
}

export function AdminPageSizeControl({
  pageSize,
  onPageSizeChange,
  itemLabel = 'data',
  sizeOptions = ADMIN_PAGE_SIZE_OPTIONS,
  className = '',
}: AdminPageSizeControlProps) {
  return (
    <div className={`admin-page-size-control ${className}`}>
      <span className="text-xs text-slate-500 font-semibold whitespace-nowrap">
        Per halaman:
      </span>
      <div className="w-[114px] shrink-0">
        <AdminFilterSelect
          value={String(pageSize)}
          onChange={(v) => onPageSizeChange(Number(v))}
          ariaLabel={`Jumlah ${itemLabel} per halaman`}
          className="admin-page-size-select"
          options={sizeOptions.map((size) => ({
            value: String(size),
            label: size === ADMIN_PAGE_SIZE_ALL ? 'Semua' : `${size} baris`,
          }))}
        />
      </div>
    </div>
  );
}

interface AdminScrollTopButtonProps {
  shownCount: number;
  threshold?: number;
}

export function AdminScrollTopButton({
  shownCount,
  threshold = 25,
}: AdminScrollTopButtonProps) {
  if (shownCount <= threshold || typeof document === 'undefined') return null;

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return createPortal(
    <button
      type="button"
      onClick={handleScrollTop}
      className="admin-scroll-top-btn"
      title="Kembali ke atas"
      aria-label="Scroll otomatis ke atas"
    >
      <ArrowUp size={16} strokeWidth={2.5} />
      <span className="hidden sm:inline">Ke Atas</span>
    </button>,
    document.body
  );
}

interface AdminPaginationBarProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  itemLabel: string;
  onPageChange: (page: number) => void;
}

export function AdminPaginationBar({
  currentPage,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  itemLabel,
  onPageChange,
}: AdminPaginationBarProps) {
  if (totalItems === 0) return null;

  const shownCount = Math.max(0, endIndex - startIndex);

  const paginationRange: (number | 'ellipsis')[] = [];
  if (totalPages <= 7) {
    for (let p = 1; p <= totalPages; p += 1) paginationRange.push(p);
  } else {
    paginationRange.push(1);
    if (currentPage > 3) paginationRange.push('ellipsis');
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let p = start; p <= end; p += 1) paginationRange.push(p);
    if (currentPage < totalPages - 2) paginationRange.push('ellipsis');
    paginationRange.push(totalPages);
  }

  return (
    <>
      <div className="mt-3 sm:mt-4 flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-[18px] sm:rounded-[22px] bg-white border border-[#ebecef] shadow-2xs text-[11px] sm:text-xs text-zinc-600">
        <span className="text-center sm:text-left">
          Menampilkan{' '}
          <strong className="text-[#141417]">
            {(startIndex + 1).toLocaleString('id-ID')}–{endIndex.toLocaleString('id-ID')}
          </strong>{' '}
          dari <strong className="text-[#141417]">{totalItems.toLocaleString('id-ID')}</strong> {itemLabel}
        </span>

        <div className="flex items-center gap-1 flex-wrap justify-center">
          <button
            type="button"
            onClick={() => onPageChange(1)}
            disabled={currentPage <= 1}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#ebecef] bg-[#f7f8fa] hover:bg-[#18181b] hover:text-white hover:border-[#18181b] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-zinc-600 transition-colors cursor-pointer"
            title="Halaman Pertama"
            aria-label="Halaman Pertama"
          >
            <ChevronsLeft size={13} />
          </button>
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage <= 1}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#ebecef] bg-[#f7f8fa] hover:bg-[#18181b] hover:text-white hover:border-[#18181b] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-zinc-600 transition-colors cursor-pointer"
            title="Halaman Sebelumnya"
            aria-label="Halaman Sebelumnya"
          >
            <ChevronLeft size={13} />
          </button>

          {paginationRange.map((item, idx) =>
            item === 'ellipsis' ? (
              <span key={`e-${idx}`} className="px-1 text-zinc-400 select-none">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                className={`min-w-7 sm:min-w-8 h-7 sm:h-8 px-2 sm:px-2.5 rounded-full text-[11px] sm:text-xs font-bold border transition-all cursor-pointer ${
                  item === currentPage
                    ? 'bg-[#18181b] border-[#18181b] text-white shadow-2xs'
                    : 'bg-white border-[#ebecef] text-zinc-700 hover:bg-[#f7f8fa] hover:border-zinc-300'
                }`}
              >
                {item}
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage >= totalPages}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#ebecef] bg-[#f7f8fa] hover:bg-[#18181b] hover:text-white hover:border-[#18181b] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-zinc-600 transition-colors cursor-pointer"
            title="Halaman Berikutnya"
            aria-label="Halaman Berikutnya"
          >
            <ChevronRight size={13} />
          </button>
          <button
            type="button"
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage >= totalPages}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#ebecef] bg-[#f7f8fa] hover:bg-[#18181b] hover:text-white hover:border-[#18181b] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-zinc-600 transition-colors cursor-pointer"
            title="Halaman Terakhir"
            aria-label="Halaman Terakhir"
          >
            <ChevronsRight size={13} />
          </button>
        </div>
      </div>

      <AdminScrollTopButton shownCount={shownCount} />
    </>
  );
}
