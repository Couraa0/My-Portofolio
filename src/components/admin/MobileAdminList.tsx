import { useRef, type ReactNode } from "react";
import { Reorder, useDragControls } from "framer-motion";
import { GripVertical, ArrowUp, ArrowDown, Loader2 } from "lucide-react";

interface ReorderableBase {
  id?: string;
  sort_order?: number;
}

interface ReorderCardItemProps<T extends ReorderableBase> {
  item: T;
  index: number;
  total: number;
  canReorder: boolean;
  savingOrder: boolean;
  onMoveStep: (index: number, delta: -1 | 1) => void;
  onDragEndCommit: () => void;
  actions?: ReactNode;
  children: ReactNode;
}

function ReorderCardItem<T extends ReorderableBase>({
  item,
  index,
  total,
  canReorder,
  savingOrder,
  onMoveStep,
  onDragEndCommit,
  actions,
  children,
}: ReorderCardItemProps<T>) {
  const dragControls = useDragControls();

  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={dragControls}
      onDragEnd={onDragEndCommit}
      className="admin-mobile-card relative select-none"
      whileDrag={{
        scale: 1.02,
        boxShadow: "0 18px 36px -10px rgba(37, 99, 235, 0.25)",
        zIndex: 30,
      }}
    >
      {/* Top-right compact drag handle keeps full horizontal width for card content */}
      {canReorder && (
        <button
          type="button"
          onPointerDown={(e) => dragControls.start(e)}
          style={{ touchAction: "none" }}
          aria-label="Geser untuk mengubah urutan"
          title="Tahan & geser atas/bawah untuk atur urutan"
          className="absolute top-2.5 right-2.5 z-10 flex items-center justify-center w-7 h-7 rounded-full bg-[#f4f5f7] hover:bg-[#18181b] border border-[#ebecef] hover:border-[#18181b] text-zinc-600 hover:text-white cursor-grab active:cursor-grabbing transition-colors"
        >
          <GripVertical size={14} />
        </button>
      )}

      <div>{children}</div>

      {(canReorder || actions) && (
        <div className="mt-2.5 pt-2 border-t border-zinc-100 flex items-center justify-between gap-2 flex-wrap">
          {canReorder ? (
            <div className="flex items-center gap-1">
              <span className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-full bg-[#18181b] text-white font-mono text-[10.5px] font-bold">
                #{index + 1}
              </span>
              {total > 1 && (
                <>
                  <button
                    type="button"
                    disabled={index === 0 || savingOrder}
                    onClick={() => onMoveStep(index, -1)}
                    className="inline-flex items-center justify-center w-7 h-7 rounded-full border border-[#ebecef] bg-[#f4f5f7] hover:bg-[#18181b] hover:border-[#18181b] text-zinc-700 hover:text-white disabled:opacity-35 disabled:pointer-events-none transition-colors"
                    aria-label="Naikkan urutan"
                    title="Naikkan urutan"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    disabled={index === total - 1 || savingOrder}
                    onClick={() => onMoveStep(index, 1)}
                    className="inline-flex items-center justify-center w-7 h-7 rounded-full border border-[#ebecef] bg-[#f4f5f7] hover:bg-[#18181b] hover:border-[#18181b] text-zinc-700 hover:text-white disabled:opacity-35 disabled:pointer-events-none transition-colors"
                    aria-label="Turunkan urutan"
                    title="Turunkan urutan"
                  >
                    <ArrowDown size={13} />
                  </button>
                </>
              )}
            </div>
          ) : (
            <div />
          )}

          {actions && (
            <div className="flex items-center gap-1 sm:gap-1.5 ml-auto flex-wrap">
              {actions}
            </div>
          )}
        </div>
      )}
    </Reorder.Item>
  );
}

interface MobileReorderListProps<T extends ReorderableBase> {
  items: T[];
  canReorder: boolean;
  savingOrder: boolean;
  emptyText: string;
  onReorderState: (newItems: T[]) => void;
  onCommitOrder: (orderedItems: T[]) => void | Promise<void>;
  renderCard: (item: T, index: number) => ReactNode;
  renderActions?: (item: T, index: number) => ReactNode;
}

/**
 * Mobile touch-friendly Reorderable Card List with compact corner drag handle,
 * quick Up/Down step buttons, and a single unified footer for order + actions.
 */
