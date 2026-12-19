import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Search, X, RotateCcw, ChevronDown, Check } from 'lucide-react';

interface AdminSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}

export function AdminSearchInput({
  value,
  onChange,
  placeholder = 'Cari data...',
  className = '',
  ariaLabel,
}: AdminSearchInputProps) {
  return (
    <div className={`admin-search-box ${className}`}>
      <Search size={15} className="admin-search-icon" aria-hidden="true" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel || placeholder}
        className="admin-search-input"
      />
      {value.trim().length > 0 && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="admin-search-clear"
          title="Hapus pencarian"
          aria-label="Hapus pencarian"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

export interface AdminFilterSelectOption {
  value: string;
  label: string;
}

interface AdminFilterSelectProps {
  icon?: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  options: AdminFilterSelectOption[];
  isActive?: boolean;
  ariaLabel?: string;
  className?: string;
  placeholder?: string;
  variant?: 'filter' | 'form';
}

export function AdminFilterSelect({
  icon,
  value,
  onChange,
  options,
  isActive = false,
  ariaLabel,
  className = '',
  placeholder = 'Pilih...',
  variant = 'filter',
}: AdminFilterSelectProps) {
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
    placement: 'bottom' | 'top';
  } | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === value);
  const displayLabel = selectedOption ? selectedOption.label : placeholder;

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 12;
    const gap = 6;

    const minMenuWidth = variant === 'form' ? rect.width : Math.max(rect.width, 192);
    const width = Math.min(minMenuWidth, vw - margin * 2);

    let left = rect.left;
    if (left + width > vw - margin) {
      left = Math.max(margin, rect.right - width);
    }
    if (left < margin) left = margin;

    const spaceBelow = vh - rect.bottom - margin - gap;
    const spaceAbove = rect.top - margin - gap;
    const estHeight = Math.min(options.length * 40 + 16, 280);

    const openTop = spaceBelow < Math.min(estHeight, 180) && spaceAbove > spaceBelow;
    const maxHeight = Math.max(140, Math.min(280, openTop ? spaceAbove : spaceBelow));
    const top = openTop ? Math.max(margin, rect.top - gap) : rect.bottom + gap;

    setMenuPos({
      top,
      left,
      width,
      maxHeight,
      placement: openTop ? 'top' : 'bottom',
    });
  }, [options.length, variant]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleScrollOrResize = (e: Event) => {
      if (menuRef.current && e.target instanceof Node && menuRef.current.contains(e.target)) {
        return;
      }
      updatePosition();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [open, updatePosition]);

  return (
    <div
      className={`admin-filter-select-wrap ${variant === 'form' ? 'is-form' : ''} ${
        isActive ? 'is-active' : ''
      } ${open ? 'is-open' : ''} ${className}`}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className="admin-dropdown-trigger"
      >
        {icon && (
          <span className="admin-dropdown-icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className="admin-dropdown-label">{displayLabel}</span>
        <ChevronDown size={14} className="admin-dropdown-chevron" aria-hidden="true" />
      </button>

      {open &&
        menuPos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            className={`admin-dropdown-menu ${
              menuPos.placement === 'top' ? 'is-top' : 'is-bottom'
            }`}
            style={{
              position: 'fixed',
              top: menuPos.placement === 'top' ? undefined : menuPos.top,
              bottom:
                menuPos.placement === 'top'
                  ? window.innerHeight - menuPos.top
                  : undefined,
              left: menuPos.left,
              width: menuPos.width,
              maxHeight: menuPos.maxHeight,
              zIndex: 3500,
            }}
          >
            {options.map((opt) => {
              const selected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`admin-dropdown-option ${selected ? 'is-selected' : ''}`}
                >
                  <span className="admin-dropdown-option-text">{opt.label}</span>
                  {selected && <Check size={14} className="admin-dropdown-option-check" />}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}

export interface AdminFilterTabItem {
  id: string;
  label: string;
  count?: number;
  icon?: React.ReactNode;
  tone?: 'blue' | 'amber' | 'emerald' | 'slate' | 'violet' | 'instagram';
  spanFull?: boolean;
}

interface AdminFilterTabsProps {
  items: AdminFilterTabItem[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}

export function AdminFilterTabs({
  items,
  activeId,
  onChange,
  className = '',
}: AdminFilterTabsProps) {
  const hasSpanGrid = items.some((item) => item.spanFull);

  return (
    <div
      className={`admin-filter-tabs ${hasSpanGrid ? 'has-span-grid' : ''} ${className}`}
      role="tablist"
    >
      {items.map((item) => {
        const active = item.id === activeId;
        const toneClass = active ? `is-active tone-${item.tone || 'blue'}` : '';
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`admin-filter-tab ${toneClass} ${item.spanFull ? 'is-span-full' : ''}`}
          >
            {item.icon && <span className="admin-filter-tab-icon">{item.icon}</span>}
            <span className="admin-filter-tab-label">{item.label}</span>
            {typeof item.count === 'number' && (
              <span className={`admin-filter-tab-badge ${active ? 'is-active' : ''}`}>
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface AdminFilterMetaProps {
  shownCount: number;
  totalCount: number;
  itemLabel?: string;
  hasActiveFilter: boolean;
  onReset: () => void;
  rightSlot?: React.ReactNode;
}

export function AdminFilterMeta({
  shownCount,
  totalCount,
  itemLabel = 'data',
  hasActiveFilter,
  onReset,
  rightSlot,
}: AdminFilterMetaProps) {
  if (!hasActiveFilter && !rightSlot) return null;

  return (
    <div className="admin-filter-meta">
      <div className="admin-filter-meta-count">
        Menampilkan <strong>{shownCount}</strong> dari <span>{totalCount}</span> {itemLabel}
      </div>
      <div className="admin-filter-meta-actions">
        {rightSlot}
        {hasActiveFilter && (
          <button type="button" onClick={onReset} className="admin-filter-reset-btn">
            <RotateCcw size={12} />
            <span>Reset Filter</span>
          </button>
        )}
      </div>
    </div>
  );
}
