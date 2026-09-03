/**
 * Pure logic for computing the optimistic kanban order after a drop.
 * Kept outside the component so the edge cases are unit-testable.
 */
export const BOARD_COLUMNS = ["backlog", "todo", "in-progress", "done"] as const;

export type ColumnId = (typeof BOARD_COLUMNS)[number];

export type BoardOrder = Record<ColumnId, string[]>;

export function computeNextOrder(opts: {
  /** Current optimistic order, or null if the board has never been reordered. */
  order: BoardOrder | null;
  /** Maps every task id to the column it currently sits in (the server truth). */
  columnOfId: Record<string, ColumnId>;
  movingId: string;
  target: ColumnId;
  targetIds: string[];
}): BoardOrder {
  const { order, columnOfId, movingId, target, targetIds } = opts;

  // When there's no previous optimisic order, seed every column from the
  // server truth — otherwise non-target columns collapse to empty.
  const base: BoardOrder = order
    ? { ...order }
    : Object.fromEntries(
        BOARD_COLUMNS.map((col) => [
          col,
          Object.keys(columnOfId).filter((id) => columnOfId[id] === col),
        ]),
      ) as BoardOrder;

  for (const col of BOARD_COLUMNS) {
    base[col] = (base[col] ?? []).filter((id) => id !== movingId);
  }
  base[target] = targetIds;
  return base;
}