export function MobileReorderList<T extends ReorderableBase>({
  items,
  canReorder,
  savingOrder,
  emptyText,
  onReorderState,
  onCommitOrder,
  renderCard,
  renderActions,
}: MobileReorderListProps<T>) {
  const latestOrderRef = useRef<T[]>(items);
  latestOrderRef.current = items;

  const handleReorder = (next: T[]) => {
    latestOrderRef.current = next;
    onReorderState(next);
  };

  const handleMoveStep = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    latestOrderRef.current = copy;
    onReorderState(copy);
    void onCommitOrder(copy);
  };

  if (items.length === 0) {
    return (
      <div className="admin-mobile-card text-center py-10 text-slate-500 text-sm">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 px-1 text-[10.5px] text-slate-500">
        <span>
          {canReorder
            ? "Geser ⋮⋮ atau ↑/↓ untuk atur urutan."
            : "Kosongkan pencarian untuk atur urutan."}
        </span>
        {savingOrder && (
          <span className="inline-flex items-center gap-1 text-blue-600 font-semibold shrink-0">
            <Loader2 size={11} className="spin" /> Menyimpan...
          </span>
        )}
      </div>

      {canReorder ? (
        <Reorder.Group
          axis="y"
          values={items}
          onReorder={handleReorder}
          className="space-y-2.5 list-none p-0 m-0"
        >
          {items.map((item, idx) => (
            <ReorderCardItem
              key={item.id ?? `item-${idx}`}
              item={item}
              index={idx}
              total={items.length}
              canReorder={canReorder}
              savingOrder={savingOrder}
              onMoveStep={handleMoveStep}
              onDragEndCommit={() => {
                void onCommitOrder(latestOrderRef.current);
              }}
              actions={renderActions?.(item, idx)}
            >
              {renderCard(item, idx)}
            </ReorderCardItem>
          ))}
        </Reorder.Group>
      ) : (
        <div className="space-y-2.5">
          {items.map((item, idx) => (
            <div key={item.id ?? `filtered-${idx}`} className="admin-mobile-card">
              {renderCard(item, idx)}
              {renderActions && (
                <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-end gap-1 sm:gap-1.5 flex-wrap">
                  {renderActions(item, idx)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Compact desktop table inline order controls (Up/Down) paired with sort_order value.
 */
export function DesktopOrderCell({
  index,
  total,
  sortOrder,
  disabled,
  onMove,
}: {
  index: number;
  total: number;
  sortOrder?: number;
  disabled?: boolean;
  onMove: (delta: -1 | 1) => void;
}) {
  return (
    <div className="inline-flex items-center gap-1.5">
      <button
        type="button"
        disabled={disabled || index === 0}
        onClick={() => onMove(-1)}
        title="Naikkan urutan"
        className="w-6 h-6 rounded-full border border-[#ebecef] bg-[#f4f5f7] hover:bg-[#18181b] hover:border-[#18181b] hover:text-white flex items-center justify-center text-zinc-700 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
      >
        <ArrowUp size={12} />
      </button>
      <span className="min-w-[20px] text-center font-mono text-xs font-bold text-[#141417]">
        {sortOrder ?? index}
      </span>
      <button
        type="button"
        disabled={disabled || index >= total - 1}
        onClick={() => onMove(1)}
        title="Turunkan urutan"
        className="w-6 h-6 rounded-full border border-[#ebecef] bg-[#f4f5f7] hover:bg-[#18181b] hover:border-[#18181b] hover:text-white flex items-center justify-center text-zinc-700 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
      >
        <ArrowDown size={12} />
      </button>
    </div>
  );
}

/**
 * Merges a reordered filtered subset back into the full list by preserving
 * the original slot indices occupied by the visible subset.
 */
export function mergeFilteredReorder<T extends { id?: string }>(
  allItems: T[],
  reorderedSubset: T[]
): T[] {
  if (reorderedSubset.length === allItems.length) {
    return reorderedSubset;
  }
  const subsetIds = new Set(reorderedSubset.map((item) => item.id).filter(Boolean));
  const result = [...allItems];
  let cursor = 0;
  for (let i = 0; i < result.length; i++) {
    const id = result[i].id;
    if (id && subsetIds.has(id) && cursor < reorderedSubset.length) {
      result[i] = reorderedSubset[cursor++];
    }
  }
  return result;
}

/**
 * Normalizes sort_order sequentially (0..N-1) and persists only modified rows.
 */
export async function persistSortOrder<T extends { id?: string; sort_order?: number }>(
  orderedItems: T[],
  updateFn: (id: string, payload: { sort_order: number }) => Promise<unknown>
): Promise<T[]> {
  const normalized = orderedItems.map((item, idx) => ({ ...item, sort_order: idx }));
  const changed = normalized.filter(
    (item, idx) => item.id && (orderedItems[idx]?.sort_order ?? -1) !== idx
  );
  if (changed.length > 0) {
    await Promise.all(
      changed.map((item) => updateFn(item.id!, { sort_order: item.sort_order! }))
    );
  }
  return normalized;
}
