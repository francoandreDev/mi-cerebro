/** Moves the item at `from` to `to`; null when nothing would change. */
export function moveItem<T>(items: readonly T[], from: number, to: number): readonly T[] | null {
  if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) return null;
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
