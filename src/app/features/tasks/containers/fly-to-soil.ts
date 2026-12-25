// why: a finished task leaves its column's array and simply vanishes; a clone that
//      flies down to the "cosechadas" strip says where it went without inventing
//      per-task animation state.
export const flyToSoil = (root: HTMLElement, taskId: string): void => {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const card = root.querySelector<HTMLElement>(`[data-task-id="${CSS.escape(taskId)}"]`);
  const soil = root.querySelector<HTMLElement>('.harvested');
  if (!card || !soil) return;
  const from = card.getBoundingClientRect();
  const to = soil.getBoundingClientRect();
  const clone = card.cloneNode(true) as HTMLElement;
  clone.classList.add('flying');
  clone.setAttribute('aria-hidden', 'true');
  clone.inert = true;
  clone.style.left = `${from.left}px`;
  clone.style.top = `${from.top}px`;
  clone.style.width = `${from.width}px`;
  clone.style.setProperty('--fly-dx', `${to.left + 40 - (from.left + from.width / 2)}px`);
  clone.style.setProperty('--fly-dy', `${to.top - from.top}px`);
  document.body.appendChild(clone);
  setTimeout(() => clone.remove(), 480);
};
